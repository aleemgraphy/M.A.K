import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ChevronRight,
  PackageOpen,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";
import { OrderStatusBadge } from "@/components/status-badge";
import { formatDateTime, formatUgx } from "@/lib/format";
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUSES,
  isOrderStatus,
  type OrderStatusValue,
} from "@/lib/order-status";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/cn";

export const metadata: Metadata = {
  title: "Orders",
};

export const dynamic = "force-dynamic";

type OrdersQuery = { status?: string; q?: string };

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<OrdersQuery>;
}) {
  const query = await searchParams;
  const statusFilter = isOrderStatus(query.status) ? query.status : null;
  const search = query.q?.trim() ?? "";

  const where = {
    ...(statusFilter ? { status: statusFilter } : {}),
    ...(search
      ? {
          OR: [
            { orderNumber: { contains: search, mode: "insensitive" as const } },
            { contactName: { contains: search, mode: "insensitive" as const } },
            { contactEmail: { contains: search, mode: "insensitive" as const } },
            { contactPhone: { contains: search, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [orders, groupedCounts] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 100,
      select: {
        id: true,
        orderNumber: true,
        status: true,
        contactName: true,
        contactEmail: true,
        contactPhone: true,
        total: true,
        createdAt: true,
        paymentSubmittedAt: true,
        items: { select: { quantity: true } },
      },
    }),
    prisma.order.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),
  ]);

  const counts = new Map<OrderStatusValue, number>(
    groupedCounts.map((row) => [row.status as OrderStatusValue, row._count._all]),
  );
  const totalCount = [...counts.values()].reduce((sum, value) => sum + value, 0);
  const hasFilters = Boolean(statusFilter || search);

  const buildHref = (status?: OrderStatusValue | null) => {
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (search) params.set("q", search);
    const value = params.toString();
    return value ? `/admin/orders?${value}` : "/admin/orders";
  };

  return (
    <div>
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Order requests</p>
          <h1 className="mt-2.5 font-display text-[2.6rem] font-medium leading-[0.98] tracking-[-0.04em] text-plum-950 sm:text-5xl">
            Orders
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted">
            Confirm, verify payments and move each parcel from request to delivered.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold text-muted">
          <ShoppingBag className="h-4 w-4 text-plum-600" />
          {totalCount} orders in total
        </div>
      </header>

      <div className="mt-7 flex flex-col gap-4 rounded-[26px] border border-line bg-white p-4 shadow-card sm:p-5">
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
          <Link
            href={buildHref(null)}
            className={cn(
              "inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-extrabold transition",
              !statusFilter
                ? "border-plum-800 bg-plum-800 text-white"
                : "border-line bg-white text-plum-800 hover:border-orchid-500",
            )}
          >
            All
            <span className={cn("rounded-full px-1.5 py-0.5 text-[10px]", !statusFilter ? "bg-white/15" : "bg-lilac-100")}>
              {totalCount}
            </span>
          </Link>
          {ORDER_STATUSES.map((status) => {
            const active = statusFilter === status;
            const count = counts.get(status) ?? 0;
            return (
              <Link
                key={status}
                href={buildHref(status)}
                className={cn(
                  "inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-extrabold transition",
                  active
                    ? "border-plum-800 bg-plum-800 text-white"
                    : "border-line bg-white text-plum-800 hover:border-orchid-500",
                )}
              >
                {ORDER_STATUS_LABELS[status]}
                <span className={cn("rounded-full px-1.5 py-0.5 text-[10px]", active ? "bg-white/15" : "bg-lilac-100")}>
                  {count}
                </span>
              </Link>
            );
          })}
        </div>

        <form method="get" action="/admin/orders" className="flex flex-col gap-2 sm:flex-row">
          {statusFilter ? <input type="hidden" name="status" value={statusFilter} /> : null}
          <label htmlFor="order-search" className="sr-only">
            Search orders
          </label>
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted/55" />
            <input
              id="order-search"
              name="q"
              defaultValue={search}
              placeholder="Order number, customer name, email or phone"
              className="field-input pl-10"
            />
          </div>
          <button type="submit" className="btn-primary btn-small shrink-0">
            Search
          </button>
          {hasFilters ? (
            <Link href="/admin/orders" className="btn-ghost btn-small shrink-0">
              <X className="h-3.5 w-3.5" />
              Clear
            </Link>
          ) : null}
        </form>
      </div>

      {orders.length === 0 ? (
        <div className="panel mt-5 flex flex-col items-center px-6 py-16 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-lilac-100 text-plum-700">
            <PackageOpen className="h-6 w-6" strokeWidth={1.6} />
          </span>
          <h2 className="mt-4 font-display text-3xl font-medium text-plum-950">
            {hasFilters ? "No orders match those filters." : "No order requests yet."}
          </h2>
          <p className="mt-2 max-w-md text-sm leading-6 text-muted">
            {hasFilters
              ? "Try a different status or search term, or clear the filters to see every order."
              : "When a shopper submits an order request, it will appear here for you to confirm and request payment."}
          </p>
          {hasFilters ? (
            <Link href="/admin/orders" className="btn-secondary btn-small mt-5">
              Clear filters
            </Link>
          ) : (
            <Link href="/" className="btn-secondary btn-small mt-5">
              View storefront
            </Link>
          )}
        </div>
      ) : (
        <>
          <div className="panel mt-5 hidden overflow-hidden md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-lilac-25 text-[10px] font-extrabold uppercase tracking-[0.13em] text-plum-700/75">
                <tr>
                  <th className="px-5 py-3.5">Order</th>
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Items</th>
                  <th className="px-5 py-3.5 text-right">Total</th>
                  <th className="px-5 py-3.5" aria-label="Open" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {orders.map((order) => (
                  <tr key={order.id} className="group transition hover:bg-lilac-25/70">
                    <td className="px-5 py-4">
                      <Link href={`/admin/orders/${order.id}`} className="block">
                        <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-plum-700">
                          {order.orderNumber}
                        </p>
                        <p className="mt-1 text-xs text-muted">{formatDateTime(order.createdAt)}</p>
                      </Link>
                    </td>
                    <td className="px-5 py-4">
                      <Link href={`/admin/orders/${order.id}`} className="block">
                        <p className="font-extrabold text-plum-950">{order.contactName}</p>
                        <p className="mt-0.5 text-xs text-muted">{order.contactPhone}</p>
                      </Link>
                    </td>
                    <td className="px-5 py-4">
                      <OrderStatusBadge status={order.status as OrderStatusValue} />
                      {order.status === "AWAITING_PAYMENT" && order.paymentSubmittedAt ? (
                        <p className="mt-1.5 text-[10px] font-bold text-rose-800">Reference submitted</p>
                      ) : null}
                    </td>
                    <td className="px-5 py-4 text-right text-xs font-bold text-muted">
                      {order.items.reduce((sum, item) => sum + item.quantity, 0)}
                    </td>
                    <td className="px-5 py-4 text-right font-extrabold text-plum-950">
                      {formatUgx(order.total)}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        aria-label={`Open order ${order.orderNumber}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-lilac-100 text-plum-800 transition group-hover:bg-plum-800 group-hover:text-white"
                      >
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="mt-5 space-y-3 md:hidden">
            {orders.map((order) => (
              <li key={order.id}>
                <Link
                  href={`/admin/orders/${order.id}`}
                  className="block rounded-[26px] border border-line bg-white p-4 shadow-card transition active:scale-[0.99]"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-plum-700">
                      {order.orderNumber}
                    </p>
                    <OrderStatusBadge status={order.status as OrderStatusValue} />
                  </div>
                  <p className="mt-3 text-base font-extrabold text-plum-950">{order.contactName}</p>
                  <p className="mt-0.5 text-xs text-muted">
                    {formatDateTime(order.createdAt)} ·{" "}
                    {order.items.reduce((sum, item) => sum + item.quantity, 0)}{" "}
                    {order.items.reduce((sum, item) => sum + item.quantity, 0) === 1
                      ? "item"
                      : "items"}
                  </p>
                  <div className="mt-3.5 flex items-center justify-between border-t border-line pt-3.5">
                    <span className="text-sm font-extrabold text-plum-950">{formatUgx(order.total)}</span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-plum-700">
                      Open order
                      <ChevronRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
