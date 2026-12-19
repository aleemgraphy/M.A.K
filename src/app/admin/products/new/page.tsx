import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  ProductEditor,
  type ProductEditorInitial,
} from "@/components/admin/product-editor";
import { listCategoriesForAdmin } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "New product",
};

export default async function NewProductPage() {
  const categories = await listCategoriesForAdmin();

  const initial: ProductEditorInitial = {
    name: "",
    slug: "",
    categoryId: categories[0]?.id ?? "",
    shortDescription: "",
    description: "",
    benefitsText: "",
    ingredients: "",
    howToUse: "",
    skinType: "",
    fragranceNotes: "",
    status: "DRAFT",
    featured: false,
    images: [],
    options: [],
    variants: [
      {
        options: [],
        sku: "",
        price: "",
        compareAtPrice: "",
        stock: "0",
        lowStockThreshold: "5",
        imageUrl: "",
      },
    ],
  };

  return (
    <div>
      <Link
        href="/admin/products"
        className="inline-flex items-center gap-2 text-xs font-extrabold text-plum-700 transition hover:text-orchid-600"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        All products
      </Link>
      <header className="mt-5">
        <p className="eyebrow">New ritual</p>
        <h1 className="mt-2.5 font-display text-[2.5rem] font-medium leading-[0.98] tracking-[-0.04em] text-plum-950 sm:text-5xl">
          Add a product
        </h1>
        <p className="mt-3 max-w-[660px] text-sm leading-6 text-muted">
          Save as a draft while you work, or publish when it is ready for M.A.K
          customers. You can edit everything later.
        </p>
      </header>
      <div className="mt-7">
        <ProductEditor
          categories={categories.map((category) => ({ id: category.id, name: category.name }))}
          initial={initial}
          hasOrders={false}
        />
      </div>
    </div>
  );
}
