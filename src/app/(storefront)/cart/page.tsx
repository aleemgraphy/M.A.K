import type { Metadata } from "next";
import Link from "next/link";
import { CartView } from "@/components/cart-view";
import { getStoreSettings } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Your bag",
  robots: { index: false, follow: false },
};

export default async function CartPage() {
  const settings = await getStoreSettings();

  return (
    <section className="container-mak py-9 sm:py-12">
      <nav aria-label="Breadcrumb" className="mb-7 text-xs font-bold text-muted">
        <Link href="/" className="transition hover:text-plum-800">
          Home
        </Link>
        <span className="mx-2.5 text-muted/40">/</span>
        <span className="text-plum-900">Your bag</span>
      </nav>
      <CartView freeDeliveryThreshold={settings.freeDeliveryThreshold} />
    </section>
  );
}
