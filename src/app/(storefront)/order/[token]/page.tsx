import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Check,
  CheckCircle2,
  CircleAlert,
  Clock3,
  Mail,
  MapPin,
  PackageCheck,
  Phone,
  ShieldCheck,
  Smartphone,
  Truck,
} from "lucide-react";
import { PaymentProofForm } from "@/components/payment-proof-form";
import { OrderStatusBadge } from "@/components/status-badge";
import { getOrderByStatusToken } from "@/lib/orders";
import { getStoreSettings } from "@/lib/settings";
import {
  ORDER_STATUS_DESCRIPTIONS,
  ORDER_FLOW,
  progressIndex,
  type OrderStatusValue,
} from "@/lib/order-status";
import { formatDate, formatDateTime, formatUgx } from "@/lib/format";
import { cn } from "@/lib/cn";

export const metadata: Metadata = {
  title: "Your order",
  robots: { index: false, follow: false },
};

const timelineLabels: Record<OrderStatusValue, string> = {
  PENDING_CONFIRMATION: "Placed",
  AWAITING_PAYMENT: "Confirmed",
  PAID: "Paid",
  PROCESSING: "Packing",
  SHIPPED: "On its way",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  REFUNDED: "Refunded",
};

const titles: Record<OrderStatusValue, string> = {
  PENDING_CONFIRMATION: "We’ve got your order.",
  AWAITING_PAYMENT: "Your order is confirmed.",
  PAID: "Payment received. Thank you.",
  PROCESSING: "We’re packing your order.",
  SHIPPED: "Your ritual is on its way.",
  DELIVERED: "Delivered. Enjoy your ritual.",
  CANCELLED: "This order was cancelled.",
  REFUNDED: "This order was marked refunded.",
};

function paymentMethodLabel(method: string | null) {
  if (method === "MTN_MOMO") return "MTN Mobile Money";
  if (method === "AIRTEL_MONEY") return "Airtel Money";
  return "Mobile money";
}

export default async function OrderStatusPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const [order, settings] = await Promise.all([
    getOrderByStatusToken(token),
    getStoreSettings(),
  ]);
  if (!order) notFound();

  const status = order.status as OrderStatusValue;
  const isVerifying = status === "AWAITING_PAYMENT" && Boolean(order.paymentSubmittedAt);
  const hasSubmitted = Boolean(order.paymentSubmittedAt);
  const currentProgress = progressIndex(status);
  const isTerminalNegative = status === "CANCELLED" || status === "REFUNDED";
  const firstName = order.contactName.split(/\s+/)[0] || order.contactName;

  const phoneHref = `tel:${settings.supportPhone.replace(/[^\d+]/g, "")}`;
  const title = isVerifying ? "We’re checking your payment." : titles[status];
  const description = isVerifying
    ? "Thank you — we’ve received your payment details. A real person at M.A.K will verify them and update this page shortly."
    : ORDER_STATUS_DESCRIPTIONS[status];

  return (
    <section className="container-mak py-8 sm:py-12">
      <nav aria-label="Breadcrumb" className="text-xs font-bold text-muted">
        <Link href="/" className="transition hover:text-plum-800">
          Home
        </Link>
        <span className="mx-2.5 text-muted/40">/</span>
        <span className="text-plum-900">Order {order.orderNumber}</span>
      </nav>

      <div className="relative isolate mt-6 overflow-hidden rounded-[36px] bg-plum-950 px-6 py-9 text-white sm:px-10 sm:py-12 lg:px-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-32 -z-10 h-[420px] w-[420px] rounded-full bg-gradient-to-br from-orchid-500/50 via-plum-600/30 to-transparent blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 left-1/3 -z-10 h-64 w-64 rounded-full bg-blush-200/10 blur-3xl"
        />
        <p className="eyebrow-light">
          Order {order.orderNumber} · {formatDate(order.createdAt)}
        </p>
        <h1 className="mt-3 max-w-[720px] font-display text-4xl font-medium leading-[1.02] tracking-[-0.035em] text-white sm:text-5xl">
          {title}
        </h1>
        <p className="mt-4 max-w-[600px] text-[15px] leading-7 text-lilac-200/80">
          {description}
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <OrderStatusBadge status={status} className="px-4 py-2 text-xs" />
          <span className="text-xs font-semibold text-lilac-200/60">
            A private page for {firstName}. Keep this link to yourself.
          </span>
        </div>
      </div>

      {!isTerminalNegative && currentProgress >= 0 ? (
        <div className="mt-5 rounded-[28px] border border-line bg-white p-5 shadow-card sm:p-6">
          <div className="grid grid-cols-3 gap-x-2 gap-y-5 sm:grid-cols-6 sm:gap-3">
            {ORDER_FLOW.map((step, index) => {
              const complete = index <= currentProgress;
              const current = index === currentProgress;
              return (
                <div key={step} className="flex flex-col items-center text-center">
                  <span
                    className={cn(
                      "flex h-8 w-8 items-center justify-center rounded-full border text-[11px] font-extrabold transition",
                      complete
                        ? "border-plum-800 bg-plum-800 text-white"
                        : "border-line bg-white text-muted/50",
                      current && "ring-4 ring-lilac-200",
                    )}
                  >
                    {complete ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : index + 1}
                  </span>
                  <span
                    className={cn(
                      "mt-2 text-[11px] font-extrabold sm:text-xs",
                      complete ? "text-plum-900" : "text-muted/55",
                    )}
                  >
                    {timelineLabels[step]}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.18fr_0.82fr] lg:gap-10">
        <div className="space-y-6">
          {status === "PENDING_CONFIRMATION" ? (
            <div className="rounded-[28px] border border-line bg-white p-6 shadow-card sm:p-7">
              <div className="flex items-start gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-800">
                  <Clock3 className="h-5 w-5" />
                </span>
                <div>
                  <p className="eyebrow">What happens next</p>
                  <h2 className="mt-1.5 font-display text-2xl font-medium text-plum-950">
                    M.A.K is checking your order.
                  </h2>
                  <p className="mt-2 text-sm leading-7 text-muted">
                    We’re checking stock and your delivery area before sending payment
                    instructions. You’ll get an email as soon as the order is confirmed.
                    Nothing is paid yet.
                  </p>
                </div>
              </div>
              <ol className="mt-5 grid gap-3 border-t border-line pt-5">
                {[
                  "We confirm availability and delivery.",
                  "You receive MTN MoMo or Airtel Money instructions here.",
                  "You pay and submit the transaction reference.",
                  "M.A.K verifies and packs your order.",
                ].map((line, index) => (
                  <li key={line} className="flex items-start gap-3 text-sm leading-6 text-muted">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-lilac-100 text-[11px] font-extrabold text-plum-800">
                      {index + 1}
                    </span>
                    {line}
                  </li>
                ))}
              </ol>
            </div>
          ) : null}

          {status === "AWAITING_PAYMENT" ? (
            <>
              <div className="rounded-[28px] border border-line bg-white p-6 shadow-card sm:p-7">
                <p className="eyebrow">Complete your payment</p>
                <h2 className="mt-2 font-display text-3xl font-medium tracking-[-0.03em] text-plum-950">
                  Pay {formatUgx(order.total)} by mobile money.
                </h2>
                <div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl bg-lilac-50 px-4 py-3.5 text-sm">
                  <span className="font-semibold text-muted">Use this reference:</span>
                  <strong className="font-extrabold tracking-wide text-plum-900">
                    {order.orderNumber}
                  </strong>
                  <span className="hidden h-1 w-1 rounded-full bg-muted/40 sm:inline-block" />
                  <span className="font-semibold text-muted">Pay the exact total.</span>
                </div>

                <div className="mt-5 grid gap-3">
                  {[
                    {
                      name: "MTN Mobile Money",
                      instructions: settings.mtnInstructions,
                    },
                    {
                      name: "Airtel Money",
                      instructions: settings.airtelInstructions,
                    },
                  ].map((method) => (
                    <div
                      key={method.name}
                      className="rounded-[22px] border border-line bg-lilac-25 p-4 sm:p-5"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-lilac-100 text-plum-700">
                          <Smartphone className="h-4 w-4" />
                        </span>
                        <h3 className="text-sm font-extrabold text-plum-950">{method.name}</h3>
                      </div>
                      <p className="mt-3 whitespace-pre-line text-[13px] leading-6 text-muted">
                        {method.instructions}
                      </p>
                    </div>
                  ))}
                </div>

                <p className="mt-4 flex items-start gap-2 text-xs leading-6 text-muted">
                  <ShieldCheck className="mt-1 h-4 w-4 shrink-0 text-plum-600" />
                  For your safety, M.A.K will only contact you from the phone number or
                  email listed on this page. Never send money without an order number.
                </p>
              </div>

              <div className="rounded-[28px] border border-line bg-white p-6 shadow-card sm:p-7">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="eyebrow">After you pay</p>
                    <h2 className="mt-2 font-display text-2xl font-medium text-plum-950">
                      Send us your transaction reference.
                    </h2>
                  </div>
                  {hasSubmitted ? (
                    <span className="badge shrink-0 border-emerald-200 bg-emerald-50 text-emerald-800">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Submitted
                    </span>
                  ) : null}
                </div>

                {hasSubmitted ? (
                  <div className="mt-4 rounded-[22px] border border-emerald-100 bg-emerald-50/60 p-4 text-sm leading-6 text-emerald-950">
                    <p className="font-extrabold">
                      {paymentMethodLabel(order.paymentMethod)} · {order.paymentReference}
                    </p>
                    <p className="mt-1 text-xs text-emerald-900/70">
                      Submitted {order.paymentSubmittedAt ? formatDateTime(order.paymentSubmittedAt) : ""}
                      {order.paymentReceiptKey ? " · Receipt attached" : " · No receipt attached"}
                    </p>
                    <p className="mt-2 text-[13px] text-emerald-900/80">
                      M.A.K is verifying your payment. You can update these details below if
                      something was entered incorrectly.
                    </p>
                  </div>
                ) : null}

                <details className="group mt-4" open={!hasSubmitted}>
                  <summary className="flex list-none items-center justify-between gap-4 rounded-2xl border border-line bg-white px-4 py-3 text-sm font-extrabold text-plum-900 [&::-webkit-details-marker]:hidden">
                    {hasSubmitted ? "Update payment details" : "Submit payment details"}
                    <span className="text-xs font-semibold text-muted group-open:hidden">
                      Open
                    </span>
                    <span className="hidden text-xs font-semibold text-muted group-open:inline">
                      Close
                    </span>
                  </summary>
                  <div className="mt-4">
                    <PaymentProofForm
                      token={token}
                      existingMethod={order.paymentMethod}
                      existingReference={order.paymentReference}
                      hasExisting={hasSubmitted}
                    />
                  </div>
                </details>

                <p className="mt-4 text-xs leading-6 text-muted">
                  Once your reference is submitted, M.A.K checks the payment and updates this
                  page. If you need to change anything after marking the order paid, contact us.
                </p>
              </div>
            </>
          ) : null}

          {status === "PAID" || status === "PROCESSING" || status === "SHIPPED" || status === "DELIVERED" ? (
            <div className="rounded-[28px] border border-line bg-white p-6 shadow-card sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-800">
                    <CheckCircle2 className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="eyebrow">Payment verified</p>
                    <h2 className="mt-1.5 font-display text-2xl font-medium text-plum-950">
                      {paymentMethodLabel(order.paymentMethod)}
                    </h2>
                    {order.paymentReference ? (
                      <p className="mt-1 text-sm text-muted">
                        Reference: <strong className="font-bold text-plum-900">{order.paymentReference}</strong>
                      </p>
                    ) : null}
                  </div>
                </div>
                {order.paidAt ? (
                  <p className="text-xs font-semibold text-muted">
                    Verified {formatDateTime(order.paidAt)}
                  </p>
                ) : null}
              </div>
              {status === "DELIVERED" ? (
                <p className="mt-4 rounded-2xl bg-lilac-50 px-4 py-3.5 text-sm leading-6 text-muted">
                  We hope your M.A.K ritual feels like a little moment for yourself. Tag us
                  or send a note — we love hearing how it went.
                </p>
              ) : null}
            </div>
          ) : null}

          {isTerminalNegative ? (
            <div className="rounded-[28px] border border-line bg-white p-6 shadow-card sm:p-7">
              <div className="flex items-start gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-700">
                  <CircleAlert className="h-5 w-5" />
                </span>
                <div>
                  <p className="eyebrow">Order update</p>
                  <h2 className="mt-1.5 font-display text-2xl font-medium text-plum-950">
                    {status === "CANCELLED" ? "This order has been cancelled." : "This order has been refunded."}
                  </h2>
                  <p className="mt-2 text-sm leading-7 text-muted">
                    {status === "CANCELLED"
                      ? "Any stock held for this order has been returned to the shelf. No payment is due."
                      : "M.A.K has recorded this order as refunded. The refund itself is handled offline by our team."}
                  </p>
                  {status === "REFUNDED" && order.refundNote ? (
                    <p className="mt-3 rounded-2xl bg-lilac-50 px-4 py-3 text-sm leading-6 text-plum-900">
                      <span className="font-extrabold">Refund note:</span> {order.refundNote}
                    </p>
                  ) : null}
                  <p className="mt-3 text-sm leading-7 text-muted">
                    Questions?{" "}
                    <Link href="/contact" className="font-extrabold text-plum-800 underline decoration-orchid-400 underline-offset-2">
                      Talk to M.A.K
                    </Link>
                    .
                  </p>
                </div>
              </div>
            </div>
          ) : null}

          <div className="rounded-[28px] border border-line bg-white p-6 shadow-card sm:p-7">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="eyebrow">In your parcel</p>
                <h2 className="mt-2 font-display text-2xl font-medium text-plum-950">
                  Order details
                </h2>
              </div>
              <PackageCheck className="h-6 w-6 text-plum-500" />
            </div>
            <ul className="mt-5 divide-y divide-line">
              {order.items.map((item) => (
                <li key={item.id} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                  <div className="relative h-[82px] w-[66px] shrink-0 overflow-hidden rounded-2xl bg-lilac-100">
                    {item.imageUrl ? (
                      <Image
                        src={item.imageUrl}
                        alt={item.productName}
                        fill
                        sizes="66px"
                        className="object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col justify-center">
                    <p className="text-sm font-extrabold leading-snug text-plum-950">
                      {item.productName}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-muted">
                      {item.variantName} · Qty {item.quantity}
                    </p>
                    <p className="mt-1.5 text-xs font-extrabold text-plum-900">
                      {formatUgx(item.unitPrice)} each
                    </p>
                  </div>
                  <div className="self-center text-sm font-extrabold text-plum-950">
                    {formatUgx(item.lineTotal)}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-[100px]">
          <div className="rounded-[28px] border border-line bg-white p-6 shadow-card">
            <p className="eyebrow">Payment summary</p>
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between text-muted">
                <span>Subtotal</span>
                <span className="font-bold text-plum-950">{formatUgx(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-muted">
                <span>Delivery</span>
                <span className="font-bold text-plum-950">
                  {order.deliveryFee === 0 ? "Free" : formatUgx(order.deliveryFee)}
                </span>
              </div>
              <div className="flex items-end justify-between border-t border-line pt-4">
                <span className="font-extrabold text-plum-950">Total</span>
                <span className="font-display text-3xl font-medium tracking-[-0.03em] text-plum-950">
                  {formatUgx(order.total)}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-[28px] border border-line bg-white p-6 shadow-card">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-plum-600" />
              <p className="eyebrow">Delivering to</p>
            </div>
            <p className="mt-3 text-sm font-extrabold text-plum-950">{order.contactName}</p>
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
              <br />
              <span className="font-semibold text-plum-800">{order.deliveryZoneName}</span>
            </p>
            {order.customerNote ? (
              <p className="mt-3 rounded-2xl bg-lilac-50 px-3.5 py-3 text-xs leading-5 text-plum-900">
                <span className="font-extrabold">Your note:</span> {order.customerNote}
              </p>
            ) : null}
            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 border-t border-line pt-4 text-xs text-muted">
              <span className="inline-flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5" />
                {order.contactEmail}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5" />
                {order.contactPhone}
              </span>
            </div>
            <p className="mt-4 flex items-start gap-2 text-[11px] leading-5 text-muted">
              <Truck className="mt-0.5 h-4 w-4 shrink-0 text-plum-600" />
              Delivery timing is arranged by M.A.K after payment is verified.
            </p>
          </div>

          <div className="rounded-[28px] border border-line bg-lilac-50/70 p-6">
            <p className="eyebrow">Need a hand?</p>
            <p className="mt-2 text-sm leading-6 text-muted">
              If anything about this order needs a human eye, M.A.K is here.
            </p>
            <div className="mt-4 space-y-2 text-sm font-bold">
              <a
                href={`mailto:${settings.supportEmail}`}
                className="flex items-center gap-2 text-plum-800 transition hover:text-orchid-600"
              >
                <Mail className="h-4 w-4" />
                {settings.supportEmail}
              </a>
              <a
                href={phoneHref}
                className="flex items-center gap-2 text-plum-800 transition hover:text-orchid-600"
              >
                <Phone className="h-4 w-4" />
                {settings.supportPhone}
              </a>
            </div>
            <p className="mt-4 text-[11px] leading-5 text-muted">
              Mention order <strong>{order.orderNumber}</strong> when you get in touch.
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
