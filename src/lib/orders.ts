import "server-only";
import { randomBytes } from "node:crypto";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "./prisma";
import {
  getStoreSettings,
  type StoreSettingsData,
} from "./settings";
import {
  canTransition,
  isOrderStatus,
  type OrderStatusValue,
} from "./order-status";
import {
  checkoutSchema,
  getFirstIssue,
  paymentSubmissionSchema,
} from "./validation";
import {
  deleteReceipt,
  storeReceipt,
  validateReceiptFile,
} from "./storage";
import {
  sendCustomerOrderEmail,
  sendNewOrderAlertToOwner,
  sendPaymentSubmittedEmails,
  type EmailOrder,
  type EmailOrderItem,
} from "./email";
import { calculateOrderTotals } from "./pricing";

const EAT_OFFSET_MS = 3 * 60 * 60 * 1000;

export const orderInclude = {
  items: { orderBy: { createdAt: "asc" as const } },
  events: { orderBy: { createdAt: "asc" as const } },
} satisfies Prisma.OrderInclude;

export type OrderWithDetails = Prisma.OrderGetPayload<{
  include: typeof orderInclude;
}>;

export type PlaceOrderResult =
  | { ok: true; orderId: string; orderNumber: string; statusToken: string }
  | { ok: false; error: string };

export type SimpleResult = { ok: true } | { ok: false; error: string };

export class OrderDomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "OrderDomainError";
  }
}

function isUniqueConstraintError(
  error: unknown,
): error is { code: string; meta?: { target?: unknown } } {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === "P2002"
  );
}

function toEmailOrder(order: OrderWithDetails): EmailOrder {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    statusToken: order.statusToken,
    status: order.status as OrderStatusValue,
    contactName: order.contactName,
    contactEmail: order.contactEmail,
    contactPhone: order.contactPhone,
    deliveryZoneName: order.deliveryZoneName,
    deliveryArea: order.deliveryArea,
    deliveryAddress: order.deliveryAddress,
    deliveryLandmark: order.deliveryLandmark,
    customerNote: order.customerNote,
    subtotal: order.subtotal,
    deliveryFee: order.deliveryFee,
    total: order.total,
    createdAt: order.createdAt,
    paymentMethod: order.paymentMethod,
    paymentReference: order.paymentReference,
    items: order.items.map(
      (item): EmailOrderItem => ({
        productName: item.productName,
        variantName: item.variantName,
        quantity: item.quantity,
        lineTotal: item.lineTotal,
      }),
    ),
  };
}

function generateOrderNumber(now = new Date()) {
  const shifted = new Date(now.getTime() + EAT_OFFSET_MS);
  const year = String(shifted.getUTCFullYear()).slice(-2);
  const month = String(shifted.getUTCMonth() + 1).padStart(2, "0");
  const day = String(shifted.getUTCDate()).padStart(2, "0");
  const suffix = randomBytes(3).toString("hex").toUpperCase();
  return `MAK-${year}${month}${day}-${suffix}`;
}

async function notifyQuietly(tasks: Promise<unknown>[]) {
  const results = await Promise.allSettled(tasks);
  for (const result of results) {
    if (result.status === "rejected") {
      console.error("[notification failed]", result.reason);
    }
  }
}

export async function placeOrder(
  rawInput: unknown,
  viewer: { id: string; email: string } | null,
): Promise<PlaceOrderResult> {
  const parsed = checkoutSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, error: getFirstIssue(parsed.error) };
  }
  const data = parsed.data;

  const previous = await prisma.order.findUnique({
    where: { requestKey: data.requestKey },
    select: { id: true, orderNumber: true, statusToken: true },
  });
  if (previous) {
    return {
      ok: true,
      orderId: previous.id,
      orderNumber: previous.orderNumber,
      statusToken: previous.statusToken,
    };
  }

  const quantityByVariant = new Map<string, number>();
  for (const item of data.items) {
    const quantity = (quantityByVariant.get(item.variantId) ?? 0) + item.quantity;
    if (quantity > 20) {
      return { ok: false, error: "You can order up to 20 of one variant at a time." };
    }
    quantityByVariant.set(item.variantId, quantity);
  }

  const [settings, zone, variants] = await Promise.all([
    getStoreSettings(),
    prisma.deliveryZone.findUnique({ where: { id: data.deliveryZoneId } }),
    prisma.productVariant.findMany({
      where: { id: { in: [...quantityByVariant.keys()] } },
      include: {
        product: {
          select: {
            name: true,
            status: true,
            images: {
              orderBy: { sortOrder: "asc" },
              take: 1,
              select: { url: true },
            },
          },
        },
      },
    }),
  ]);

  if (!zone || !zone.isActive) {
    return { ok: false, error: "That delivery area is not available. Please choose another." };
  }
  if (variants.length !== quantityByVariant.size) {
    return { ok: false, error: "One of the items in your bag is no longer available. Please review your bag." };
  }

  const items: Prisma.OrderItemCreateWithoutOrderInput[] = [];
  for (const variant of variants) {
    const quantity = quantityByVariant.get(variant.id) ?? 0;
    if (variant.product.status !== "PUBLISHED" || !variant.isActive) {
      return {
        ok: false,
        error: `${variant.product.name} (${variant.name}) is no longer available. Please review your bag.`,
      };
    }
    if (variant.stock < quantity) {
      return {
        ok: false,
        error:
          variant.stock === 0
            ? `${variant.product.name} (${variant.name}) is out of stock. Please review your bag.`
            : `Only ${variant.stock} of ${variant.product.name} (${variant.name}) remain. Please update your bag.`,
      };
    }
    items.push({
      variant: { connect: { id: variant.id } },
      productName: variant.product.name,
      variantName: variant.name,
      sku: variant.sku,
      unitPrice: variant.price,
      compareAtPrice: variant.compareAtPrice,
      quantity,
      lineTotal: variant.price * quantity,
      imageUrl: variant.imageUrl ?? variant.product.images[0]?.url ?? null,
    });
  }

  const { subtotal, deliveryFee, total } = calculateOrderTotals(
    variants.map((variant) => {
      const quantity = quantityByVariant.get(variant.id) ?? 0;
      return { unitPrice: variant.price, quantity };
    }),
    zone.fee,
    settings.freeDeliveryThreshold,
  );
  const viewerMatches = Boolean(viewer && viewer.email === data.contactEmail);

  for (let attempt = 0; attempt < 4; attempt += 1) {
    const orderNumber = generateOrderNumber();
    const statusToken = randomBytes(24).toString("hex");

    try {
      const created = await prisma.$transaction(async (tx) => {
        const existingProfile = await tx.customerProfile.findUnique({
          where: { email: data.contactEmail },
        });

        const profileUpdate: Prisma.CustomerProfileUpdateInput = {
          name: data.contactName,
          phone: data.contactPhone,
        };
        if (viewerMatches && viewer && !existingProfile?.clerkUserId) {
          profileUpdate.clerkUserId = viewer.id;
        }
        if (data.marketingOptIn) {
          profileUpdate.marketingOptIn = true;
          profileUpdate.marketingOptInAt = new Date();
        }

        const profile = existingProfile
          ? await tx.customerProfile.update({
              where: { id: existingProfile.id },
              data: profileUpdate,
            })
          : await tx.customerProfile.create({
              data: {
                email: data.contactEmail,
                name: data.contactName,
                phone: data.contactPhone,
                clerkUserId: viewerMatches && viewer ? viewer.id : null,
                marketingOptIn: data.marketingOptIn,
                marketingOptInAt: data.marketingOptIn ? new Date() : null,
              },
            });

        return tx.order.create({
          data: {
            orderNumber,
            statusToken,
            requestKey: data.requestKey,
            status: "PENDING_CONFIRMATION",
            customerId: profile.id,
            contactName: data.contactName,
            contactEmail: data.contactEmail,
            contactPhone: data.contactPhone,
            deliveryZoneId: zone.id,
            deliveryZoneName: zone.name,
            deliveryArea: data.deliveryArea,
            deliveryAddress: data.deliveryAddress,
            deliveryLandmark: data.deliveryLandmark ?? null,
            customerNote: data.customerNote ?? null,
            subtotal,
            deliveryFee,
            total,
            currency: "UGX",
            items: { create: items },
            events: {
              create: {
                toStatus: "PENDING_CONFIRMATION",
                note: "Order placed by customer",
                actor: viewerMatches ? "CUSTOMER" : "GUEST",
              },
            },
          },
          include: orderInclude,
        });
      });

      await notifyQuietly([
        sendCustomerOrderEmail(toEmailOrder(created), settings),
        sendNewOrderAlertToOwner(toEmailOrder(created), settings),
      ]);

      return {
        ok: true,
        orderId: created.id,
        orderNumber: created.orderNumber,
        statusToken: created.statusToken,
      };
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        const existingByRequest = await prisma.order.findUnique({
          where: { requestKey: data.requestKey },
          select: { id: true, orderNumber: true, statusToken: true },
        });
        if (existingByRequest) {
          return {
            ok: true,
            orderId: existingByRequest.id,
            orderNumber: existingByRequest.orderNumber,
            statusToken: existingByRequest.statusToken,
          };
        }
        const target = JSON.stringify(error.meta?.target ?? "");
        if (target.includes("orderNumber")) continue;
      }
      console.error("placeOrder failed", error);
      return {
        ok: false,
        error: "We could not place your order right now. Please try again.",
      };
    }
  }

  return { ok: false, error: "We could not generate an order reference. Please try again." };
}

export async function submitPaymentProof(input: {
  token: string;
  method: unknown;
  reference: unknown;
  receipt?: File | null;
}): Promise<SimpleResult> {
  const parsed = paymentSubmissionSchema.safeParse({
    method: input.method,
    reference: input.reference,
  });
  if (!parsed.success) return { ok: false, error: getFirstIssue(parsed.error) };

  try {
    const order = await prisma.order.findUnique({ where: { statusToken: input.token } });
    if (!order) return { ok: false, error: "We could not find that order." };
    if (order.status !== "AWAITING_PAYMENT") {
      return {
        ok: false,
        error:
          order.status === "PENDING_CONFIRMATION"
            ? "M.A.K is still confirming your order. Payment details will be available once it has been confirmed."
            : "This order is not currently awaiting payment.",
      };
    }

    const reference = parsed.data.reference.trim();
    const duplicateReference = await prisma.order.findFirst({
      where: {
        id: { not: order.id },
        paymentReference: { equals: reference, mode: "insensitive" },
      },
      select: { id: true },
    });
    if (duplicateReference) {
      return { ok: false, error: "That transaction reference is already linked to another order." };
    }

    const file = input.receipt;
    let storedReceipt:
      | { key: string; contentType: string; size: number }
      | null = null;

    if (file && file.size > 0) {
      const validation = validateReceiptFile(file);
      if (!validation.ok) return { ok: false, error: validation.error };
      try {
        storedReceipt = await storeReceipt(file, order.id);
      } catch (error) {
        console.error("Receipt upload failed", error);
        return { ok: false, error: "We could not upload that receipt. Please try again." };
      }
    }

    const previousReceiptKey = order.paymentReceiptKey;
    const previousStatus = order.status;

    const updated = await prisma.$transaction(async (tx) => {
      const result = await tx.order.update({
        where: { id: order.id },
        data: {
          paymentMethod: parsed.data.method,
          paymentReference: reference,
          paymentSubmittedAt: new Date(),
          ...(storedReceipt
            ? {
                paymentReceiptKey: storedReceipt.key,
                paymentReceiptName: (file?.name || "receipt").slice(0, 160),
                paymentReceiptType: storedReceipt.contentType,
                paymentReceiptSize: storedReceipt.size,
              }
            : {}),
        },
        include: orderInclude,
      });
      await tx.orderStatusEvent.create({
        data: {
          orderId: order.id,
          fromStatus: previousStatus,
          toStatus: previousStatus,
          note: "Payment reference submitted — awaiting verification",
          actor: "CUSTOMER",
        },
      });
      return result;
    });

    if (previousReceiptKey && previousReceiptKey !== storedReceipt?.key) {
      void deleteReceipt(previousReceiptKey);
    }

    const settings = await getStoreSettings();
    await notifyQuietly([sendPaymentSubmittedEmails(toEmailOrder(updated), settings)]);
    return { ok: true };
  } catch (error) {
    console.error("submitPaymentProof failed", error);
    return { ok: false, error: "We could not save your payment details. Please try again." };
  }
}

export async function updateOrderStatus(input: {
  orderId: string;
  nextStatus: unknown;
  note?: string;
}): Promise<SimpleResult> {
  if (!isOrderStatus(input.nextStatus)) {
    return { ok: false, error: "Unknown order status." };
  }
  const nextStatus = input.nextStatus;
  const note = input.note?.trim().slice(0, 1000) || null;

  try {
    const current = await prisma.order.findUnique({
      where: { id: input.orderId },
      include: { items: true },
    });
    if (!current) return { ok: false, error: "Order not found." };

    const fromStatus = current.status as OrderStatusValue;
    if (!canTransition(fromStatus, nextStatus)) {
      return {
        ok: false,
        error: `An order that is ${fromStatus.toLowerCase().replaceAll("_", " ")} cannot be moved to ${nextStatus.toLowerCase().replaceAll("_", " ")}.`,
      };
    }
    if (nextStatus === "PAID" && !current.paymentReference) {
      return {
        ok: false,
        error: "The customer has not submitted a payment reference yet.",
      };
    }
    if (nextStatus === "REFUNDED" && !note) {
      return { ok: false, error: "Add a short refund note before marking this order refunded." };
    }

    const now = new Date();
    const updated = await prisma.$transaction(async (tx) => {
      const fresh = await tx.order.findUnique({
        where: { id: current.id },
        include: { items: true },
      });
      if (!fresh || fresh.status !== fromStatus) {
        throw new OrderDomainError("This order changed while you were working on it. Refresh and try again.");
      }

      const updateData: Prisma.OrderUpdateInput = { status: nextStatus };
      if (nextStatus === "PAID") {
        for (const item of fresh.items) {
          if (!item.variantId) {
            throw new OrderDomainError(
              `“${item.productName}” is no longer linked to a stock variant and cannot be marked paid automatically.`,
            );
          }
          const changed = await tx.productVariant.updateMany({
            where: { id: item.variantId, stock: { gte: item.quantity } },
            data: { stock: { decrement: item.quantity } },
          });
          if (changed.count === 0) {
            throw new OrderDomainError(
              `Not enough stock remains for ${item.productName} (${item.variantName}). Update stock or cancel the order.`,
            );
          }
        }
        updateData.stockDeducted = true;
        updateData.paidAt = now;
      }

      if (nextStatus === "PROCESSING") updateData.paidAt = fresh.paidAt ?? now;
      if (nextStatus === "SHIPPED") updateData.shippedAt = now;
      if (nextStatus === "DELIVERED") updateData.deliveredAt = now;

      if (nextStatus === "CANCELLED") {
        if (fresh.stockDeducted) {
          for (const item of fresh.items) {
            if (item.variantId) {
              await tx.productVariant.update({
                where: { id: item.variantId },
                data: { stock: { increment: item.quantity } },
              });
            }
          }
          updateData.stockDeducted = false;
        }
        updateData.cancelledAt = now;
      }

      if (nextStatus === "REFUNDED") {
        updateData.refundedAt = now;
        updateData.refundNote = note;
      }

      const result = await tx.order.update({
        where: { id: fresh.id },
        data: updateData,
        include: orderInclude,
      });
      await tx.orderStatusEvent.create({
        data: {
          orderId: fresh.id,
          fromStatus,
          toStatus: nextStatus,
          note,
          actor: "ADMIN",
        },
      });
      return result;
    });

    const settings: StoreSettingsData = await getStoreSettings();
    await notifyQuietly([sendCustomerOrderEmail(toEmailOrder(updated), settings)]);
    return { ok: true };
  } catch (error) {
    if (error instanceof OrderDomainError) {
      return { ok: false, error: error.message };
    }
    console.error("updateOrderStatus failed", error);
    return { ok: false, error: "We could not update this order. Please try again." };
  }
}

export async function getOrderByStatusToken(token: string) {
  return prisma.order.findUnique({
    where: { statusToken: token },
    include: orderInclude,
  });
}

export async function getOrderForAdmin(id: string) {
  return prisma.order.findUnique({
    where: { id },
    include: orderInclude,
  });
}

export async function getOrdersForAccount(email: string) {
  return prisma.order.findMany({
    where: { contactEmail: email.toLowerCase() },
    include: { items: { select: { productName: true, variantName: true, quantity: true } } },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
}
