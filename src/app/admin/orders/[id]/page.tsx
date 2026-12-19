import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { OrderStatusActions } from "@/components/admin/order-status-actions";
import { OrderStatusBadge } from "@/components/status-badge";
import {
  ALLOWED_TRANSITIONS,
  ORDER_STATUS_LABELS,
  type OrderStatusValue,
} from "@/lib/order-status";
import { formatDateTime, formatUgx } from "@/lib/format";
import { getOrderForAdmin } from "@/lib/orders";

export const metadata: Metadata = {
  title: "Order detail",
};

function paymentMethodLabel(method: string | null) {
  if (method === "MTN_MOMO") return "MTN Mobile Money";
  if (method === "AIRTEL_MONEY") return "Airtel Money";
  return "Not submitted";
}

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await getOrderForAdmin(id);
  if (!order) notFound();

  const status = order.status as OrderStatusValue;
  const transitions = ALLOWED_TRANSITIONS[status] ?? [];
  const hasPaymentReference = Boolean(order.paymentReference);

  return (
    <div>
      <Link
        href="/admin/orders"
        className="inline-flex items-center gap-2 text-xs font-extrabold text-plum-700 transition hover:text-orchid-600"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        All orders
      </Link>

      <header className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Order</p>
          <h1 className="mt-2 font-display text-[2.4rem] font-medium leading-none tracking-[-0.04em] text-plum-950 sm:text-5xl">
            {order.orderNumber}
          </h1>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <OrderStatusBadge status={status} className="px-3.5 py-1.5 text-[11px]" />
            <span className="text-xs font-semibold text-muted">
              Placed {formatDateTime(order.createdAt)}
            </span>
          </div>
        </div>
        <Link
          href={`/order/${order.statusToken}`}
          target="_blank"
          rel="noreferrer"
          className="btn-secondary w-fit text-xs"
        >
          Customer view
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </header>

      <div className="mt-7 grid items-start gap-5 xl:grid-cols-[1.25fr_0.75fr]">
        <div className="space-y-5">
          <section className="panel p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="eyebrow">Items ordered</p>
                <h2 className="mt-2 font-display text-2xl font-medium tracking-[-0.025em] text-plum-950">
                  In this parcel
                </h2>
              </div>
              <span className="badge border-line bg-lilac-50 text-plum-800">
                {order.items.reduce((sum, item) => sum + item.quantity, 0)} items
              </span>
            </div>
            <ul className="mt-5 divide-y divide-line">
              {order.items.map((item) => (
                <li key={item.id} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                  <div className="relative h-[76px] w-[60px] shrink-0 overflow-hidden rounded-2xl bg-lilac-100">
                    {item.imageUrl ? (
                      <Image
                        src={item.imageUrl}
                        alt={item.productName}
                        fill
                        sizes="60px"
                        className="object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-extrabold leading-snug text-plum-950">
                      {item.productName}
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      {item.variantName}
                      {item.sku ? ` · ${item.sku}` : ""}
                    </p>
                    <p className="mt-1.5 text-xs font-semibold text-muted">
                      {item.quantity} × {formatUgx(item.unitPrice)}
                    </p>
                  </div>
                  <p className="shrink-0 self-center text-sm font-extrabold text-plum-950">
                    {formatUgx(item.lineTotal)}
                  </p>
                </li>
              ))}
            </ul>
            <div className="mt-5 space-y-2.5 border-t border-line pt-5 text-sm">
              <div className="flex justify-between text-muted">
                <span>Subtotal</span>
                <span className="font-bold text-plum-950">{formatUgx(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-muted">
                <span>Delivery · {order.deliveryZoneName}</span>
                <span className="font-bold text-plum-950">
                  {order.deliveryFee === 0 ? "Free" : formatUgx(order.deliveryFee)}
                </span>
              </div>
              <div className="flex items-end justify-between border-t border-line pt-3">
                <span className="text-sm font-extrabold text-plum-950">Total</span>
                <span className="font-display text-3xl font-medium tracking-[-0.03em] text-plum-950">
                  {formatUgx(order.total)}
                </span>
              </div>
            </div>
          </section>

          <div className="grid gap-5 lg:grid-cols-2">
            <section className="panel p-5 sm:p-6">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-plum-600" />
                <p className="eyebrow">Delivery</p>
              </div>
              <p className="mt-4 text-sm font-extrabold text-plum-950">{order.contactName}</p>
              <p className="mt-2 text-sm leading-6 text-muted">
                {order.deliveryAddress}
                <br />
                {order.deliveryArea}
                {order.deliveryLandmark ? (
                  <>
                    <br />
                    Near {order.deliveryLandmark}
                  </>
                ) : null}
              </p>
              <p className="mt-3 inline-flex rounded-full bg-lilac-100 px-3 py-1.5 text-[11px] font-extrabold text-plum-800">
                {order.deliveryZoneName} · {order.deliveryFee === 0 ? "Free" : formatUgx(order.deliveryFee)}
              </p>
              {order.customerNote ? (
                <p className="mt-4 rounded-2xl bg-amber-50/70 px-3.5 py-3 text-xs leading-5 text-amber-950">
                  <span className="font-extrabold">Customer note:</span> {order.customerNote}
                </p>
              ) : null}
              <div className="mt-5 space-y-2.5 border-t border-line pt-4 text-sm">
                <a href={`mailto:${order.contactEmail}`} className="flex items-center gap-2 font-bold text-plum-800 transition hover:text-orchid-600">
                  <Mail className="h-4 w-4 shrink-0 text-plum-500" />
                  <span className="break-all">{order.contactEmail}</span>
                </a>
                <a href={`tel:${order.contactPhone.replace(/[^\d+]/g, "")}`} className="flex items-center gap-2 font-bold text-plum-800 transition hover:text-orchid-600">
                  <Phone className="h-4 w-4 shrink-0 text-plum-500" />
                  {order.contactPhone}
                </a>
                {order.customerId ? (
                  <Link
                    href={`/admin/customers/${order.customerId}`}
                    className="inline-flex items-center gap-2 text-xs font-extrabold text-plum-700 transition hover:text-orchid-600"
                  >
                    <UserRound className="h-3.5 w-3.5" />
                    View customer profile
                  </Link>
                ) : null}
              </div>
            </section>

            <section className="panel p-5 sm:p-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="eyebrow">Payment verification</p>
                  <h2 className="mt-2 font-display text-2xl font-medium tracking-[-0.025em] text-plum-950">
                    {order.paymentReference ? "Customer submission" : "Waiting on customer"}
                  </h2>
                </div>
                <ShieldCheck className="h-5 w-5 text-plum-500" />
              </div>

              {order.paymentReference ? (
                <>
                  <dl className="mt-4 space-y-3 text-sm">
                    <div className="flex items-start justify-between gap-4">
                      <dt className="text-xs font-bold text-muted">Method</dt>
                      <dd className="text-right font-extrabold text-plum-950">
                        {paymentMethodLabel(order.paymentMethod)}
                      </dd>
                    </div>
                    <div className="flex items-start justify-between gap-4">
                      <dt className="text-xs font-bold text-muted">Transaction reference</dt>
                      <dd className="break-all text-right font-extrabold text-plum-950">
                        {order.paymentReference}
                      </dd>
                    </div>
                    <div className="flex items-start justify-between gap-4">
                      <dt className="text-xs font-bold text-muted">Submitted</dt>
                      <dd className="text-right font-bold text-plum-900">
                        {order.paymentSubmittedAt ? formatDateTime(order.paymentSubmittedAt) : "—"}
                      </dd>
                    </div>
                    <div className="flex items-start justify-between gap-4">
                      <dt className="text-xs font-bold text-muted">Amount expected</dt>
                      <dd className="text-right font-extrabold text-plum-950">
                        {formatUgx(order.total)}
                      </dd>
                    </div>
                  </dl>
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    {order.paymentReceiptKey ? (
                      <a
                        href={`/api/receipts/${order.id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-secondary btn-small text-xs"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        View receipt
                      </a>
                    ) : (
                      <span className="badge border-line bg-lilac-50 text-muted">
                        No receipt attached
                      </span>
                    )}
                    {order.paidAt ? (
                      <span className="badge border-emerald-200 bg-emerald-50 text-emerald-800">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Verified {formatDateTime(order.paidAt)}
                      </span>
                    ) : (
                      <span className="badge border-amber-200 bg-amber-50 text-amber-900">
                        <Clock3 className="h-3.5 w-3.5" />
                        Not yet verified
                      </span>
                    )}
                  </div>
                  {!order.paidAt ? (
                    <p className="mt-4 rounded-2xl bg-lilac-50 px-3.5 py-3 text-xs leading-5 text-plum-900/80">
                      Check the MTN MoMo or Airtel Money statement against the reference
                      and amount above. Mark the order Paid only when you have confirmed
                      the money arrived. This sets stock aside automatically.
                    </p>
                  ) : null}
                </>
              ) : (
                <div className="mt-4 rounded-2xl bg-lilac-50 px-4 py-4 text-sm leading-6 text-muted">
                  {status === "PENDING_CONFIRMATION"
                    ? "Confirm this order first. Once the customer receives payment instructions, their transaction reference will appear here."
                    : "The customer has not submitted a transaction reference yet. You can still review the order details and contact them if needed."}
                </div>
              )}

              {order.refundNote ? (
                <div className="mt-4 rounded-2xl border border-fuchsia-100 bg-fuchsia-50/60 px-3.5 py-3 text-xs leading-5 text-fuchsia-950">
                  <span className="font-extrabold">Refund note:</span> {order.refundNote}
                </div>
              ) : null}
            </section>
          </div>
        </div>

        <div className="space-y-5">
          <section className="panel p-5 sm:p-6">
            <p className="eyebrow">Next step</p>
            <h2 className="mt-2 font-display text-2xl font-medium tracking-[-0.025em] text-plum-950">
              Move this order forward.
            </h2>
            <p className="mt-2 text-xs leading-6 text-muted">
              Status changes are recorded on the timeline and email the customer. Marking
              Paid reduces variant stock once.
            </p>
            <div className="mt-5">
              <OrderStatusActions
                key={`${order.id}-${status}`}
                orderId={order.id}
                currentStatus={status}
                transitions={transitions}
                hasPaymentReference={hasPaymentReference}
              />
            </div>
          </section>

          <section className="panel p-5 sm:p-6">
            <p className="eyebrow">Order timeline</p>
            <ol className="mt-4 space-y-4">
              {order.events.map((event, index) => {
                const eventStatus = event.toStatus as OrderStatusValue;
                const isLast = index === order.events.length - 1;
                return (
                  <li key={event.id} className="relative flex gap-3.5">
                    {!isLast ? (
                      <span
                        aria-hidden="true"
                        className="absolute left-[7px] top-5 h-full w-px bg-line"
                      />
                    ) : null}
                    <span className="relative mt-1.5 h-[15px] w-[15px] shrink-0 rounded-full border-[3px] border-white bg-orchid-500 shadow-[0_0_0_1px_var(--color-lilac-300)]" />
                    <div className="min-w-0 pb-1">
                      <p className="text-xs font-extrabold text-plum-950">
                        {ORDER_STATUS_LABELS[eventStatus]}
                        <span className="ml-2 font-semibold text-muted/70">
                          {event.actor === "ADMIN"
                            ? "Owner"
                            : event.actor === "CUSTOMER"
                              ? "Customer"
                              : event.actor === "GUEST"
                                ? "Guest"
                                : "System"}
                        </span>
                      </p>
                      {event.note ? (
                        <p className="mt-1 text-xs leading-5 text-muted">{event.note}</p>
                      ) : null}
                      <p className="mt-1 text-[10px] font-semibold text-muted/65">
                        {formatDateTime(event.createdAt)}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        </div>
      </div>
    </div>
  );
}
