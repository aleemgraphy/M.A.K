import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, PackageOpen } from "lucide-react";
import { CategoryPills } from "@/components/category-pills";
import { ProductCard } from "@/components/product-card";
import { listPublishedCategories, listPublishedProducts } from "@/lib/catalog";
import { pluralise } from "@/lib/format";

export const metadata: Metadata = {
  title: "Shop all",
  description:
    "Explore the full M.A.K Beauty Care collection of body care, skin care and fragrance — delivered across Uganda.",
  alternates: { canonical: "/shop" },
};

export default async function ShopPage() {
  const [products, categories] = await Promise.all([
    listPublishedProducts(),
    listPublishedCategories(),
  ]);

  return (
    <div>
      <section className="relative overflow-hidden border-b border-line/60 bg-[radial-gradient(circle_at_88%_10%,rgba(218,200,237,0.8),transparent_36%),linear-gradient(180deg,#f6f0fb_0%,#fbf8f4_100%)]">
        <div className="container-mak py-12 sm:py-16">
          <nav aria-label="Breadcrumb" className="text-xs font-bold text-muted">
            <Link href="/" className="transition hover:text-plum-800">
              Home
            </Link>
            <span className="mx-2.5 text-muted/40">/</span>
            <span className="text-plum-900">Shop all</span>
          </nav>
          <p className="eyebrow mt-8">The full collection</p>
          <div className="mt-3 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="font-display text-4xl font-medium leading-[0.98] tracking-[-0.04em] text-plum-950 sm:text-6xl">
                Everything M.A.K.
              </h1>
              <p className="mt-4 max-w-[560px] text-[15px] leading-7 text-muted">
                Body care, skin care and fragrance — choose a little ritual, or build a
                shelf of them. Every order is confirmed personally by our team.
              </p>
            </div>
            <p className="shrink-0 text-xs font-extrabold uppercase tracking-[0.16em] text-plum-700/75">
              {products.length} {pluralise(products.length, "product")}
            </p>
          </div>
          <div className="mt-7">
            <CategoryPills categories={categories} />
          </div>
        </div>
      </section>

      <section className="container-mak py-10 sm:py-14">
        {products.length === 0 ? (
          <div className="panel flex flex-col items-center px-6 py-16 text-center">
            <PackageOpen className="h-9 w-9 text-plum-500" />
            <h2 className="mt-4 font-display text-3xl text-plum-950">
              The shelves are being restocked.
            </h2>
            <p className="mt-2 max-w-md text-sm leading-6 text-muted">
              New M.A.K rituals are on their way. Check back soon, or say hello and we
              will let you know when they land.
            </p>
            <Link href="/contact" className="btn-primary mt-6">
              Contact M.A.K
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div
            id="products"
            className="grid scroll-mt-28 grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4 lg:gap-y-14"
          >
            {products.map((product, index) => (
              <ProductCard key={product.id} product={product} priority={index < 4} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
