"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import {
  archiveProduct,
  saveProduct,
  type SaveProductResult,
} from "@/lib/admin-products";
import {
  getOrderForAdmin,
  updateOrderStatus,
} from "@/lib/orders";
import { prisma } from "@/lib/prisma";
import {
  deliveryZoneSchema,
  getFirstIssue,
  settingsSchema,
} from "@/lib/validation";

export async function saveProductAction(input: unknown): Promise<SaveProductResult> {
  await requireAdmin();
  const result = await saveProduct(input);
  if (result.ok) {
    revalidatePath("/", "layout");
  }
  return result;
}

export async function archiveProductAction(productId: string) {
  await requireAdmin();
  const result = await archiveProduct(productId);
  if (result.ok) revalidatePath("/", "layout");
  return result;
}

export type OrderActionState = {
  ok: boolean;
  error?: string;
  message?: string;
};

export async function updateOrderStatusAction(
  orderId: string,
  nextStatus: string,
  _previousState: OrderActionState | null,
  formData: FormData,
): Promise<OrderActionState> {
  await requireAdmin();
  const result = await updateOrderStatus({
    orderId,
    nextStatus,
    note: String(formData.get("note") ?? ""),
  });
  if (!result.ok) return { ok: false, error: result.error };

  const order = await getOrderForAdmin(orderId);
  revalidatePath("/", "layout");
  if (order) revalidatePath(`/order/${order.statusToken}`);
  return { ok: true, message: "Order updated and the customer was notified." };
}

function settingsRedirect(params: {
  saved?: string;
  error?: string;
  hash?: string;
}): never {
  const query = new URLSearchParams();
  if (params.saved) query.set("saved", params.saved);
  if (params.error) query.set("error", params.error);
  redirect(`/admin/settings${query.size ? `?${query.toString()}` : ""}${params.hash ?? ""}`);
}

export async function updateSettingsAction(formData: FormData) {
  await requireAdmin();
  const parsed = settingsSchema.safeParse({
    supportEmail: formData.get("supportEmail"),
    supportPhone: formData.get("supportPhone"),
    ownerAlertEmail: formData.get("ownerAlertEmail") ?? "",
    freeDeliveryThreshold: formData.get("freeDeliveryThreshold") ?? "",
    mtnInstructions: formData.get("mtnInstructions"),
    airtelInstructions: formData.get("airtelInstructions"),
  });
  if (!parsed.success) {
    settingsRedirect({ error: getFirstIssue(parsed.error), hash: "#store" });
  }

  const values = {
    supportEmail: parsed.data.supportEmail,
    supportPhone: parsed.data.supportPhone,
    ownerAlertEmail: parsed.data.ownerAlertEmail || null,
    freeDeliveryThreshold: parsed.data.freeDeliveryThreshold,
    mtnInstructions: parsed.data.mtnInstructions,
    airtelInstructions: parsed.data.airtelInstructions,
  };

  await prisma.storeSettings.upsert({
    where: { id: "default" },
    create: { id: "default", ...values },
    update: values,
  });
  revalidatePath("/", "layout");
  settingsRedirect({ saved: "store", hash: "#store" });
}

export async function saveDeliveryZoneAction(formData: FormData) {
  await requireAdmin();
  const parsed = deliveryZoneSchema.safeParse({
    id: String(formData.get("id") ?? "").trim() || undefined,
    name: formData.get("name"),
    fee: formData.get("fee"),
    sortOrder: formData.get("sortOrder") ?? 0,
    isActive: formData.get("isActive") === "on",
  });
  if (!parsed.success) {
    settingsRedirect({ error: getFirstIssue(parsed.error), hash: "#zones" });
  }

  const { id, ...values } = parsed.data;
  if (id) {
    const existing = await prisma.deliveryZone.findUnique({ where: { id } });
    if (!existing) settingsRedirect({ error: "That delivery zone no longer exists.", hash: "#zones" });
    await prisma.deliveryZone.update({ where: { id }, data: values });
  } else {
    await prisma.deliveryZone.create({ data: values });
  }
  revalidatePath("/", "layout");
  settingsRedirect({ saved: "zone", hash: "#zones" });
}

export async function deleteDeliveryZoneAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) settingsRedirect({ error: "Missing delivery zone.", hash: "#zones" });
  const orderCount = await prisma.order.count({ where: { deliveryZoneId: id } });
  if (orderCount > 0) {
    settingsRedirect({
      error: "This zone has orders attached. Switch it to inactive instead of deleting it.",
      hash: "#zones",
    });
  }
  await prisma.deliveryZone.delete({ where: { id } }).catch(() => null);
  revalidatePath("/", "layout");
  settingsRedirect({ saved: "zone-deleted", hash: "#zones" });
}
