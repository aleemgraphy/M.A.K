export const ORDER_STATUSES = [
  "PENDING_CONFIRMATION",
  "AWAITING_PAYMENT",
  "PAID",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REFUNDED",
] as const;

export type OrderStatusValue = (typeof ORDER_STATUSES)[number];

export const ORDER_FLOW: OrderStatusValue[] = [
  "PENDING_CONFIRMATION",
  "AWAITING_PAYMENT",
  "PAID",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
];

export const ORDER_STATUS_LABELS: Record<OrderStatusValue, string> = {
  PENDING_CONFIRMATION: "Pending confirmation",
  AWAITING_PAYMENT: "Awaiting payment",
  PAID: "Paid",
  PROCESSING: "Processing",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  REFUNDED: "Refunded",
};

export const ORDER_STATUS_DESCRIPTIONS: Record<OrderStatusValue, string> = {
  PENDING_CONFIRMATION:
    "M.A.K is checking your items and delivery details before sending payment instructions.",
  AWAITING_PAYMENT:
    "Your order is confirmed. Send payment using the instructions on this page and submit your transaction reference.",
  PAID: "We have verified your payment and your order is getting ready for packing.",
  PROCESSING: "Your order is being packed with care.",
  SHIPPED: "Your order is on its way.",
  DELIVERED: "Your order has been delivered. We hope you love it.",
  CANCELLED: "This order has been cancelled. Any stock held for it has been released.",
  REFUNDED: "This order has been marked as refunded.",
};

export const ALLOWED_TRANSITIONS: Record<OrderStatusValue, OrderStatusValue[]> = {
  PENDING_CONFIRMATION: ["AWAITING_PAYMENT", "CANCELLED"],
  AWAITING_PAYMENT: ["PAID", "CANCELLED"],
  PAID: ["PROCESSING", "CANCELLED", "REFUNDED"],
  PROCESSING: ["SHIPPED", "CANCELLED", "REFUNDED"],
  SHIPPED: ["DELIVERED", "REFUNDED"],
  DELIVERED: ["REFUNDED"],
  CANCELLED: ["REFUNDED"],
  REFUNDED: [],
};

export const ORDER_STATUS_TONE: Record<OrderStatusValue, string> = {
  PENDING_CONFIRMATION: "border-amber-200 bg-amber-50 text-amber-900",
  AWAITING_PAYMENT: "border-rose-200 bg-rose-50 text-rose-900",
  PAID: "border-violet-200 bg-violet-50 text-violet-900",
  PROCESSING: "border-sky-200 bg-sky-50 text-sky-900",
  SHIPPED: "border-indigo-200 bg-indigo-50 text-indigo-900",
  DELIVERED: "border-emerald-200 bg-emerald-50 text-emerald-900",
  CANCELLED: "border-slate-200 bg-slate-100 text-slate-700",
  REFUNDED: "border-fuchsia-200 bg-fuchsia-50 text-fuchsia-900",
};

export const ACTION_LABELS: Partial<Record<OrderStatusValue, string>> = {
  AWAITING_PAYMENT: "Confirm order & request payment",
  PAID: "Verify payment & mark paid",
  PROCESSING: "Start processing",
  SHIPPED: "Mark as shipped",
  DELIVERED: "Mark as delivered",
  CANCELLED: "Cancel order",
  REFUNDED: "Mark as refunded",
};

export function isOrderStatus(value: unknown): value is OrderStatusValue {
  return typeof value === "string" && ORDER_STATUSES.includes(value as OrderStatusValue);
}

export function canTransition(from: OrderStatusValue, to: OrderStatusValue) {
  return ALLOWED_TRANSITIONS[from]?.includes(to) ?? false;
}

export function getPrimaryNextStatus(status: OrderStatusValue) {
  const index = ORDER_FLOW.indexOf(status);
  if (index === -1 || index === ORDER_FLOW.length - 1) return null;
  return ORDER_FLOW[index + 1] ?? null;
}

export function isFulfilledStatus(status: OrderStatusValue) {
  return ["PAID", "PROCESSING", "SHIPPED", "DELIVERED"].includes(status);
}

export function isOpenStatus(status: OrderStatusValue) {
  return !["CANCELLED", "REFUNDED"].includes(status);
}

export function progressIndex(status: OrderStatusValue) {
  return ORDER_FLOW.indexOf(status);
}
