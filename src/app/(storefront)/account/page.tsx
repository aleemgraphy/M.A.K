import type { Metadata } from "next";
import Link from "next/link";
import { SignOutButton } from "@clerk/nextjs";
import {
  ArrowRight,
  LayoutDashboard,
  LogOut,
  PackageOpen,
  ShieldAlert,
  UserRound,
} from "lucide-react";
import { demoSignOut } from "@/app/actions/auth";
import { OrderStatusBadge } from "@/components/status-badge";
import { requireViewer } from "@/lib/auth";
import { isDemoMode } from "@/lib/config";
import { formatDateTime, formatUgx } from "@/lib/format";
import { getOrdersForAccount } from "@/lib/orders";

export const metadata: Metadata = {
  title: "Your account",
  robots: { index: false, follow: false },
};

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ access?: string }>;
}) {
  const viewer = await requireViewer("/account");
  const query = await searchParams;
  const orders = await getOrdersForAccount(viewer.email);
  const demo = isDemoMode();

  return (
    <section className="container-mak py-9 sm:py-12">
      <nav aria-label="Breadcrumb" className="text-xs font-bold text-muted">
        <Link href="/" className="transition hover:text-plum-800">
          Home
        </Link>
        <span className="mx-2.5 text-muted/40">/</span>
        <span className="text-plum-900">Your account</span>
      </nav>

      {query.access === "denied" ? (
        <div
          role="alert"
          className="mt-6 flex items-start gap-3 rounded-[22px] border border-amber-200 bg-amber-50 px-4 py-3.5 text-sm leading-6 text-amber-900"
        >
          <ShieldAlert className="mt-1 h-4 w-4 shrink-0" />
          That account is signed in, but it is not the M.A.K owner account. The dashboard
          is limited to the allowlisted owner.
        </div>
      ) : null}

      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[0.78fr_1.22fr] lg:gap-12">
        <div className="lg:sticky lg:top-[100px]">
          <p className="eyebrow">Your space</p>
          <h1 className="mt-3 font-display text-4xl font-medium leading-none tracking-[-0.04em] text-plum-950 sm:text-5xl">
            Hello, {viewer.name.split(/\s+/)[0] || "you"}.
          </h1>
          <p className="mt-4 text-sm leading-7 text-muted">
            A quiet home for your order history and account details. Your bag stays on
            this device, whether you are signed in or not.
          </p>

          <div className="panel mt-6 p-5">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-lilac-100 text-plum-700">
                <UserRound className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-extrabold text-plum-950">{viewer.name}</p>
                <p className="truncate text-xs text-muted">{viewer.email}</p>
              </div>
            </div>
            <div className="mt-4 flex flex-col gap-2 border-t border-line pt-4">
              {viewer.isAdmin ? (
                <Link href="/admin" className="btn-primary justify-between py-3 text-xs">
                  <span className="inline-flex items-center gap-2">
                    <LayoutDashboard className="h-4 w-4" />
                    Open owner dashboard
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              ) : null}
              {demo ? (
                <form action={demoSignOut}>
                  <button type="submit" className="btn-secondary w-full py-3 text-xs">
                    <LogOut className="h-4 w-4" />
                    Sign out of demo
                  </button>
                </form>
              ) : (
                <SignOutButton>
                  <button type="button" className="btn-secondary w-full py-3 text-xs">
                    <LogOut className="h-4 w-4" />
                    Sign out
                  </button>
                </SignOutButton>
              )}
            </div>
            {demo ? (
              <p className="mt-3 text-[11px] leading-5 text-muted">
                Demo shopper session for the local review build. Add Clerk keys and unset
                MAK_DEMO_MODE for real accounts.
              </p>
            ) : null}
          </div>
        </div>

        <div>
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Your order history</p>
              <h2 className="mt-2 font-display text-3xl font-medium tracking-[-0.03em] text-plum-950">
                Your rituals, in one place.
              </h2>
            </div>
          </div>

          {orders.length === 0 ? (
            <div className="panel mt-5 flex flex-col items-center px-6 py-14 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-lilac-100 text-plum-700">
                <PackageOpen className="h-6 w-6" strokeWidth={1.6} />
              </span>
              <h2 className="mt-4 font-display text-2xl font-medium text-plum-950">
                Nothing here yet.
              </h2>
              <p className="mt-2 max-w-sm text-sm leading-7 text-muted">
                Orders placed with the verified email on this account will appear here.
                Guest checkout is always available too.
              </p>
              <Link href="/shop" className="btn-primary mt-6">
                Explore the collection
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <ul className="mt-5 space-y-3">
              {orders.map((order) => (
                <li key={order.id}>
                  <Link
                    href={`/order/${order.statusToken}`}
                    className="group block rounded-[26px] border border-line bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:border-orchid-500/50"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-plum-600">
                          {order.orderNumber}
                        </p>
                        <p className="mt-1 text-xs font-semibold text-muted">
                          {formatDateTime(order.createdAt)}
                        </p>
                      </div>
                      <OrderStatusBadge status={order.status} />
                    </div>
                    <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-t border-line pt-4">
                      <div>
                        <p className="text-sm font-extrabold text-plum-950">
                          {order.items
                            .slice(0, 2)
                            .map((item) => item.productName)
                            .join(" · ")}
                          {order.items.length > 2 ? ` +${order.items.length - 2} more` : ""}
                        </p>
                        <p className="mt-1 text-xs text-muted">
                          {order.items.reduce((sum, item) => sum + item.quantity, 0)} items · Delivering to {order.deliveryZoneName}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-extrabold text-plum-950">
                          {formatUgx(order.total)}
                        </span>
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-lilac-100 text-plum-800 transition group-hover:bg-plum-800 group-hover:text-white">
                          <ArrowRight className="h-4 w-4" />
                        </span>
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
