import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import {
  getCheapestActiveVariant,
  productCardSummary,
  type CatalogProduct,
} from "@/lib/catalog";
import { cn } from "@/lib/cn";
import { formatUgx, getDiscountPercent } from "@/lib/format";

export function ProductCard({
  product,
  className,
  priority = false,
}: {
  product: CatalogProduct;
  className?: string;
  priority?: boolean;
}) {
  const summary = productCardSummary(product);
  const cheapest = getCheapestActiveVariant(product);
  const discount = cheapest
    ? getDiscountPercent(cheapest.price, cheapest.compareAtPrice)
    : null;

  return (
    <Link
      href={`/product/${product.slug}`}
      className={cn(
        "group flex h-full flex-col rounded-[28px] focus-visible:outline-offset-4",
        className,
      )}
    >
      <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] bg-lilac-100">
        {summary.primaryImage ? (
          <Image
            src={summary.primaryImage.url}
            alt={summary.primaryImage.alt || product.name}
            fill
            priority={priority}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition duration-700 ease-out group-hover:scale-[1.035]"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-lilac-100 to-blush-100 font-display text-3xl text-plum-500">
            M.A.K
          </div>
        )}
        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-3.5">
          {discount ? (
            <span className="rounded-full bg-plum-900 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.1em] text-white shadow-sm">
              Save {discount}%
            </span>
          ) : (
            <span />
          )}
          {!summary.inStock ? (
            <span className="rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.1em] text-muted backdrop-blur">
              Sold out
            </span>
          ) : null}
        </div>
        <span className="absolute bottom-3.5 right-3.5 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-plum-900 opacity-0 shadow-sm backdrop-blur transition duration-300 group-hover:opacity-100">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>

      <div className="flex flex-1 flex-col px-0.5 pb-1 pt-4">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.19em] text-plum-600/80">
          {product.category.name}
        </p>
        <h3 className="mt-1.5 text-[15px] font-extrabold leading-snug tracking-[-0.01em] text-plum-950 sm:text-base">
          {product.name}
        </h3>
        <div className="mt-auto flex flex-wrap items-baseline gap-x-2 gap-y-0.5 pt-2.5">
          <span className="text-sm font-extrabold text-plum-900">
            {summary.hasMultiplePrices ? "From " : ""}
            {formatUgx(summary.startingPrice)}
          </span>
          {cheapest?.compareAtPrice && cheapest.compareAtPrice > cheapest.price ? (
            <span className="text-xs font-medium text-muted/70 line-through">
              {formatUgx(cheapest.compareAtPrice)}
            </span>
          ) : null}
        </div>
      </div>
    </Link>
  );
}
