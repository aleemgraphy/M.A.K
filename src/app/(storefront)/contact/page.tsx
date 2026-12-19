import type { Metadata } from "next";
import Link from "next/link";
import { Clock3, Mail, MapPin, MessageCircle, PackageSearch, Phone } from "lucide-react";
import { getStoreSettings } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Questions about a M.A.K order, a product or delivery? Talk to the M.A.K Beauty Care team in Uganda.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const settings = await getStoreSettings();
  const phoneHref = `tel:${settings.supportPhone.replace(/[^\d+]/g, "")}`;
  const emailHref = `mailto:${settings.supportEmail}?subject=${encodeURIComponent("Hello M.A.K — I have a question")}`;

  return (
    <div>
      <section className="border-b border-line/60 bg-[radial-gradient(circle_at_90%_10%,rgba(218,200,237,0.85),transparent_36%),linear-gradient(180deg,#f7f1fc_0%,#fbf8f4_100%)]">
        <div className="container-mak py-11 sm:py-14">
          <nav aria-label="Breadcrumb" className="text-xs font-bold text-muted">
            <Link href="/" className="transition hover:text-plum-800">
              Home
            </Link>
            <span className="mx-2.5 text-muted/40">/</span>
            <span className="text-plum-900">Contact</span>
          </nav>
          <p className="eyebrow mt-8">We would love to hear from you</p>
          <h1 className="mt-3 max-w-[700px] font-display text-[2.9rem] font-medium leading-[0.96] tracking-[-0.045em] text-plum-950 sm:text-6xl">
            Say hello to <span className="italic text-orchid-600">M.A.K</span>.
          </h1>
          <p className="mt-5 max-w-[560px] text-[15px] leading-8 text-muted">
            A question about a product, an order or your delivery? A real member of the
            M.A.K team is here to help. Choose whichever way feels easiest.
          </p>
        </div>
      </section>

      <section className="container-mak py-12 sm:py-16">
        <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8">
          <div className="grid gap-5 sm:grid-cols-2">
            <a
              href={emailHref}
              className="group rounded-[28px] border border-line bg-white p-6 shadow-card transition hover:-translate-y-1 hover:border-orchid-500/50"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-lilac-100 text-plum-700">
                <Mail className="h-5 w-5" />
              </span>
              <h2 className="mt-5 font-display text-2xl font-medium text-plum-950">Email us</h2>
              <p className="mt-2 text-sm leading-6 text-muted">
                The best option for order questions, product advice and anything with a
                screenshot or reference.
              </p>
              <p className="mt-4 break-all text-sm font-extrabold text-plum-800 underline decoration-orchid-400 decoration-2 underline-offset-4">
                {settings.supportEmail}
              </p>
            </a>
            <a
              href={phoneHref}
              className="group rounded-[28px] border border-line bg-white p-6 shadow-card transition hover:-translate-y-1 hover:border-orchid-500/50"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-lilac-100 text-plum-700">
                <Phone className="h-5 w-5" />
              </span>
              <h2 className="mt-5 font-display text-2xl font-medium text-plum-950">Call or WhatsApp</h2>
              <p className="mt-2 text-sm leading-6 text-muted">
                Prefer to talk it through? Call the M.A.K care line during business hours.
              </p>
              <p className="mt-4 text-sm font-extrabold text-plum-800 underline decoration-orchid-400 decoration-2 underline-offset-4">
                {settings.supportPhone}
              </p>
            </a>
          </div>

          <div className="rounded-[28px] border border-line bg-white p-6 shadow-card sm:p-8">
            <p className="eyebrow">M.A.K care desk</p>
            <h2 className="mt-2 font-display text-3xl font-medium tracking-[-0.025em] text-plum-950">
              The details.
            </h2>
            <dl className="mt-6 space-y-5">
              <div className="flex items-start gap-4">
                <Clock3 className="mt-0.5 h-5 w-5 shrink-0 text-plum-600" />
                <div>
                  <dt className="text-xs font-extrabold uppercase tracking-[0.12em] text-plum-900">Care desk hours</dt>
                  <dd className="mt-1 text-sm leading-6 text-muted">Monday to Saturday, 9:00am – 6:00pm EAT</dd>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-plum-600" />
                <div>
                  <dt className="text-xs font-extrabold uppercase tracking-[0.12em] text-plum-900">Where we are</dt>
                  <dd className="mt-1 text-sm leading-6 text-muted">Kampala, Uganda. We deliver nationwide.</dd>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <MessageCircle className="mt-0.5 h-5 w-5 shrink-0 text-plum-600" />
                <div>
                  <dt className="text-xs font-extrabold uppercase tracking-[0.12em] text-plum-900">For the quickest answer</dt>
                  <dd className="mt-1 text-sm leading-6 text-muted">
                    Include your order number, or the email address you used at checkout.
                  </dd>
                </div>
              </div>
            </dl>
            <p className="mt-6 rounded-2xl bg-lilac-50 px-4 py-3 text-[11px] leading-5 text-muted">
              These contact details are placeholder review-build content until M.A.K
              approves its live support email, phone number and hours.
            </p>
          </div>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          <Link
            href="/account"
            className="group flex items-center gap-4 rounded-[24px] border border-line bg-white/70 p-5 transition hover:border-orchid-500/50 hover:bg-white"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-lilac-100 text-plum-700">
              <PackageSearch className="h-5 w-5" />
            </span>
            <span>
              <span className="block text-sm font-extrabold text-plum-950">Checking an order?</span>
              <span className="mt-1 block text-xs leading-5 text-muted">Use the private link in your order email, or sign in to your account.</span>
            </span>
          </Link>
          <Link
            href="/faq"
            className="group flex items-center gap-4 rounded-[24px] border border-line bg-white/70 p-5 transition hover:border-orchid-500/50 hover:bg-white"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-lilac-100 text-plum-700">
              <MessageCircle className="h-5 w-5" />
            </span>
            <span>
              <span className="block text-sm font-extrabold text-plum-950">Quick answers live here.</span>
              <span className="mt-1 block text-xs leading-5 text-muted">Payment, delivery, products and account questions — see the FAQ.</span>
            </span>
          </Link>
          <Link
            href="/policies/shipping-returns"
            className="group flex items-center gap-4 rounded-[24px] border border-line bg-white/70 p-5 transition hover:border-orchid-500/50 hover:bg-white"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-lilac-100 text-plum-700">
              <Clock3 className="h-5 w-5" />
            </span>
            <span>
              <span className="block text-sm font-extrabold text-plum-950">Delivery &amp; returns</span>
              <span className="mt-1 block text-xs leading-5 text-muted">How delivery, cancellations and refunds work at M.A.K.</span>
            </span>
          </Link>
        </div>
      </section>
    </div>
  );
}
