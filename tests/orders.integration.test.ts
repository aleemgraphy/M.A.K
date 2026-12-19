import "dotenv/config";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test, { after, before } from "node:test";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import {
  placeOrder,
  submitPaymentProof,
  updateOrderStatus,
} from "../src/lib/orders";

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

type VariantFixture = {
  id: string;
  stock: number;
  product: { name: string };
};
type ZoneFixture = { id: string; fee: number };

let variant: VariantFixture;
let zone: ZoneFixture;
let originalStock = 0;
const createdOrderIds = new Set<string>();
const createdEmails = new Set<string>();

before(async () => {
  const candidates = await db.productVariant.findMany({
    where: {
      isActive: true,
      stock: { gte: 10 },
      product: { status: "PUBLISHED" },
    },
    orderBy: { stock: "desc" },
    take: 20,
    select: { id: true, stock: true, product: { select: { name: true } } },
  });
  const chosen =
    candidates.find((candidate) => !candidate.product.name.includes("Hibiscus")) ??
    candidates[0];
  if (!chosen) {
    throw new Error("Integration tests need a seeded, published variant with stock >= 10.");
  }
  variant = chosen;
  originalStock = chosen.stock;

  const chosenZone = await db.deliveryZone.findFirst({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
  if (!chosenZone) {
    throw new Error("Integration tests need a seeded active delivery zone.");
  }
  zone = { id: chosenZone.id, fee: chosenZone.fee };
});

after(async () => {
  await db.order.deleteMany({ where: { id: { in: [...createdOrderIds] } } });
  await db.customerProfile.deleteMany({
    where: { email: { in: [...createdEmails] }, orders: { none: {} } },
  });
  await db.productVariant.update({
    where: { id: variant.id },
    data: { stock: originalStock },
  });
  await db.$disconnect();
});

async function stock() {
  const current = await db.productVariant.findUnique({
    where: { id: variant.id },
    select: { stock: true },
  });
  return current?.stock ?? -1;
}

function makeInput(
  tag: string,
  requestKey: string,
  options?: { quantity?: number; email?: string },
) {
  const email =
    options?.email ?? `qa-${tag}-${randomUUID().slice(0, 8)}@makbeauty.example`;
  createdEmails.add(email);
  return {
    contactName: `QA ${tag}`,
    contactEmail: email,
    contactPhone: "+256 700 000 123",
    deliveryZoneId: zone.id,
    deliveryArea: "Ntinda, Kampala",
    deliveryAddress: "Plot 12, Kira Road",
    deliveryLandmark: "Near the test market",
    customerNote: "",
    marketingOptIn: false,
    requestKey,
    items: [{ variantId: variant.id, quantity: options?.quantity ?? 1 }],
  };
}

async function createOrder(tag: string, quantity = 1) {
  const input = makeInput(tag, `qa-${randomUUID()}`, { quantity });
  const result = await placeOrder(input, null);
  assert.equal(result.ok, true, result.ok ? "" : result.error);
  if (!result.ok) throw new Error("Unreachable");
  createdOrderIds.add(result.orderId);
  return result;
}

async function confirm(orderId: string) {
  const result = await updateOrderStatus({ orderId, nextStatus: "AWAITING_PAYMENT" });
  assert.equal(result.ok, true, result.ok ? "" : result.error);
}

async function referenceFor(orderId: string, token: string) {
  const reference = `QA-${randomUUID().slice(0, 18).toUpperCase()}`;
  const proof = await submitPaymentProof({
    token,
    method: "MTN_MOMO",
    reference,
    receipt: null,
  });
  assert.equal(proof.ok, true, proof.ok ? "" : proof.error);
  assert.equal(
    (await db.order.findUnique({ where: { id: orderId }, select: { status: true } }))
      ?.status,
    "AWAITING_PAYMENT",
  );
  return reference;
}

test("duplicate request keys are idempotent and do not touch stock", async () => {
  const beforeStock = await stock();
  const requestKey = `qa-idem-${randomUUID()}`;
  const input = makeInput("idempotency", requestKey, { quantity: 1 });
  const first = await placeOrder(input, null);
  assert.equal(first.ok, true);
  if (!first.ok) return;
  createdOrderIds.add(first.orderId);

  const second = await placeOrder(input, null);
  assert.equal(second.ok, true);
  if (!second.ok) return;

  assert.equal(second.orderId, first.orderId);
  assert.equal(second.orderNumber, first.orderNumber);
  assert.equal(await db.order.count({ where: { requestKey } }), 1);
  assert.equal(await stock(), beforeStock);
  assert.equal(
    (await db.order.findUnique({ where: { id: first.orderId }, select: { status: true } }))
      ?.status,
    "PENDING_CONFIRMATION",
  );
});

test("stock changes only on Paid, once, and a cancellation restores it", async () => {
  const created = await createOrder("lifecycle", 2);
  const startingStock = await stock();

  await confirm(created.orderId);
  assert.equal(await stock(), startingStock, "confirmation must not move stock");

  await referenceFor(created.orderId, created.statusToken);
  assert.equal(await stock(), startingStock, "payment proof must not move stock");

  const paid = await updateOrderStatus({ orderId: created.orderId, nextStatus: "PAID" });
  assert.equal(paid.ok, true, paid.ok ? "" : paid.error);
  assert.equal(await stock(), startingStock - 2);

  const paidAgain = await updateOrderStatus({ orderId: created.orderId, nextStatus: "PAID" });
  assert.equal(paidAgain.ok, false, "marking Paid twice must be rejected");
  assert.equal(await stock(), startingStock - 2, "stock must only be deducted once");

  const processing = await updateOrderStatus({
    orderId: created.orderId,
    nextStatus: "PROCESSING",
  });
  assert.equal(processing.ok, true);

  const cancel = await updateOrderStatus({
    orderId: created.orderId,
    nextStatus: "CANCELLED",
    note: "Integration test cancellation",
  });
  assert.equal(cancel.ok, true, cancel.ok ? "" : cancel.error);
  assert.equal(await stock(), startingStock, "cancellation must restore the stock");

  const stored = await db.order.findUnique({
    where: { id: created.orderId },
    select: { status: true, stockDeducted: true, cancelledAt: true },
  });
  assert.equal(stored?.status, "CANCELLED");
  assert.equal(stored?.stockDeducted, false);
  assert.ok(stored?.cancelledAt);
});

test("an order cannot be marked Paid without a payment reference", async () => {
  const created = await createOrder("no-reference");
  await confirm(created.orderId);
  const beforeStock = await stock();

  const result = await updateOrderStatus({ orderId: created.orderId, nextStatus: "PAID" });
  assert.equal(result.ok, false);
  if (!result.ok) assert.match(result.error, /reference/i);
  assert.equal(await stock(), beforeStock);
  assert.equal(
    (await db.order.findUnique({ where: { id: created.orderId }, select: { status: true } }))
      ?.status,
    "AWAITING_PAYMENT",
  );
});

test("marking Paid rolls back when the variant no longer has enough stock", async () => {
  const created = await createOrder("stock-shortage", 2);
  await confirm(created.orderId);
  await referenceFor(created.orderId, created.statusToken);
  const startingStock = await stock();

  await db.productVariant.update({ where: { id: variant.id }, data: { stock: 1 } });
  try {
    const result = await updateOrderStatus({ orderId: created.orderId, nextStatus: "PAID" });
    assert.equal(result.ok, false);
    if (!result.ok) assert.match(result.error, /stock/i);
    assert.equal(await stock(), 1);
    const stored = await db.order.findUnique({
      where: { id: created.orderId },
      select: { status: true, stockDeducted: true },
    });
    assert.equal(stored?.status, "AWAITING_PAYMENT");
    assert.equal(stored?.stockDeducted, false);
  } finally {
    await db.productVariant.update({ where: { id: variant.id }, data: { stock: startingStock } });
  }
});

test("a payment reference cannot be attached to two different orders", async () => {
  const first = await createOrder("reference-first");
  await confirm(first.orderId);
  const reference = await referenceFor(first.orderId, first.statusToken);

  const second = await createOrder("reference-second");
  await confirm(second.orderId);
  const duplicate = await submitPaymentProof({
    token: second.statusToken,
    method: "MTN_MOMO",
    reference,
    receipt: null,
  });
  assert.equal(duplicate.ok, false);
  if (!duplicate.ok) assert.match(duplicate.error, /already linked/i);
  const stored = await db.order.findUnique({
    where: { id: second.orderId },
    select: { paymentReference: true },
  });
  assert.equal(stored?.paymentReference, null);
});
