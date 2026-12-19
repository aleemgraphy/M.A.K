import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Banknote,
  ClipboardCheck,
  PackageCheck,
  PackageOpen,
  ShoppingBag,
  TrendingUp,
  Truck,
  Users,
} from "lucide-react";
import { requireAdminPage } from "@/lib/auth";
import { eastAfricaGreeting, longDateEAT, startOfWindowEAT } from "@/lib/dates";
import { formatDateTime, formatUgx } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import type { OrderStatusValue } from "@/lib/order-status";

export const dynamic = "force-dynamic";

const FULFILLED_STATUSES: OrderStatusValue[] = [
  "PAID",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
];

const OPEN_STATUSES: OrderStatusValue[] = [
  "PENDING_CONFIRMATION",
  "AWAITING_PAYMENT",
  "PAID",
  "PROCESSING",
];

export default async function AdminOverviewPage() {
  const viewer = await requireAdminPage();
  const now = new Date();
  const todayStart = startOfWindowEAT(1, now);
  const weekStart = startOfWindowEAT(7, now);
  const monthStart = startOfWindowEAT(30, now);

  const [
    pendingCount,
    awaitingCount,
    paymentsSubmittedCount,
    paidCount,
    processingCount,
    openOrders,
    todaySales,
    weekSales,
    monthSales,
    topProducts,
    allActiveVariants,
    customerCount,
  ] = await Promise.all([
    prisma.order.count({ where: { status: "PENDING_CONFIRMATION" } }),
    prisma.order.count({ where: { status: "AWAITING_PAYMENT" } }),
    prisma.order.count({
      where: { status: "AWAITING_PAYMENT", paymentSubmittedAt: { not: null } },
    }),
    prisma.order.count({ where: { status: "PAID" } }),
    prisma.order.count({ where: { status: "PROCESSING" } }),
    prisma.order.findMany({
      where: { status: { in: OPEN_STATUSES } },
      orderBy: { createdAt: "desc" },
      take: 80,
      select: {
        id: true,
        orderNumber: true,
        status: true,
        contactName: true,
        total: true,
        createdAt: true,
        paymentSubmittedAt: true,
        items: { select: { quantity: true } },
      },
    }),
    prisma.order.aggregate({
      _sum: { total: true },
      _count: { _all: true },
      where: { status: { in: FULFILLED_STATUSES }, paidAt: { gte: todayStart } },
    }),
    prisma.order.aggregate({
      _sum: { total: true },
      _count: { _all: true },
      where: { status: { in: FULFILLED_STATUSES }, paidAt: { gte: weekStart } },
    }),
    prisma.order.aggregate({
      _sum: { total: true },
      _count: { _all: true },
      where: { status: { in: FULFILLED_STATUSES }, paidAt: { gte: monthStart } },
    }),
    prisma.orderItem.groupBy({
      by: ["productName"],
      where: {
        order: { status: { in: FULFILLED_STATUSES }, paidAt: { gte: monthStart } },
      },
      _sum: { quantity: true, lineTotal: true },
      orderBy: { _sum: { lineTotal: "desc" } },
      take: 5,
    }),
    prisma.productVariant.findMany({
      where: { isActive: true, product: { status: "PUBLISHED" } },
      select: {
        id: true,
        name: true,
        stock: true,
        lowStockThreshold: true,
        productId: true,
        product: { select: { name: true, slug: true } },
      },
    }),
    prisma.customerProfile.count(),
  ]);

  const pendingOrders = openOrders
    .filter((order) => order.status === "PENDING_CONFIRMATION")
    .slice(0, 3);
  const paymentOrders = openOrders
    .filter(
      (order) =>
        order.status === "AWAITING_PAYMENT" && Boolean(order.paymentSubmittedAt),
    )
    .sort(
      (a, b) =>
        new Date(b.paymentSubmittedAt ?? 0).getTime() -
        new Date(a.paymentSubmittedAt ?? 0).getTime(),
    )
    .slice(0, 3);
  const packingOrders = openOrders
    .filter((order) => order.status === "PAID")
    .slice(0, 3);
  const shippingOrders = openOrders
    .filter((order) => order.status === "PROCESSING")
    .slice(0, 3);

  const lowStock = allActiveVariants
    .filter((variant) => variant.stock <= variant.lowStockThreshold)
    .sort(
      (a, b) =>
        a.stock - a.lowStockThreshold - (b.stock - b.lowStockThreshold),
    );
  const lowStockCount = lowStock.length;

  const queueSections = [
    {
      key: "pending",
      title: "New orders to confirm",
      description: "Check stock and delivery, then request payment.",
      count: pendingCount,
      items: pendingOrders,
      icon: ClipboardCheck,
      accent: "bg-amber-50 text-amber-800",
      time: (order: (typeof pendingOrders)[number]) => `Placed ${formatDateTime(order.createdAt)}`,
    },
    {
      key: "verify",
      title: "Payments to verify",
      description: "Match the reference against your MoMo or Airtel Money statement.",
      count: paymentsSubmittedCount,
      items: paymentOrders,
      icon: Banknote,
      accent: "bg-rose-50 text-rose-800",
      time: (order: (typeof paymentOrders)[number]) =>
        `Submitted ${order.paymentSubmittedAt ? formatDateTime(order.paymentSubmittedAt) : ""}`,
    },
    {
      key: "pack",
      title: "Paid — ready to pack",
      description: "Stock has been set aside for these orders.",
      count: paidCount,
      items: packingOrders,
      icon: PackageCheck,
      accent: "bg-violet-50 text-violet-800",
      time: (order: (typeof packingOrders)[number]) => `Paid order · ${formatDateTime(order.createdAt)}`,
    },
    {
      key: "ship",
      title: "Packed — ready to ship",
      description: "Send these on their way and mark them shipped.",
      count: processingCount,
      items: shippingOrders,
      icon: Truck,
      accent: "bg-sky-50 text-sky-800",
      time: (order: (typeof shippingOrders)[number]) => `Placed ${formatDateTime(order.createdAt)}`,
    },
  ];

  const visibleQueues = queueSections.filter(
    (section) => section.count > 0 || section.items.length > 0,
  );
  const hasQueues = visibleQueues.length > 0;

  const salesTiles = [
    { label: "Today", sum: todaySales._sum.total ?? 0, count: todaySales._count._all },
    { label: "Last 7 days", sum: weekSales._sum.total ?? 0, count: weekSales._count._all },
    { label: "Last 30 days", sum: monthSales._sum.total ?? 0, count: monthSales._count._all },
  ];
  const hasSales = salesTiles.some((tile) => tile.count > 0);
  const hasTopProducts = topProducts.length > 0;
  const hasCatalogue = lowStockCount > 0;
  const greetingName =
    viewer.provider === "demo"
      ? "owner"
      : viewer.name.split(/\s+/)[0] || "owner";

  return (
    <div>
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Owner cockpit</p>
          <h1 className="mt-2.5 font-display text-[2.6rem] font-medium leading-[0.98] tracking-[-0.04em] text-plum-950 sm:text-5xl">
            {eastAfricaGreeting(now)}, {greetingName}.
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted">
            {longDateEAT(now)} · Here’s what needs your eye today.
          </p>
        </div>
        <Link href="/admin/products/new" className="btn-primary w-fit">
          Add a product
          <ArrowRight className="h-4 w-4" />
        </Link>
      </header>

      <section aria-label="Orders needing attention" className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "To confirm",
            value: pendingCount,
            note: "New order requests",
            icon: ClipboardCheck,
            href: "/admin/orders?status=PENDING_CONFIRMATION",
            tone: "bg-amber-50 text-amber-800",
          },
          {
            label: "Payments to verify",
            value: paymentsSubmittedCount,
            note:
              awaitingCount - paymentsSubmittedCount > 0
                ? `${awaitingCount - paymentsSubmittedCount} still awaiting payment`
                : "References submitted",
            icon: Banknote,
            href: "/admin/orders?status=AWAITING_PAYMENT",
            tone: "bg-rose-50 text-rose-800",
          },
          {
            label: "Paid — ready to pack",
            value: paidCount,
            note: "Next step: processing",
            icon: PackageCheck,
            href: "/admin/orders?status=PAID",
            tone: "bg-violet-50 text-violet-800",
          },
          {
            label: "Packed — ready to ship",
            value: processingCount,
            note: "Next step: shipped",
            icon: Truck,
            href: "/admin/orders?status=PROCESSING",
            tone: "bg-sky-50 text-sky-800",
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="group rounded-[26px] border border-line bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:border-orchid-500/50"
            >
              <div className="flex items-start justify-between gap-3">
                <span className={`flex h-11 w-11 items-center justify-center rounded-full ${card.tone}`}>
                  <Icon className="h-[19px] w-[19px]" strokeWidth={1.8} />
                </span>
                <ArrowUpRight className="h-4 w-4 text-muted/35 transition group-hover:text-plum-700" />
              </div>
              <p className="mt-5 font-display text-4xl font-medium leading-none tracking-[-0.04em] text-plum-950">
                {card.value}
              </p>
              <p className="mt-2 text-[13px] font-extrabold text-plum-950">{card.label}</p>
              <p className="mt-1 text-[11px] leading-5 text-muted">{card.note}</p>
            </Link>
          );
        })}
      </section>

      <div className="mt-6 grid items-start gap-5 xl:grid-cols-[1.24fr_0.76fr]">
        <section className="panel overflow-hidden">
          <div className="flex flex-col gap-4 border-b border-line p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <p className="eyebrow">Action queue</p>
              <h2 className="mt-2 font-display text-3xl font-medium tracking-[-0.03em] text-plum-950">
                What needs you now.
              </h2>
            </div>
            <Link
              href="/admin/orders"
              className="inline-flex w-fit items-center gap-2 text-xs font-extrabold text-plum-700 transition hover:text-orchid-600"
            >
              All orders
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {!hasQueues ? (
            <div className="flex flex-col items-center px-6 py-14 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-lilac-100 text-plum-700">
                <ShoppingBag className="h-6 w-6" strokeWidth={1.6} />
              </span>
              <h3 className="mt-4 font-display text-2xl font-medium text-plum-950">
                Everything is handled.
              </h3>
              <p className="mt-2 max-w-sm text-sm leading-6 text-muted">
                New orders will land here for you to confirm. Your storefront is ready
                whenever you are.
              </p>
              <Link href="/" className="btn-secondary btn-small mt-5">
                View storefront
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-line">
              {visibleQueues.map((section) => {
                const Icon = section.icon;
                return (
                  <div key={section.key} className="p-5 sm:p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${section.accent}`}>
                          <Icon className="h-[18px] w-[18px]" strokeWidth={1.9} />
                        </span>
                        <div>
                          <h3 className="text-sm font-extrabold text-plum-950">
                            {section.title}
                          </h3>
                          <p className="mt-0.5 text-xs leading-5 text-muted">
                            {section.description}
                          </p>
                        </div>
                      </div>
                      <span className="badge border-line bg-lilac-50 text-plum-800">
                        {section.count}
                      </span>
                    </div>

                    {section.items.length === 0 ? (
                      <p className="mt-4 rounded-2xl bg-lilac-25 px-4 py-3 text-xs text-muted">
                        Nothing waiting here.
                      </p>
                    ) : (
                      <ul className="mt-4 space-y-2">
                        {section.items.map((order) => (
                          <li key={order.id}>
                            <Link
                              href={`/admin/orders/${order.id}`}
                              className="group flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line/70 bg-white px-3.5 py-3 transition hover:border-orchid-500/50 hover:bg-lilac-25"
                            >
                              <div className="min-w-0">
                                <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-plum-600">
                                  {order.orderNumber} ·{" "}
                                  {order.items.reduce((sum, item) => sum + item.quantity, 0)}{" "}
                                  {order.items.reduce((sum, item) => sum + item.quantity, 0) === 1
                                    ? "item"
                                    : "items"}
                                </p>
                                <p className="mt-1 truncate text-sm font-extrabold text-plum-950">
                                  {order.contactName}
                                </p>
                                <p className="mt-0.5 text-[11px] text-muted">
                                  {section.time(order)}
                                </p>
                              </div>
                              <div className="flex shrink-0 items-center gap-3">
                                <span className="text-sm font-extrabold text-plum-950">
                                  {formatUgx(order.total)}
                                </span>
                                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-lilac-100 text-plum-800 transition group-hover:bg-plum-800 group-hover:text-white">
                                  <ArrowRight className="h-3.5 w-3.5" />
                                </span>
                              </div>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                    {section.count > section.items.length && section.items.length > 0 ? (
                      <Link
                        href={`/admin/orders?status=${section.key === "pending" ? "PENDING_CONFIRMATION" : section.key === "verify" ? "AWAITING_PAYMENT" : section.key === "pack" ? "PAID" : "PROCESSING"}`}
                        className="mt-3 inline-flex items-center gap-1.5 text-xs font-extrabold text-plum-700 transition hover:text-orchid-600"
                      >
                        View all {section.count} in this queue
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    ) : null}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <div className="space-y-5">
          <section className="panel p-5 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="eyebrow">Sales snapshot</p>
                <h2 className="mt-2 font-display text-3xl font-medium tracking-[-0.03em] text-plum-950">
                  Paid orders.
                </h2>
              </div>
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-50 text-emerald-800">
                <TrendingUp className="h-[19px] w-[19px]" strokeWidth={1.8} />
              </span>
            </div>
            <div className="mt-5 grid grid-cols-3 gap-2.5">
              {salesTiles.map((tile) => (
                <div key={tile.label} className="rounded-[20px] bg-lilac-50 p-3.5">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-plum-700/75">
                    {tile.label}
                  </p>
                  <p className="mt-2 text-[15px] font-extrabold leading-tight tracking-[-0.02em] text-plum-950 sm:text-base">
                    {formatUgx(tile.sum)}
                  </p>
                  <p className="mt-1 text-[11px] text-muted">
                    {tile.count} {tile.count === 1 ? "order" : "orders"}
                  </p>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[11px] leading-5 text-muted">
              Counted when an order is marked Paid. Cancelled and refunded orders are
              excluded.
            </p>
            {!hasSales ? (
              <p className="mt-4 rounded-2xl border border-dashed border-lilac-300 px-4 py-3 text-xs leading-5 text-muted">
                No paid orders yet. Once you verify a payment and mark it Paid, it will
                show up here.
              </p>
            ) : null}
          </section>

          <section className="panel p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="eyebrow">Top products</p>
                <h2 className="mt-2 font-display text-2xl font-medium tracking-[-0.025em] text-plum-950">
                  Last 30 days.
                </h2>
              </div>
              <BadgeCheck className="h-5 w-5 text-plum-500" />
            </div>
            {hasTopProducts ? (
              <ol className="mt-4 space-y-3">
                {topProducts.map((item, index) => (
                  <li key={item.productName} className="flex items-start gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-lilac-100 text-[11px] font-extrabold text-plum-800">
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-extrabold text-plum-950">
                        {item.productName}
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted">
                        {item._sum.quantity ?? 0} sold
                      </p>
                    </div>
                    <span className="shrink-0 text-xs font-extrabold text-plum-900">
                      {formatUgx(item._sum.lineTotal ?? 0)}
                    </span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-4 rounded-2xl bg-lilac-25 px-4 py-3 text-xs leading-5 text-muted">
                Your bestsellers will appear here after your first paid orders.
              </p>
            )}
          </section>
        </div>
      </div>

      <div className="mt-6 grid items-start gap-5 lg:grid-cols-[1.24fr_0.76fr]">
        <section className="panel p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="eyebrow">Inventory watch</p>
              <h2 className="mt-2 font-display text-3xl font-medium tracking-[-0.03em] text-plum-950">
                Low stock.
              </h2>
            </div>
            <Link href="/admin/products" className="btn-secondary btn-small w-fit">
              Manage products
            </Link>
          </div>
          {hasCatalogue ? (
            <ul className="mt-5 divide-y divide-line">
              {lowStock.slice(0, 5).map((variant) => (
                <li key={variant.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <Link
                      href={`/admin/products/${variant.productId}/edit`}
                      className="text-sm font-extrabold text-plum-950 transition hover:text-plum-700"
                    >
                      {variant.product.name}
                    </Link>
                    <p className="mt-0.5 text-xs text-muted">{variant.name}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span
                      className={`badge border ${
                        variant.stock === 0
                          ? "border-rose-200 bg-rose-50 text-rose-800"
                          : "border-amber-200 bg-amber-50 text-amber-900"
                      }`}
                    >
                      {variant.stock === 0 ? "Sold out" : `${variant.stock} left`}
                    </span>
                    <span className="text-[11px] text-muted">
                      alert at {variant.lowStockThreshold}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-5 flex items-center gap-3 rounded-2xl bg-emerald-50/70 px-4 py-4 text-sm text-emerald-900">
              <BadgeCheck className="h-5 w-5 shrink-0" />
              Stock levels look healthy. No published variants are at their low-stock
              threshold.
            </div>
          )}
          {lowStockCount > 5 ? (
            <p className="mt-3 text-xs text-muted">
              +{lowStockCount - 5} more low-stock variants. Open Products to see them all.
            </p>
          ) : null}
        </section>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          <div className="rounded-[26px] border border-line bg-white p-5 shadow-card">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-lilac-100 text-plum-700">
              <PackageOpen className="h-[18px] w-[18px]" />
            </span>
            <p className="mt-4 font-display text-3xl font-medium leading-none tracking-[-0.035em] text-plum-950">
              {lowStockCount}
            </p>
            <p className="mt-2 text-xs font-extrabold text-plum-950">Low-stock variants</p>
            <p className="mt-1 text-[11px] leading-5 text-muted">Published products only.</p>
          </div>
          <div className="rounded-[26px] border border-line bg-white p-5 shadow-card">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blush-100 text-plum-700">
              <Users className="h-[18px] w-[18px]" />
            </span>
            <p className="mt-4 font-display text-3xl font-medium leading-none tracking-[-0.035em] text-plum-950">
              {customerCount}
            </p>
            <p className="mt-2 text-xs font-extrabold text-plum-950">Customers in your book</p>
            <p className="mt-1 text-[11px] leading-5 text-muted">Guest and signed-in profiles.</p>
          </div>
        </section>
      </div>
    </div>
  );
}
