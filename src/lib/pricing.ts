export type PricedLine = { unitPrice: number; quantity: number };

export function calculateOrderTotals(
  lines: PricedLine[],
  zoneFee: number,
  freeDeliveryThreshold: number | null,
) {
  const subtotal = lines.reduce(
    (sum, line) => sum + line.unitPrice * line.quantity,
    0,
  );
  const deliveryFee =
    freeDeliveryThreshold !== null && subtotal >= freeDeliveryThreshold
      ? 0
      : zoneFee;
  return { subtotal, deliveryFee, total: subtotal + deliveryFee };
}
