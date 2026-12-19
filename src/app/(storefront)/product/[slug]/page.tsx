import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Sparkles,
  Truck,
} from "lucide-react";
import { ProductCard } from "@/components/product-card";
import { ProductGallery } from "@/components/product-gallery";
import { ProductPurchasePanel } from "@/components/product-purchase-panel";
import {
  getPublishedProductBySlug,
  getRelatedProducts,
} from "@/lib/catalog";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getPublishedProductBySlug(slug);
  if (!product) return { title: "Product not found" };
  const image = product.images[0]?.url;
  return {
    title: product.name,
    description: product.shortDescription,
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: {
      title: `${product.name} | M.A.K Beauty Care`,
      description: product.shortDescription,
      type: "website",
      url: `/product/${product.slug}`,
      ...(image ? { images: [{ url: image, alt: product.images[0]?.alt || product.name }] } : {}),
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getPublishedProductBySlug(slug);
  if (!product) notFound();

  const related = await getRelatedProducts(product.categoryId, product.id, 4);
  const cheapestPrice = product.variants
    .filter((variant) => variant.isActive)
    .reduce<number | null>(
      (min, variant) => (min === null || variant.price < min ? variant.price : min),
      null,
    );
  const inStock = product.variants.some(
    (variant) => variant.isActive && variant.stock > 0,
  );
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    brand: { "@type": "Brand", name: "M.A.K Beauty Care" },
    category: product.category.name,
    image: product.images.map((image) => image.url),
    ...(product.variants[0]?.sku ? { sku: product.variants[0].sku } : {}),
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "UGX",
      lowPrice: cheapestPrice ?? 0,
      offerCount: Math.max(1, product.variants.length),
      availability: inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    },
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replaceAll("<", "\\u003c"),
        }}
      />

      <section className="container-mak pb-14 pt-5 sm:pt-7">
        <nav aria-label="Breadcrumb" className="text-xs font-bold text-muted">
          <Link href="/" className="transition hover:text-plum-800">
            Home
          </Link>
          <span className="mx-2.5 text-muted/40">/</span>
          <Link
            href={`/category/${product.category.slug}`}
            className="transition hover:text-plum-800"
          >
            {product.category.name}
          </Link>
          <span className="mx-2.5 text-muted/40">/</span>
          <span className="text-plum-900">{product.name}</span>
        </nav>

        <div className="mt-6 grid gap-10 lg:grid-cols-[1.03fr_0.97fr] lg:gap-14 xl:gap-20">
          <ProductGallery images={product.images} productName={product.name} />

          <div className="lg:sticky lg:top-[104px] lg:self-start">
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href={`/category/${product.category.slug}`}
                className="eyebrow transition hover:text-orchid-600"
              >
                {product.category.name}
              </Link>
              {product.featured ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-blush-100 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.1em] text-plum-800">
                  <Sparkles className="h-3 w-3" />
                  An M.A.K favourite
                </span>
              ) : null}
            </div>
            <h1 className="mt-3 font-display text-[2.55rem] font-medium leading-[0.98] tracking-[-0.04em] text-plum-950 sm:text-[3.4rem]">
              {product.name}
            </h1>
            <p className="mt-4 max-w-[520px] text-[15px] leading-7 text-muted">
              {product.shortDescription}
            </p>

            <ProductPurchasePanel
              productId={product.id}
              productSlug={product.slug}
              productName={product.name}
              fallbackImageUrl={product.images[0]?.url ?? null}
              options={product.options.map((option) => ({
                id: option.id,
                name: option.name,
                values: option.values,
              }))}
              variants={product.variants.map((variant) => ({
                id: variant.id,
                name: variant.name,
                price: variant.price,
                compareAtPrice: variant.compareAtPrice,
                stock: variant.stock,
                lowStockThreshold: variant.lowStockThreshold,
                imageUrl: variant.imageUrl,
                isActive: variant.isActive,
                selections: variant.selections,
              }))}
            />

            {product.benefits.length > 0 ? (
              <ul className="mt-7 grid gap-2.5">
                {product.benefits.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-2.5 text-sm font-semibold text-plum-950/85">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-lilac-100 text-plum-700">
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                    {benefit}
                  </li>
                ))}
              </ul>
            ) : null}

            <div className="mt-7 flex items-start gap-3 rounded-[22px] border border-line bg-white/70 p-4 text-xs leading-6 text-muted">
              <Truck className="mt-1 h-4 w-4 shrink-0 text-plum-600" />
              <p>
                Orders are confirmed by M.A.K before payment. Once confirmed, you will
                receive MTN MoMo and Airtel Money instructions on your private order page.
              </p>
            </div>

            <div className="mt-8 divide-y divide-line border-y border-line">
              <details open className="group py-5">
                <summary className="flex list-none items-center justify-between gap-4 text-sm font-extrabold text-plum-950 [&::-webkit-details-marker]:hidden">
                  The full story
                  <ChevronDown className="h-4 w-4 text-plum-600 transition group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-sm leading-7 text-muted">{product.description}</p>
                {product.howToUse ? (
                  <>
                    <p className="mt-5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-plum-700">
                      How to use
                    </p>
                    <p className="mt-1.5 text-sm leading-7 text-muted">{product.howToUse}</p>
                  </>
                ) : null}
                {product.skinType ? (
                  <>
                    <p className="mt-5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-plum-700">
                      Made for
                    </p>
                    <p className="mt-1.5 text-sm leading-7 text-muted">{product.skinType}</p>
                  </>
                ) : null}
              </details>

              {product.ingredients || product.fragranceNotes ? (
                <details className="group py-5">
                  <summary className="flex list-none items-center justify-between gap-4 text-sm font-extrabold text-plum-950 [&::-webkit-details-marker]:hidden">
                    Ingredients &amp; scent notes
                    <ChevronDown className="h-4 w-4 text-plum-600 transition group-open:rotate-180" />
                  </summary>
                  {product.fragranceNotes ? (
                    <>
                      <p className="mt-3 text-[10px] font-extrabold uppercase tracking-[0.18em] text-plum-700">
                        Scent notes
                      </p>
                      <p className="mt-1.5 text-sm leading-7 text-muted">{product.fragranceNotes}</p>
                    </>
                  ) : null}
                  {product.ingredients ? (
                    <>
                      <p className="mt-4 text-[10px] font-extrabold uppercase tracking-[0.18em] text-plum-700">
                        Ingredients
                      </p>
                      <p className="mt-1.5 text-sm leading-7 text-muted">{product.ingredients}</p>
                    </>
                  ) : null}
                  <p className="mt-4 text-[11px] leading-5 text-muted/65">
                    Placeholder product information for the review build. Always check the
                    final product label before use.
                  </p>
                </details>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 ? (
        <section className="bg-lilac-50/80 py-14 sm:py-20">
          <div className="container-mak">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="eyebrow">Keep exploring</p>
                <h2 className="mt-3 font-display text-3xl font-medium leading-none tracking-[-0.03em] text-plum-950 sm:text-4xl">
                  You may also love
                </h2>
              </div>
              <Link
                href={`/category/${product.category.slug}`}
                className="hidden items-center gap-2 text-sm font-extrabold text-plum-800 sm:inline-flex"
              >
                More {product.category.name.toLowerCase()}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 lg:grid-cols-4">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
