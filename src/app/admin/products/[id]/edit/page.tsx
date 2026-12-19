import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import {
  ProductEditor,
  type ProductEditorInitial,
} from "@/components/admin/product-editor";
import {
  getCatalogProductForAdmin,
  listCategoriesForAdmin,
} from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Edit product",
};

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [product, categories] = await Promise.all([
    getCatalogProductForAdmin(id),
    listCategoriesForAdmin(),
  ]);
  if (!product) notFound();

  const initial: ProductEditorInitial = {
    id: product.id,
    name: product.name,
    slug: product.slug,
    categoryId: product.categoryId,
    shortDescription: product.shortDescription,
    description: product.description,
    benefitsText: product.benefits.join("\n"),
    ingredients: product.ingredients ?? "",
    howToUse: product.howToUse ?? "",
    skinType: product.skinType ?? "",
    fragranceNotes: product.fragranceNotes ?? "",
    status: product.status as ProductEditorInitial["status"],
    featured: product.featured,
    images: product.images.map((image) => ({ url: image.url, alt: image.alt })),
    options: product.options.map((option) => ({
      name: option.name,
      valuesText: option.values.map((value) => value.label).join("\n"),
    })),
    variants: product.variants.map((variant) => ({
      id: variant.id,
      options: variant.optionValues,
      sku: variant.sku ?? "",
      price: String(variant.price),
      compareAtPrice:
        variant.compareAtPrice !== null ? String(variant.compareAtPrice) : "",
      stock: String(variant.stock),
      lowStockThreshold: String(variant.lowStockThreshold),
      imageUrl: variant.imageUrl ?? "",
    })),
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-2 text-xs font-extrabold text-plum-700 transition hover:text-orchid-600"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All products
        </Link>
        {product.status === "PUBLISHED" ? (
          <Link
            href={`/product/${product.slug}`}
            target="_blank"
            rel="noreferrer"
            className="btn-ghost btn-small text-xs"
          >
            View storefront
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        ) : null}
      </div>
      <header className="mt-5">
        <p className="eyebrow">Edit product</p>
        <h1 className="mt-2.5 max-w-[960px] font-display text-[2.4rem] font-medium leading-[0.98] tracking-[-0.04em] text-plum-950 sm:text-5xl">
          {product.name}
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          {product.hasOrders
            ? "This product has order history. Option structure and variants are locked; prices, stock, images and content remain editable."
            : "Changes are saved to the live catalogue as soon as you save. Published edits appear on the storefront."}
        </p>
      </header>
      <div className="mt-7">
        <ProductEditor
          categories={categories.map((category) => ({ id: category.id, name: category.name }))}
          initial={initial}
          hasOrders={product.hasOrders}
        />
      </div>
    </div>
  );
}
