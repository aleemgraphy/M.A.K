import "server-only";
import { prisma } from "./prisma";
import {
  getFirstIssue,
  productPayloadSchema,
  validateProductStructure,
} from "./validation";

export type SaveProductResult =
  | { ok: true; productId: string; slug: string }
  | { ok: false; error: string };

function normaliseOptionGroups(
  groups: { name: string; values: string[] }[],
) {
  return groups.map((group) => ({ name: group.name, values: [...group.values] }));
}

export async function saveProduct(rawInput: unknown): Promise<SaveProductResult> {
  const parsed = productPayloadSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, error: getFirstIssue(parsed.error) };
  }
  const data = parsed.data;
  const structureError = validateProductStructure(data);
  if (structureError) return { ok: false, error: structureError };

  try {
    const [category, existing] = await Promise.all([
      prisma.category.findUnique({ where: { id: data.categoryId }, select: { id: true } }),
      data.id
        ? prisma.product.findUnique({
            where: { id: data.id },
            include: {
              options: { include: { values: true } },
              variants: {
                include: { _count: { select: { orderItems: true } } },
              },
            },
          })
        : Promise.resolve(null),
    ]);

    if (!category) return { ok: false, error: "Choose a valid category." };
    if (data.id && !existing) return { ok: false, error: "That product no longer exists." };

    const slugConflict = await prisma.product.findFirst({
      where: { slug: data.slug, ...(existing ? { id: { not: existing.id } } : {}) },
      select: { id: true },
    });
    if (slugConflict) {
      return { ok: false, error: "That product slug is already in use. Choose a different one." };
    }

    const skuValues = data.variants.map((variant) => variant.sku.trim()).filter(Boolean);
    if (skuValues.length > 0) {
      const skuConflict = await prisma.productVariant.findFirst({
        where: {
          sku: { in: skuValues },
          ...(existing ? { productId: { not: existing.id } } : {}),
        },
        select: { sku: true },
      });
      if (skuConflict) {
        return {
          ok: false,
          error: `SKU “${skuConflict.sku}” is already used by another product.`,
        };
      }
    }

    const existingHasOrders =
      existing?.variants.some((variant) => variant._count.orderItems > 0) ?? false;

    if (existing && existingHasOrders) {
      const existingGroups = existing.options
        .slice()
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((group) => ({
          name: group.name,
          values: group.values
            .slice()
            .sort((a, b) => a.sortOrder - b.sortOrder)
            .map((value) => value.label),
        }));
      const sameStructure =
        JSON.stringify(existingGroups) ===
        JSON.stringify(normaliseOptionGroups(data.optionGroups));

      if (!sameStructure) {
        return {
          ok: false,
          error:
            "This product already has orders, so its option structure cannot be changed. You can edit prices, stock, images and descriptions, or create a new product.",
        };
      }

      const existingIds = existing.variants.map((variant) => variant.id).sort();
      const payloadIds = data.variants
        .map((variant) => variant.id ?? "")
        .filter(Boolean)
        .sort();
      if (
        data.variants.length !== existing.variants.length ||
        payloadIds.length !== data.variants.length ||
        JSON.stringify(existingIds) !== JSON.stringify(payloadIds)
      ) {
        return {
          ok: false,
          error:
            "This product already has orders, so variants cannot be added or removed. Edit the existing variants instead.",
        };
      }

      for (const variant of data.variants) {
        const existingVariant = existing.variants.find((candidate) => candidate.id === variant.id);
        const nextName = variant.options.join(" / ") || "Default";
        if (!existingVariant || existingVariant.name !== nextName) {
          return {
            ok: false,
            error: "The variant option structure cannot be changed after orders exist.",
          };
        }
      }

      const productId = await prisma.$transaction(async (tx) => {
        await tx.product.update({
          where: { id: existing.id },
          data: {
            name: data.name,
            slug: data.slug,
            categoryId: data.categoryId,
            shortDescription: data.shortDescription,
            description: data.description,
            benefits: data.benefits,
            ingredients: data.ingredients || null,
            howToUse: data.howToUse || null,
            skinType: data.skinType || null,
            fragranceNotes: data.fragranceNotes || null,
            status: data.status,
            featured: data.featured,
          },
        });
        await tx.productImage.deleteMany({ where: { productId: existing.id } });
        await tx.productImage.createMany({
          data: data.images.map((image, index) => ({
            productId: existing.id,
            url: image.url,
            alt: image.alt ?? "",
            sortOrder: index,
          })),
        });
        for (const [index, variant] of data.variants.entries()) {
          await tx.productVariant.update({
            where: { id: variant.id as string },
            data: {
              sku: variant.sku.trim() || null,
              price: variant.price,
              compareAtPrice: variant.compareAtPrice,
              stock: variant.stock,
              lowStockThreshold: variant.lowStockThreshold,
              imageUrl: variant.imageUrl ?? null,
              sortOrder: index,
            },
          });
        }
        return existing.id;
      });

      return { ok: true, productId, slug: data.slug };
    }

    const productId = await prisma.$transaction(async (tx) => {
      const base = {
        name: data.name,
        slug: data.slug,
        categoryId: data.categoryId,
        shortDescription: data.shortDescription,
        description: data.description,
        benefits: data.benefits,
        ingredients: data.ingredients || null,
        howToUse: data.howToUse || null,
        skinType: data.skinType || null,
        fragranceNotes: data.fragranceNotes || null,
        status: data.status,
        featured: data.featured,
      };

      let id: string;
      if (existing) {
        await tx.productVariant.deleteMany({ where: { productId: existing.id } });
        await tx.productOption.deleteMany({ where: { productId: existing.id } });
        await tx.productImage.deleteMany({ where: { productId: existing.id } });
        await tx.product.update({ where: { id: existing.id }, data: base });
        id = existing.id;
      } else {
        const created = await tx.product.create({ data: base });
        id = created.id;
      }

      await tx.productImage.createMany({
        data: data.images.map((image, index) => ({
          productId: id,
          url: image.url,
          alt: image.alt ?? "",
          sortOrder: index,
        })),
      });

      const optionLookup = new Map<string, Map<string, string>>();
      for (const [groupIndex, group] of data.optionGroups.entries()) {
        const createdOption = await tx.productOption.create({
          data: {
            productId: id,
            name: group.name,
            sortOrder: groupIndex,
            values: {
              create: group.values.map((label, valueIndex) => ({
                label,
                sortOrder: valueIndex,
              })),
            },
          },
          include: { values: true },
        });
        optionLookup.set(
          group.name,
          new Map(createdOption.values.map((value) => [value.label, value.id])),
        );
      }

      for (const [variantIndex, variant] of data.variants.entries()) {
        const valueIds = variant.options.map((label, optionIndex) => {
          const group = data.optionGroups[optionIndex];
          const valueId = group
            ? optionLookup.get(group.name)?.get(label)
            : undefined;
          if (!valueId) {
            throw new Error("Variant option value could not be matched.");
          }
          return valueId;
        });

        await tx.productVariant.create({
          data: {
            productId: id,
            name: variant.options.join(" / ") || "Default",
            sku: variant.sku.trim() || null,
            price: variant.price,
            compareAtPrice: variant.compareAtPrice,
            stock: variant.stock,
            lowStockThreshold: variant.lowStockThreshold,
            imageUrl: variant.imageUrl ?? null,
            sortOrder: variantIndex,
            isActive: true,
            optionValues: {
              create: valueIds.map((valueId) => ({ valueId })),
            },
          },
        });
      }

      return id;
    });

    return { ok: true, productId, slug: data.slug };
  } catch (error) {
    console.error("saveProduct failed", error);
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: unknown }).code === "P2002"
    ) {
      return {
        ok: false,
        error: "That slug or SKU is already in use. Check the values and try again.",
      };
    }
    return { ok: false, error: "We could not save the product. Please try again." };
  }
}

export async function archiveProduct(productId: string) {
  const existing = await prisma.product.findUnique({
    where: { id: productId },
    select: { id: true },
  });
  if (!existing) return { ok: false as const, error: "Product not found." };
  await prisma.product.update({
    where: { id: productId },
    data: { status: "ARCHIVED" },
  });
  return { ok: true as const, productId };
}
