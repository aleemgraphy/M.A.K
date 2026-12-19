import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ImageOff,
  PackageOpen,
  Plus,
  Search,
  X,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { formatDateTime, formatUgx, pluralise } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Products",
};

export const dynamic = "force-dynamic";

const PRODUCT_STATUSES = ["PUBLISHED", "DRAFT", "ARCHIVED"] as const;
type ProductStatusFilter = (typeof PRODUCT_STATUSES)[number];

const statusStyle: Record<ProductStatusFilter, string> = {
  PUBLISHED: "border-emerald-200 bg-emerald-50 text-emerald-800",
  DRAFT: "border-amber-200 bg-amber-50 text-amber-900",
  ARCHIVED: "border-slate-200 bg-slate-100 text-slate-700",
};
const statusLabel: Record<ProductStatusFilter, string> = {
  PUBLISHED: "Published",
  DRAFT: "Draft",
  ARCHIVED: "Archived",
};

function isStatusFilter(value: string | undefined): value is ProductStatusFilter {
  return Boolean(value && PRODUCT_STATUSES.includes(value as ProductStatusFilter));
}

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; saved?: string }>;
}) {
  const query = await searchParams;
  const statusFilter = isStatusFilter(query.status) ? query.status : null;
  const search = query.q?.trim() ?? "";

  const where = {
    ...(statusFilter ? { status: statusFilter } : {}),
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" as const } },
            { slug: { contains: search, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [products, groupedCounts] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        name: true,
        slug: true,
        status: true,
        featured: true,
        updatedAt: true,
        category: { select: { name: true } },
        images: {
          orderBy: { sortOrder: "asc" },
          take: 1,
          select: { url: true, alt: true },
        },
        variants: {
          select: { price: true, stock: true, lowStockThreshold: true, isActive: true },
        },
      },
    }),
    prisma.product.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);

  const counts = new Map<ProductStatusFilter, number>(
    groupedCounts.map((row) => [row.status as ProductStatusFilter, row._count._all]),
  );
  const totalCount = [...counts.values()].reduce((sum, value) => sum + value, 0);
  const hasFilters = Boolean(statusFilter || search);

  const buildHref = (status?: ProductStatusFilter | null) => {
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (search) params.set("q", search);
    const value = params.toString();
    return value ? `/admin/products?${value}` : "/admin/products";
  };

  return (
    <div>
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">The M.A.K catalogue</p>
          <h1 className="mt-2.5 font-display text-[2.6rem] font-medium leading-[0.98] tracking-[-0.04em] text-plum-950 sm:text-5xl">
            Products
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted">
            Add new rituals, keep prices and stock in order, choose what appears on the
            storefront.
          </p>
        </div>
        <Link href="/admin/products/new" className="btn-primary w-fit">
          <Plus className="h-4 w-4" />
          Add a product
        </Link>
      </header>

      {query.saved === "1" ? (
        <div
          role="status"
          className="mt-6 flex items-start gap-3 rounded-[22px] border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-sm leading-6 text-emerald-900"
        >
          <CheckCircle2 className="mt-1 h-4 w-4 shrink-0" />
          <span>Product saved. Published changes are already on the storefront.</span>
        </div>
      ) : null}

      <div className="mt-7 flex flex-col gap-4 rounded-[26px] border border-line bg-white p-4 shadow-card sm:p-5">
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
          <Link
            href={buildHref(null)}
            className={cn(
              "inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-extrabold transition",
              !statusFilter
                ? "border-plum-800 bg-plum-800 text-white"
                : "border-line bg-white text-plum-800 hover:border-orchid-500",
            )}
          >
            All
            <span className={cn("rounded-full px-1.5 py-0.5 text-[10px]", !statusFilter ? "bg-white/15" : "bg-lilac-100")}>
              {totalCount}
            </span>
          </Link>
          {PRODUCT_STATUSES.map((status) => {
            const active = statusFilter === status;
            return (
              <Link
                key={status}
                href={buildHref(status)}
                className={cn(
                  "inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-extrabold transition",
                  active
                    ? "border-plum-800 bg-plum-800 text-white"
                    : "border-line bg-white text-plum-800 hover:border-orchid-500",
                )}
              >
                {statusLabel[status]}
                <span className={cn("rounded-full px-1.5 py-0.5 text-[10px]", active ? "bg-white/15" : "bg-lilac-100")}>
                  {counts.get(status) ?? 0}
                </span>
              </Link>
            );
          })}
        </div>
        <form method="get" action="/admin/products" className="flex flex-col gap-2 sm:flex-row">
          {statusFilter ? <input type="hidden" name="status" value={statusFilter} /> : null}
          <label htmlFor="product-search" className="sr-only">
            Search products
          </label>
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted/55" />
            <input
              id="product-search"
              name="q"
              defaultValue={search}
              placeholder="Search by product name or slug"
              className="field-input pl-10"
            />
          </div>
          <button type="submit" className="btn-primary btn-small shrink-0">
            Search
          </button>
          {hasFilters ? (
            <Link href="/admin/products" className="btn-ghost btn-small shrink-0">
              <X className="h-3.5 w-3.5" />
              Clear
            </Link>
          ) : null}
        </form>
      </div>

      {products.length === 0 ? (
        <div className="panel mt-5 flex flex-col items-center px-6 py-16 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-lilac-100 text-plum-700">
            <PackageOpen className="h-6 w-6" strokeWidth={1.6} />
          </span>
          <h2 className="mt-4 font-display text-3xl font-medium text-plum-950">
            {hasFilters ? "No products match those filters." : "Your shelves are ready."}
          </h2>
          <p className="mt-2 max-w-md text-sm leading-6 text-muted">
            {hasFilters
              ? "Try a different search or status, or clear the filters to see the whole catalogue."
              : "Add your first M.A.K product. You can save it as a draft while you perfect the details."}
          </p>
          {hasFilters ? (
            <Link href="/admin/products" className="btn-secondary btn-small mt-5">
              Clear filters
            </Link>
          ) : (
            <Link href="/admin/products/new" className="btn-primary btn-small mt-5">
              <Plus className="h-3.5 w-3.5" />
              Add your first product
            </Link>
          )}
        </div>
      ) : (
        <ul className="mt-5 grid gap-3 xl:grid-cols-2">
          {products.map((product) => {
            const image = product.images[0];
            const status = product.status as ProductStatusFilter;
            const activeVariants = product.variants.filter((variant) => variant.isActive);
            const pricePool = activeVariants.length > 0 ? activeVariants : product.variants;
            const minPrice = pricePool.length > 0 ? Math.min(...pricePool.map((variant) => variant.price)) : 0;
            const maxPrice = pricePool.length > 0 ? Math.max(...pricePool.map((variant) => variant.price)) : 0;
            const stock = product.variants.reduce((sum, variant) => sum + variant.stock, 0);
            const lowStockCount = product.variants.filter(
              (variant) =>
                variant.isActive && variant.stock <= variant.lowStockThreshold,
            ).length;
            const outOfStockCount = product.variants.filter(
              (variant) => variant.isActive && variant.stock === 0,
            ).length;

            return (
              <li
                key={product.id}
                className="rounded-[26px] border border-line bg-white p-3.5 shadow-card transition hover:border-orchid-500/40 sm:p-4"
              >
                <div className="flex gap-4">
                  <Link
                    href={`/admin/products/${product.id}/edit`}
                    className="relative h-[112px] w-[88px] shrink-0 overflow-hidden rounded-[20px] bg-lilac-100"
                  >
                    {image ? (
                      <Image
                        src={image.url}
                        alt={image.alt || product.name}
                        fill
                        sizes="88px"
                        className="object-cover"
                      />
                    ) : (
                      <span className="flex h-full items-center justify-center text-muted/45">
                        <ImageOff className="h-5 w-5" />
                      </span>
                    )}
                  </Link>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-plum-600/80">
                          {product.category.name}
                          {product.featured ? " · Featured" : ""}
                        </p>
                        <Link
                          href={`/admin/products/${product.id}/edit`}
                          className="mt-1 block text-[15px] font-extrabold leading-snug text-plum-950 transition hover:text-plum-700"
                        >
                          {product.name}
                        </Link>
                      </div>
                      <span className={cn("badge shrink-0", statusStyle[status])}>
                        {statusLabel[status]}
                      </span>
                    </div>

                    <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-semibold text-muted">
                      <span>
                        {minPrice === maxPrice
                          ? formatUgx(minPrice)
                          : `${formatUgx(minPrice)} – ${formatUgx(maxPrice)}`}
                      </span>
                      <span>
                        {product.variants.length} {pluralise(product.variants.length, "variant")}
                      </span>
                      <span>{stock} in stock</span>
                    </div>

                    {lowStockCount > 0 || outOfStockCount > 0 ? (
                      <p className="mt-1.5 text-[11px] font-bold text-amber-800">
                        {outOfStockCount > 0
                          ? `${outOfStockCount} out of stock`
                          : `${lowStockCount} low stock`}
                        {outOfStockCount > 0 && lowStockCount > 0
                          ? ` · ${lowStockCount} low stock`
                          : ""}
                      </p>
                    ) : null}

                    <div className="mt-3.5 flex flex-wrap items-center gap-2">
                      <Link
                        href={`/admin/products/${product.id}/edit`}
                        className="btn-secondary btn-small text-xs"
                      >
                        Edit product
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      {status === "PUBLISHED" ? (
                        <Link
                          href={`/product/${product.slug}`}
                          target="_blank"
                          rel="noreferrer"
                          className="btn-ghost btn-small text-xs"
                        >
                          View storefront
                        </Link>
                      ) : null}
                      <span className="ml-auto hidden text-[10px] font-semibold text-muted/60 sm:inline">
                        Updated {formatDateTime(product.updatedAt)}
                      </span>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
