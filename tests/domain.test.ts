import assert from "node:assert/strict";
import test from "node:test";
import {
  canTransition,
  getPrimaryNextStatus,
  ORDER_STATUSES,
} from "../src/lib/order-status";
import { calculateOrderTotals } from "../src/lib/pricing";
import {
  checkoutSchema,
  paymentSubmissionSchema,
  validateProductStructure,
  type ProductPayload,
} from "../src/lib/validation";

test("delivery is free exactly at the threshold, not one shilling below", () => {
  const lines = [{ unitPrice: 88000, quantity: 2 }];

  assert.deepEqual(calculateOrderTotals(lines, 8000, 176000), {
    subtotal: 176000,
    deliveryFee: 0,
    total: 176000,
  });
  assert.deepEqual(calculateOrderTotals([{ unitPrice: 175999, quantity: 1 }], 8000, 176000), {
    subtotal: 175999,
    deliveryFee: 8000,
    total: 183999,
  });
  assert.deepEqual(calculateOrderTotals([{ unitPrice: 20000, quantity: 2 }], 12000, null), {
    subtotal: 40000,
    deliveryFee: 12000,
    total: 52000,
  });
  assert.equal(calculateOrderTotals([{ unitPrice: 100, quantity: 1 }], 5000, 0).deliveryFee, 0);
});

test("order status machine only permits forward or explicitly allowed transitions", () => {
  assert.equal(canTransition("PENDING_CONFIRMATION", "AWAITING_PAYMENT"), true);
  assert.equal(canTransition("AWAITING_PAYMENT", "PAID"), true);
  assert.equal(canTransition("PAID", "PROCESSING"), true);
  assert.equal(canTransition("PAID", "AWAITING_PAYMENT"), false);
  assert.equal(canTransition("DELIVERED", "SHIPPED"), false);
  assert.equal(canTransition("DELIVERED", "REFUNDED"), true);
  assert.equal(canTransition("CANCELLED", "PAID"), false);
  assert.equal(canTransition("REFUNDED", "PAID"), false);

  assert.equal(getPrimaryNextStatus("PENDING_CONFIRMATION"), "AWAITING_PAYMENT");
  assert.equal(getPrimaryNextStatus("SHIPPED"), "DELIVERED");
  assert.equal(getPrimaryNextStatus("DELIVERED"), null);
  assert.equal(ORDER_STATUSES.length, 8);
});

const structureBase = {
  optionGroups: [{ name: "Size", values: ["30 ml", "50 ml"] }],
  variants: [
    { options: ["30 ml"], price: 70000, compareAtPrice: null, sku: "A-1" },
    { options: ["50 ml"], price: 105000, compareAtPrice: 115000, sku: "A-2" },
  ],
} as unknown as ProductPayload;

test("variant structure rejects missing, duplicate and invalid combinations", () => {
  assert.equal(validateProductStructure(structureBase), null);

  const missing = {
    ...structureBase,
    variants: [structureBase.variants[0]],
  } as ProductPayload;
  assert.match(validateProductStructure(missing) ?? "", /do not match/i);

  const duplicate = {
    ...structureBase,
    variants: [structureBase.variants[0], { ...structureBase.variants[0], sku: "A-3" }],
  } as ProductPayload;
  assert.match(validateProductStructure(duplicate) ?? "", /Duplicate variant/i);

  const badCompareAt = {
    ...structureBase,
    variants: [
      { ...structureBase.variants[0], compareAtPrice: 70000 },
      structureBase.variants[1],
    ],
  } as ProductPayload;
  assert.match(validateProductStructure(badCompareAt) ?? "", /Compare-at price/i);

  const sameSku = {
    ...structureBase,
    variants: [
      structureBase.variants[0],
      { ...structureBase.variants[1], sku: "a-1" },
    ],
  } as ProductPayload;
  assert.match(validateProductStructure(sameSku) ?? "", /SKU/i);
});

test("checkout validation requires contact, delivery, items and a request key", () => {
  const valid = checkoutSchema.safeParse({
    contactName: "Amina Nakato",
    contactEmail: "SHOPPER@MAKBEAUTY.EXAMPLE",
    contactPhone: "+256 700 123 456",
    deliveryZoneId: "zone-1",
    deliveryArea: "Ntinda, Kampala",
    deliveryAddress: "Plot 12, Kira Road",
    items: [{ variantId: "variant-1", quantity: 1 }],
    requestKey: "request-12345678",
  });
  assert.equal(valid.success, true);
  if (valid.success) {
    assert.equal(valid.data.contactEmail, "shopper@makbeauty.example");
    assert.equal(valid.data.marketingOptIn, false);
  }

  assert.equal(
    checkoutSchema.safeParse({
      contactName: "A",
      contactEmail: "not-an-email",
      contactPhone: "123",
      deliveryZoneId: "",
      deliveryArea: "",
      deliveryAddress: "",
      items: [],
      requestKey: "x",
    }).success,
    false,
  );
  assert.equal(
    paymentSubmissionSchema.safeParse({ method: "CARD", reference: "abc" }).success,
    false,
  );
  assert.equal(
    paymentSubmissionSchema.safeParse({ method: "AIRTEL_MONEY", reference: "TX-1234" }).success,
    true,
  );
});
