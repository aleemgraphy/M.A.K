import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { AdminNav } from "@/components/admin/admin-nav";
import { Logo } from "@/components/logo";
import { requireAdminPage } from "@/lib/auth";
import { isDemoMode } from "@/lib/config";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { default: "Owner dashboard", template: "%s | M.A.K Owner" },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const viewer = await requireAdminPage();
  const demo = isDemoMode();

  return (
    <div className="min-h-dvh bg-[#f7f3fa]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[268px] flex-col overflow-y-auto bg-plum-950 px-5 py-6 text-lilac-100 lg:flex">
        <Logo tone="light" />

        <div className="mt-7 rounded-[22px] border border-white/10 bg-white/[0.05] p-4">
          <p className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-orchid-400">
            <ShieldCheck className="h-3.5 w-3.5" />
            Owner workspace
          </p>
          <p className="mt-3 truncate text-sm font-extrabold text-white">{viewer.name}</p>
          <p className="mt-0.5 truncate text-[11px] text-lilac-200/55">{viewer.email}</p>
          {demo ? (
            <p className="mt-2.5 inline-flex rounded-full bg-amber-300/15 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.12em] text-amber-200">
              Local review
            </p>
          ) : null}
        </div>

        <AdminNav variant="desktop" />

        <div className="mt-auto space-y-1 pt-8">
          <Link
            href="/"
            className="flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-bold text-lilac-200/70 transition hover:bg-white/[0.07] hover:text-white"
          >
            View storefront
            <ArrowUpRight className="h-4 w-4" />
          </Link>
          <Link
            href="/account"
            className="flex items-center rounded-2xl px-4 py-3 text-sm font-bold text-lilac-200/70 transition hover:bg-white/[0.07] hover:text-white"
          >
            Account &amp; sign out
          </Link>
          <p className="px-4 pt-3 text-[10px] leading-5 text-lilac-200/35">
            M.A.K Beauty Care · Owner dashboard
          </p>
        </div>
      </aside>

      <div className="lg:pl-[268px]">
        <div className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur-xl lg:hidden">
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <Logo className="scale-[0.88] origin-left" />
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3.5 py-2 text-[11px] font-extrabold text-plum-800"
            >
              Storefront
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="no-scrollbar overflow-x-auto px-3 pb-2.5">
            <AdminNav variant="mobile" />
          </div>
        </div>

        {demo ? (
          <div className="border-b border-amber-200/70 bg-amber-50 px-4 py-2.5 text-center text-[11px] font-bold leading-5 text-amber-950">
            Review mode — local demo owner session. Not protected by Clerk and never for
            production.
          </div>
        ) : null}

        <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-7 lg:px-10 lg:py-9">
          {children}
        </div>
      </div>
    </div>
  );
}
