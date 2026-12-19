import type { Metadata } from "next";
import Link from "next/link";
import { CheckoutForm } from "@/components/checkout-form";
import { getViewer } from "@/lib/auth";
import { getActiveDeliveryZones, getStoreSettings } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false, follow: false },
};

export default async function CheckoutPage() {
  const [zones, settings, viewer] = await Promise.all([
    getActiveDeliveryZones(),
    getStoreSettings(),
    getViewer(),
  ]);

  return (
    <section className="container-mak py-9 sm:py-12">
      <nav aria-label="Breadcrumb" className="text-xs font-bold text-muted">
        <Link href="/" className="transition hover:text-plum-800">
          Home
        </Link>
        <span className="mx-2.5 text-muted/40">/</span>
        <Link href="/cart" className="transition hover:text-plum-800">
          Your bag
        </Link>
        <span className="mx-2.5 text-muted/40">/</span>
        <span className="text-plum-900">Checkout</span>
      </nav>
      <div className="mt-7 max-w-[640px]">
        <p className="eyebrow">Order request</p>
        <h1 className="mt-3 font-display text-4xl font-medium leading-none tracking-[-0.04em] text-plum-950 sm:text-5xl">
          Almost yours.
        </h1>
        <p className="mt-4 text-[15px] leading-7 text-muted">
          Tell us where to send your ritual. M.A.K will confirm your order, then send you
          payment instructions for MTN MoMo or Airtel Money.
        </p>
      </div>
      <div className="mt-8">
        <CheckoutForm
          zones={zones.map((zone) => ({ id: zone.id, name: zone.name, fee: zone.fee }))}
          freeDeliveryThreshold={settings.freeDeliveryThreshold}
          viewer={viewer ? { name: viewer.name, email: viewer.email } : null}
        />
      </div>
    </section>
  );
}
