import Link from "next/link";
import type { CatalogCategory } from "@/lib/catalog";
import { cn } from "@/lib/cn";

export function CategoryPills({
  categories,
  activeSlug,
}: {
  categories: CatalogCategory[];
  activeSlug?: string;
}) {
  const base =
    "inline-flex shrink-0 items-center rounded-full border px-4 py-2.5 text-xs font-extrabold transition";
  return (
    <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1" aria-label="Shop by category">
      <Link
        href="/shop"
        aria-current={!activeSlug ? "page" : undefined}
        className={cn(
          base,
          !activeSlug
            ? "border-plum-800 bg-plum-800 text-white"
            : "border-line bg-white text-plum-800 hover:border-orchid-500",
        )}
      >
        All products
      </Link>
      {categories.map((category) => {
        const active = category.slug === activeSlug;
        return (
          <Link
            key={category.id}
            href={`/category/${category.slug}`}
            aria-current={active ? "page" : undefined}
            className={cn(
              base,
              active
                ? "border-plum-800 bg-plum-800 text-white"
                : "border-line bg-white text-plum-800 hover:border-orchid-500",
            )}
          >
            {category.name}
          </Link>
        );
      })}
    </div>
  );
}
