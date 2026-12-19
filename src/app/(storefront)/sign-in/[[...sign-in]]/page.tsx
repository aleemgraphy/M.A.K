import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SignIn } from "@clerk/nextjs";
import { ArrowRight, Leaf, ShieldCheck, ShoppingBag } from "lucide-react";
import { demoSignIn } from "@/app/actions/auth";
import { getViewer, safeNextPath } from "@/lib/auth";
import { isClerkConfigured, isDemoMode } from "@/lib/config";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const query = await searchParams;
  const viewer = await getViewer();
  if (viewer) redirect(viewer.isAdmin ? "/admin" : "/account");

  const next = safeNextPath(query.next, "/account");
  const shopperNext = next === "/admin" ? "/account" : next;

  if (isDemoMode()) {
    return (
      <section className="container-mak py-12 sm:py-16">
        <div className="mx-auto grid max-w-[980px] items-center gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
          <div>
            <p className="eyebrow">Come on in</p>
            <h1 className="mt-3 font-display text-4xl font-medium leading-[0.98] tracking-[-0.04em] text-plum-950 sm:text-5xl">
              A little more <span className="italic text-orchid-600">you</span>, saved for later.
            </h1>
            <p className="mt-4 text-[15px] leading-7 text-muted">
              You don’t need an account to shop. Sign in when you want to keep your order
              history in one calm place.
            </p>
            <div className="mt-6 flex items-start gap-3 rounded-[22px] bg-lilac-50 px-4 py-3.5 text-xs leading-6 text-plum-900/80">
              <ShoppingBag className="mt-0.5 h-4 w-4 shrink-0 text-plum-600" />
              Guest checkout is always available. Your bag is saved on this device.
            </div>
            <Link
              href="/shop"
              className="mt-6 inline-flex items-center gap-2 text-sm font-extrabold text-plum-700 transition hover:text-orchid-600"
            >
              Continue browsing as a guest
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="panel p-5 sm:p-7">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="eyebrow">Local review mode</p>
                <h2 className="mt-1.5 text-lg font-extrabold text-plum-950">
                  Choose how to explore
                </h2>
              </div>
              <span className="rounded-full bg-amber-50 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.1em] text-amber-900">
                Dummy accounts
              </span>
            </div>
            <p className="mt-3 text-xs leading-6 text-muted">
              Clerk is not connected in this local review build. These two demo sessions
              let you test the shopper account and the owner dashboard; no real sign-in is
              created.
            </p>

            {query.error === "role" ? (
              <p role="alert" className="mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-900">
                Choose one of the demo sessions below.
              </p>
            ) : null}

            <div className="mt-5 space-y-3">
              <form action={demoSignIn} className="rounded-[22px] border border-line bg-lilac-25 p-4">
                <input type="hidden" name="role" value="shopper" />
                <input type="hidden" name="next" value={shopperNext} />
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-lilac-100 text-plum-700">
                    <Leaf className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-extrabold text-plum-950">Demo shopper</p>
                    <p className="mt-1 text-xs leading-5 text-muted">
                      Place an order as <span className="font-semibold">shopper@makbeauty.example</span> and see it in your account.
                    </p>
                  </div>
                </div>
                <button type="submit" className="btn-secondary btn-small mt-4 w-full">
                  Continue as shopper
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </form>

              <form action={demoSignIn} className="rounded-[22px] border border-plum-800/15 bg-plum-950 p-4 text-white">
                <input type="hidden" name="role" value="owner" />
                <input type="hidden" name="next" value="/admin" />
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-orchid-400">
                    <ShieldCheck className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-extrabold">M.A.K owner</p>
                    <p className="mt-1 text-xs leading-5 text-lilac-200/70">
                      Open the dashboard: products, orders, customers and store settings.
                    </p>
                  </div>
                </div>
                <button type="submit" className="btn-light btn-small mt-4 w-full">
                  Continue as owner
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </form>
            </div>

            <p className="mt-5 flex items-start gap-2 text-[11px] leading-5 text-muted">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              Real sign-in uses Clerk once its keys are configured. Demo accounts are
              local-only and must never be enabled in production.
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (!isClerkConfigured()) {
    return (
      <section className="container-mak py-16">
        <div className="panel mx-auto max-w-xl p-7 text-center">
          <p className="eyebrow">Sign in</p>
          <h1 className="mt-2 font-display text-3xl font-medium text-plum-950">
            Sign-in is not configured yet.
          </h1>
          <p className="mt-3 text-sm leading-7 text-muted">
            Add the Clerk publishable and secret keys for the chosen M.A.K application,
            and disable <code className="rounded bg-lilac-100 px-1.5 py-0.5 text-xs">MAK_DEMO_MODE</code>.
            Guest checkout remains available.
          </p>
          <Link href="/shop" className="btn-primary mt-6">
            Continue browsing
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="container-mak flex justify-center py-12 sm:py-16">
      <div className="w-full max-w-md">
        <div className="mb-7 text-center">
          <p className="eyebrow">Welcome back</p>
          <h1 className="mt-2 font-display text-4xl font-medium tracking-[-0.035em] text-plum-950">
            Sign in to M.A.K
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted">
            Use Google, your email address, or the phone number you signed up with.
          </p>
        </div>
        <div className="flex justify-center">
          <SignIn fallbackRedirectUrl={next} />
        </div>
      </div>
    </section>
  );
}
