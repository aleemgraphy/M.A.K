import "server-only";
import type { Prisma, ProductStatus } from "@/generated/prisma/client";
import { prisma } from "./prisma";

const productInclude = {
  category: { select: { id: true, name: true, slug: true } },
  images: { orderBy: { sortOrder: "asc" as const } },
  options: {
    orderBy: { sortOrder: "asc" as const },
    include: { values: { orderBy: { sortOrder: "asc" as const } } },
  },
  variants: {
    orderBy: { sortOrder: "asc" as const },
    include: {
      optionValues: { include: { value: true } },
      _count: { select: { orderItems: true } },
    },
  },
} satisfies Prisma.ProductInclude;

type ProductWithRelations = Prisma.ProductGetPayload<{
  include: typeof productInclude;
}>;

export type CatalogImage = { id: string; url: string; alt: string };
export type CatalogOptionValue = { id: string; label: string };
export type CatalogOption = { id: string; name: string; values: CatalogOptionValue[] };
export type CatalogVariant = {
  id: string;
  name: string;
  sku: string | null;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  lowStockThreshold: number;
  imageUrl: string | null;
  isActive: boolean;
  sortOrder: number;
  optionValues: string[];
  selections: { optionId: string; valueId: string }[];
  orderCount: number;
};
export type CatalogProduct = {
  id: string;
  name: string;
  slug: string;
  categoryId: string;
  category: { id: string; name: string; slug: string };
  shortDescription: string;
  description: string;
  benefits: string[];
  ingredients: string | null;
  howToUse: string | null;
  skinType: string | null;
  fragranceNotes: string | null;
  status: ProductStatus;
  featured: boolean;
  images: CatalogImage[];
  options: CatalogOption[];
  variants: CatalogVariant[];
  hasOrders: boolean;
};

function mapProduct(product: ProductWithRelations): CatalogProduct {
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    categoryId: product.categoryId,
    category: product.category,
    shortDescription: product.shortDescription,
    description: product.description,
    benefits: product.benefits,
    ingredients: product.ingredients,
    howToUse: product.howToUse,
    skinType: product.skinType,
    fragranceNotes: product.fragranceNotes,
    status: product.status,
    featured: product.featured,
    images: product.images.map((image) => ({
      id: image.id,
      url: image.url,
      alt: image.alt,
    })),
    options: product.options.map((option) => ({
      id: option.id,
      name: option.name,
      values: option.values.map((value) => ({ id: value.id, label: value.label })),
    })),
    variants: product.variants.map((variant) => ({
      id: variant.id,
      name: variant.name,
      sku: variant.sku,
      price: variant.price,
      compareAtPrice: variant.compareAtPrice,
      stock: variant.stock,
      lowStockThreshold: variant.lowStockThreshold,
      imageUrl: variant.imageUrl,
      isActive: variant.isActive,
      sortOrder: variant.sortOrder,
      optionValues: product.options.map((option) => {
        const entry = variant.optionValues.find(
          (optionValue) => optionValue.value.optionId === option.id,
        );
        return entry?.value.label ?? "";
      }),
      selections: variant.optionValues.map((entry) => ({
        optionId: entry.value.optionId,
        valueId: entry.valueId,
      })),
      orderCount: variant._count.orderItems,
    })),
    hasOrders: product.variants.some((variant) => variant._count.orderItems > 0),
  };
}

export async function listPublishedProducts(options?: {
  categorySlug?: string;
  featured?: boolean;
  limit?: number;
}) {
  const products = await prisma.product.findMany({
    where: {
      status: "PUBLISHED",
      ...(options?.categorySlug
        ? { category: { slug: options.categorySlug } }
        : {}),
      ...(options?.featured !== undefined ? { featured: options.featured } : {}),
    },
    include: productInclude,
    orderBy: [{ category: { sortOrder: "asc" } }, { createdAt: "asc" }],
    ...(options?.limit ? { take: options.limit } : {}),
  });
  return products.map(mapProduct);
}

export async function getPublishedProductBySlug(slug: string) {
  const product = await prisma.product.findFirst({
    where: { slug, status: "PUBLISHED" },
    include: productInclude,
  });
  return product ? mapProduct(product) : null;
}

export async function getCatalogProductForAdmin(id: string) {
  const product = await prisma.product.findUnique({
    where: { id },
    include: productInclude,
  });
  return product ? mapProduct(product) : null;
}

export async function getRelatedProducts(categoryId: string, excludeId: string, limit = 4) {
  const products = await prisma.product.findMany({
    where: { status: "PUBLISHED", categoryId, id: { not: excludeId } },
    include: productInclude,
    orderBy: { createdAt: "asc" },
    take: limit,
  });
  return products.map(mapProduct);
}

export type CatalogCategory = {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  productCount: number;
};

export async function listPublishedCategories(): Promise<CatalogCategory[]> {
  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      _count: { select: { products: { where: { status: "PUBLISHED" } } } },
    },
  });
  return categories.map((category) => ({
    id: category.id,
    name: category.name,
    slug: category.slug,
    description: category.description ?? "",
    imageUrl: category.imageUrl ?? "",
    productCount: category._count.products,
  }));
}

export async function getPublishedCategoryBySlug(slug: string): Promise<CatalogCategory | null> {
  const category = await prisma.category.findUnique({
    where: { slug },
    include: {
      _count: { select: { products: { where: { status: "PUBLISHED" } } } },
    },
  });
  if (!category) return null;
  return {
    id: category.id,
    name: category.name,
    slug: category.slug,
    description: category.description ?? "",
    imageUrl: category.imageUrl ?? "",
    productCount: category._count.products,
  };
}

export async function listCategoriesForAdmin() {
  return prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { products: true } } },
  });
}

export function getCheapestActiveVariant(product: CatalogProduct) {
  const active = product.variants.filter((variant) => variant.isActive);
  const pool = active.length > 0 ? active : product.variants;
  if (pool.length === 0) return null;
  return pool.reduce((cheapest, variant) =>
    variant.price < cheapest.price ? variant : cheapest,
  );
}

export function productCardSummary(product: CatalogProduct) {
  const cheapest = getCheapestActiveVariant(product);
  const active = product.variants.filter((variant) => variant.isActive);
  return {
    startingPrice: cheapest?.price ?? 0,
    compareAtPrice: cheapest?.compareAtPrice ?? null,
    hasMultiplePrices: new Set(active.map((variant) => variant.price)).size > 1,
    inStock: active.some((variant) => variant.stock > 0),
    primaryImage: product.images[0] ?? null,
  };
}

export async function getStorefrontCatalogMeta() {
  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      where: { status: "PUBLISHED" },
      select: { slug: true, updatedAt: true },
      orderBy: { createdAt: "asc" },
    }),
    prisma.category.findMany({
      select: { slug: true, updatedAt: true },
      orderBy: { sortOrder: "asc" },
    }),
  ]);
  return { products, categories };
}
