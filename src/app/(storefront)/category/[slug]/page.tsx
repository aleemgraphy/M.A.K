import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CategoryPills } from "@/components/category-pills";
import { ProductCard } from "@/components/product-card";
import {
  getPublishedCategoryBySlug,
  listPublishedCategories,
  listPublishedProducts,
} from "@/lib/catalog";
import { pluralise } from "@/lib/format";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await getPublishedCategoryBySlug(slug);
  if (!category) return { title: "Not found" };
  return {
    title: category.name,
    description: category.description || `Shop ${category.name} at M.A.K Beauty Care.`,
    alternates: { canonical: `/category/${category.slug}` },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = await getPublishedCategoryBySlug(slug);
  if (!category) notFound();

  const [products, categories] = await Promise.all([
    listPublishedProducts({ categorySlug: category.slug }),
    listPublishedCategories(),
  ]);

  return (
    <div>
      <section className="relative overflow-hidden border-b border-line/60 bg-[radial-gradient(circle_at_88%_10%,rgba(218,200,237,0.85),transparent_38%),linear-gradient(180deg,#f7f2fc_0%,#fbf8f4_100%)]">
        <div className="container-mak grid gap-8 py-10 sm:py-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-14 lg:py-14">
          <div>
            <nav aria-label="Breadcrumb" className="text-xs font-bold text-muted">
              <Link href="/" className="transition hover:text-plum-800">
                Home
              </Link>
              <span className="mx-2.5 text-muted/40">/</span>
              <Link href="/shop" className="transition hover:text-plum-800">
                Shop
              </Link>
              <span className="mx-2.5 text-muted/40">/</span>
              <span className="text-plum-900">{category.name}</span>
            </nav>
            <p className="eyebrow mt-8">The {category.name.toLowerCase()} collection</p>
            <h1 className="mt-3 font-display text-4xl font-medium leading-[0.98] tracking-[-0.04em] text-plum-950 sm:text-6xl">
              {category.name}
            </h1>
            <p className="mt-4 max-w-[560px] text-[15px] leading-7 text-muted">
              {category.description}
            </p>
            <p className="mt-4 text-xs font-extrabold uppercase tracking-[0.16em] text-plum-700/75">
              {products.length} {pluralise(products.length, "ritual")}
            </p>
            <div className="mt-6">
              <CategoryPills categories={categories} activeSlug={category.slug} />
            </div>
          </div>
          <div className="relative hidden aspect-[16/10] overflow-hidden rounded-[36px] bg-lilac-100 shadow-soft lg:block">
            {category.imageUrl ? (
              <Image
                src={category.imageUrl}
                alt={`${category.name} at M.A.K`}
                fill
                sizes="45vw"
                className="object-cover"
              />
            ) : null}
            <div className="absolute inset-0 bg-gradient-to-tr from-plum-950/45 via-transparent to-transparent" />
            <div className="absolute bottom-5 left-5 rounded-full bg-white/90 px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.16em] text-plum-800 backdrop-blur">
              M.A.K · {category.name}
            </div>
          </div>
        </div>
      </section>

      <section className="container-mak py-10 sm:py-14">
        {products.length === 0 ? (
          <div className="panel px-6 py-16 text-center">
            <h2 className="font-display text-3xl text-plum-950">
              This collection is resting for a moment.
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
              There are no {category.name.toLowerCase()} products published right now.
              Explore the rest of the collection while we restock.
            </p>
            <Link href="/shop" className="btn-primary mt-6">
              Browse everything
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4 lg:gap-y-14">
            {products.map((product, index) => (
              <ProductCard key={product.id} product={product} priority={index < 4} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
