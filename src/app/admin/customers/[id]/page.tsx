import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Mail,
  Phone,
  ShoppingBag,
  UserRound,
} from "lucide-react";
import { OrderStatusBadge } from "@/components/status-badge";
import { formatDateTime, formatUgx, getInitials, pluralise } from "@/lib/format";
import type { OrderStatusValue } from "@/lib/order-status";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Customer profile",
};

const PAID_STATUSES: OrderStatusValue[] = ["PAID", "PROCESSING", "SHIPPED", "DELIVERED"];

export default async function AdminCustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const customer = await prisma.customerProfile.findUnique({
    where: { id },
    include: {
      orders: {
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          orderNumber: true,
          status: true,
          total: true,
          createdAt: true,
          paymentSubmittedAt: true,
          _count: { select: { items: true } },
          items: { select: { productName: true, variantName: true, quantity: true }, take: 3 },
        },
      },
    },
  });
  if (!customer) notFound();

  const displayName = customer.name?.trim() || "Guest customer";
  const paidOrders = customer.orders.filter((order) =>
    PAID_STATUSES.includes(order.status as OrderStatusValue),
  );
  const totalSpent = paidOrders.reduce((sum, order) => sum + order.total, 0);
  const lastOrder = customer.orders[0];

  return (
    <div>
      <Link
        href="/admin/customers"
        className="inline-flex items-center gap-2 text-xs font-extrabold text-plum-700 transition hover:text-orchid-600"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        All customers
      </Link>

      <header className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-start gap-4">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-lilac-100 font-display text-2xl font-semibold text-plum-800">
            {getInitials(displayName) || "?"}
          </span>
          <div>
            <p className="eyebrow">Customer profile</p>
            <h1 className="mt-2 font-display text-[2.4rem] font-medium leading-none tracking-[-0.04em] text-plum-950 sm:text-5xl">
              {displayName}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="badge border-line bg-lilac-50 text-plum-800">
                {customer.clerkUserId ? "Signed-in account" : "Guest profile"}
              </span>
              {customer.marketingOptIn ? (
                <span className="badge border-emerald-200 bg-emerald-50 text-emerald-800">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Email opted in
                </span>
              ) : null}
            </div>
          </div>
        </div>
      </header>

      <div className="mt-7 grid items-start gap-5 xl:grid-cols-[1.25fr_0.75fr]">
        <div className="space-y-5">
          <section className="panel p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="eyebrow">Order history</p>
                <h2 className="mt-2 font-display text-2xl font-medium tracking-[-0.025em] text-plum-950">
                  Their rituals.
                </h2>
              </div>
              <ShoppingBag className="h-5 w-5 text-plum-500" />
            </div>
            {customer.orders.length === 0 ? (
              <p className="mt-4 rounded-2xl bg-lilac-50 px-4 py-4 text-sm leading-6 text-muted">
                This profile was created from a mailing-list opt-in or a guest checkout
                that has not completed an order yet. No orders are attached.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {customer.orders.map((order) => (
                  <li key={order.id}>
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="group block rounded-[22px] border border-line bg-white p-4 transition hover:border-orchid-500/50 hover:bg-lilac-25"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-plum-700">
                            {order.orderNumber}
                          </p>
                          <p className="mt-1 text-xs font-semibold text-muted">
                            {formatDateTime(order.createdAt)} · {order._count.items}{" "}
                            {pluralise(order._count.items, "item")}
                          </p>
                        </div>
                        <OrderStatusBadge status={order.status as OrderStatusValue} />
                      </div>
                      <div className="mt-3 flex items-end justify-between gap-3 border-t border-line pt-3">
                        <p className="text-xs leading-5 text-muted">
                          {order.items.map((item) => item.productName).join(" · ")}
                          {order._count.items > order.items.length ? " …" : ""}
                        </p>
                        <span className="flex shrink-0 items-center gap-2 text-sm font-extrabold text-plum-950">
                          {formatUgx(order.total)}
                          <ArrowRight className="h-3.5 w-3.5 text-plum-600 transition group-hover:translate-x-0.5" />
                        </span>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="space-y-5">
          <section className="grid grid-cols-2 gap-3">
            <div className="rounded-[22px] border border-line bg-white p-4 shadow-card">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-plum-700/75">
                Total paid
              </p>
              <p className="mt-2 font-display text-[1.55rem] font-medium leading-none tracking-[-0.03em] text-plum-950">
                {formatUgx(totalSpent)}
              </p>
              <p className="mt-1.5 text-[11px] text-muted">
                {paidOrders.length} paid {pluralise(paidOrders.length, "order")}
              </p>
            </div>
            <div className="rounded-[22px] border border-line bg-white p-4 shadow-card">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-plum-700/75">
                Last order
              </p>
              <p className="mt-2 font-display text-[1.55rem] font-medium leading-none tracking-[-0.03em] text-plum-950">
                {lastOrder ? formatDateTime(lastOrder.createdAt).split(",")[0] : "—"}
              </p>
              <p className="mt-1.5 text-[11px] text-muted">
                {lastOrder ? lastOrder.orderNumber : "No orders yet"}
              </p>
            </div>
          </section>

          <section className="panel p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <UserRound className="h-4 w-4 text-plum-600" />
              <p className="eyebrow">Contact details</p>
            </div>
            <p className="mt-4 text-sm font-extrabold text-plum-950">{displayName}</p>
            <div className="mt-3 space-y-2.5 text-sm">
              <a href={`mailto:${customer.email}`} className="flex items-center gap-2 font-bold text-plum-800 transition hover:text-orchid-600">
                <Mail className="h-4 w-4 shrink-0 text-plum-500" />
                <span className="break-all">{customer.email}</span>
              </a>
              {customer.phone ? (
                <a href={`tel:${customer.phone.replace(/[^\d+]/g, "")}`} className="flex items-center gap-2 font-bold text-plum-800 transition hover:text-orchid-600">
                  <Phone className="h-4 w-4 shrink-0 text-plum-500" />
                  {customer.phone}
                </a>
              ) : (
                <p className="text-xs text-muted">No phone number stored yet.</p>
              )}
            </div>
            <dl className="mt-5 space-y-3 border-t border-line pt-4 text-xs">
              <div className="flex items-start justify-between gap-3">
                <dt className="font-bold text-muted">Profile created</dt>
                <dd className="text-right font-bold text-plum-900">{formatDateTime(customer.createdAt)}</dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="font-bold text-muted">Email consent</dt>
                <dd className="text-right font-bold text-plum-900">
                  {customer.marketingOptIn
                    ? customer.marketingOptInAt
                      ? `Opted in ${formatDateTime(customer.marketingOptInAt)}`
                      : "Opted in"
                    : "Not opted in"}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="font-bold text-muted">Identity link</dt>
                <dd className="text-right font-bold text-plum-900">
                  {customer.clerkUserId ? "Linked to Clerk account" : "No account linked"}
                </dd>
              </div>
            </dl>
            <p className="mt-4 rounded-2xl bg-lilac-50 px-3.5 py-3 text-[11px] leading-5 text-muted">
              Customer profile editing, notes, flags and deletion are planned for a later
              release. This profile is read-only in the Launch Core.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
