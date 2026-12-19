import { cn } from "@/lib/cn";
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_TONE,
  type OrderStatusValue,
} from "@/lib/order-status";

export function OrderStatusBadge({
  status,
  className,
}: {
  status: OrderStatusValue;
  className?: string;
}) {
  return (
    <span className={cn("badge", ORDER_STATUS_TONE[status], className)}>
      {ORDER_STATUS_LABELS[status]}
    </span>
  );
}
