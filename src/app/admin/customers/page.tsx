import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Search, UserPlus, Users, X } from "lucide-react";
import { formatDateTime, formatUgx, getInitials, pluralise } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Customers",
};

export const dynamic = "force-dynamic";

const PAID_STATUSES = ["PAID", "PROCESSING", "SHIPPED", "DELIVERED"] as const;

export default async function AdminCustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const query = await searchParams;
  const search = query.q?.trim() ?? "";

  const customers = await prisma.customerProfile.findMany({
    where: search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { email: { contains: search, mode: "insensitive" } },
            { phone: { contains: search, mode: "insensitive" } },
          ],
        }
      : undefined,
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      orders: {
        select: { id: true, status: true, total: true, createdAt: true },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  const totalCustomers = await prisma.customerProfile.count();

  return (
    <div>
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Customer book</p>
          <h1 className="mt-2.5 font-display text-[2.6rem] font-medium leading-[0.98] tracking-[-0.04em] text-plum-950 sm:text-5xl">
            Customers
          </h1>
          <p className="mt-3 max-w-[620px] text-sm leading-6 text-muted">
            Every guest and signed-in shopper with an order or a mailing-list opt-in.
            Open a profile to see their details and order history.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold text-muted">
          <Users className="h-4 w-4 text-plum-600" />
          {totalCustomers} {pluralise(totalCustomers, "profile")}
        </div>
      </header>

      <div className="mt-7 rounded-[26px] border border-line bg-white p-4 shadow-card sm:p-5">
        <form method="get" action="/admin/customers" className="flex flex-col gap-2 sm:flex-row">
          <label htmlFor="customer-search" className="sr-only">
            Search customers
          </label>
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted/55" />
            <input
              id="customer-search"
              name="q"
              defaultValue={search}
              placeholder="Search by name, email or phone"
              className="field-input pl-10"
            />
          </div>
          <button type="submit" className="btn-primary btn-small shrink-0">
            Search
          </button>
          {search ? (
            <Link href="/admin/customers" className="btn-ghost btn-small shrink-0">
              <X className="h-3.5 w-3.5" />
              Clear
            </Link>
          ) : null}
        </form>
      </div>

      {customers.length === 0 ? (
        <div className="panel mt-5 flex flex-col items-center px-6 py-16 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-lilac-100 text-plum-700">
            <UserPlus className="h-6 w-6" strokeWidth={1.6} />
          </span>
          <h2 className="mt-4 font-display text-3xl font-medium text-plum-950">
            {search ? "No customers match that search." : "Your customer book is empty for now."}
          </h2>
          <p className="mt-2 max-w-md text-sm leading-6 text-muted">
            {search
              ? "Try a different name, email or phone number, or clear the search."
              : "Customer profiles are created automatically when an order is placed or someone opts in to the mailing list."}
          </p>
          {search ? (
            <Link href="/admin/customers" className="btn-secondary btn-small mt-5">
              Clear search
            </Link>
          ) : null}
        </div>
      ) : (
        <ul className="mt-5 grid gap-3 xl:grid-cols-2">
          {customers.map((customer) => {
            const paidOrders = customer.orders.filter((order) =>
              (PAID_STATUSES as readonly string[]).includes(order.status),
            );
            const totalSpent = paidOrders.reduce((sum, order) => sum + order.total, 0);
            const lastOrder = customer.orders[0];
            const displayName = customer.name?.trim() || "Guest customer";

            return (
              <li key={customer.id}>
                <Link
                  href={`/admin/customers/${customer.id}`}
                  className="group flex items-start gap-4 rounded-[26px] border border-line bg-white p-4 shadow-card transition hover:-translate-y-0.5 hover:border-orchid-500/50 sm:p-5"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-lilac-100 font-display text-lg font-semibold text-plum-800">
                    {getInitials(displayName) || "?"}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-extrabold text-plum-950">
                          {displayName}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-muted">{customer.email}</p>
                        {customer.phone ? (
                          <p className="mt-0.5 text-xs text-muted">{customer.phone}</p>
                        ) : null}
                      </div>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-lilac-100 text-plum-800 transition group-hover:bg-plum-800 group-hover:text-white">
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 border-t border-line pt-3 text-[11px] font-semibold text-muted">
                      <span>
                        {customer.orders.length} {pluralise(customer.orders.length, "order")}
                      </span>
                      <span>
                        {totalSpent > 0 ? `${formatUgx(totalSpent)} paid` : "No paid orders yet"}
                      </span>
                      <span>
                        {lastOrder
                          ? `Last order ${formatDateTime(lastOrder.createdAt)}`
                          : `Joined ${formatDateTime(customer.createdAt)}`}
                      </span>
                      {customer.marketingOptIn ? (
                        <span className="text-plum-700">Email opted in</span>
                      ) : null}
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
