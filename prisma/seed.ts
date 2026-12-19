import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import {
  categorySeed,
  deliveryZonesSeed,
  products,
  settingsSeed,
} from "./catalog-data";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is required to seed the database.");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

const categoryCodes: Record<string, string> = {
  "body-care": "BC",
  "skin-care": "SC",
  fragrances: "FR",
};

async function main() {
  for (const category of categorySeed) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      create: category,
      update: {
        name: category.name,
        description: category.description,
        imageUrl: category.imageUrl,
        sortOrder: category.sortOrder,
      },
    });
  }

  const categories = await prisma.category.findMany();
  const categoryBySlug = new Map(categories.map((category) => [category.slug, category]));

  await prisma.storeSettings.upsert({
    where: { id: settingsSeed.id },
    create: settingsSeed,
    update: {
      supportEmail: settingsSeed.supportEmail,
      supportPhone: settingsSeed.supportPhone,
      ownerAlertEmail: settingsSeed.ownerAlertEmail,
      freeDeliveryThreshold: settingsSeed.freeDeliveryThreshold,
      mtnInstructions: settingsSeed.mtnInstructions,
      airtelInstructions: settingsSeed.airtelInstructions,
    },
  });

  for (const zone of deliveryZonesSeed) {
    const existing = await prisma.deliveryZone.findFirst({ where: { name: zone.name } });
    if (existing) {
      await prisma.deliveryZone.update({
        where: { id: existing.id },
        data: { fee: zone.fee, sortOrder: zone.sortOrder, isActive: true },
      });
    } else {
      await prisma.deliveryZone.create({ data: zone });
    }
  }

  let seededProducts = 0;
  let skippedProducts = 0;

  for (const [productIndex, item] of products.entries()) {
    const category = categoryBySlug.get(item.categorySlug);
    if (!category) {
      throw new Error(`Unknown category slug: ${item.categorySlug}`);
    }

    const existing = await prisma.product.findUnique({
      where: { slug: item.slug },
      include: {
        variants: { include: { _count: { select: { orderItems: true } } } },
      },
    });

    const hasOrders = existing?.variants.some((variant) => variant._count.orderItems > 0);
    if (existing && hasOrders) {
      skippedProducts += 1;
      continue;
    }

    if (existing) {
      await prisma.product.delete({ where: { id: existing.id } });
    }

    const created = await prisma.product.create({
      data: {
        name: item.name,
        slug: item.slug,
        categoryId: category.id,
        shortDescription: item.shortDescription,
        description: item.description,
        benefits: item.benefits,
        ingredients: item.ingredients,
        howToUse: item.howToUse,
        skinType: item.skinType,
        fragranceNotes: item.fragranceNotes,
        status: item.status,
        featured: item.featured,
        images: {
          create: [{ url: item.imageUrl, alt: item.imageAlt, sortOrder: 0 }],
        },
        options: {
          create: item.optionGroups.map((group, optionIndex) => ({
            name: group.name,
            sortOrder: optionIndex,
            values: {
              create: group.values.map((label, valueIndex) => ({
                label,
                sortOrder: valueIndex,
              })),
            },
          })),
        },
      },
      include: {
        options: { include: { values: true } },
      },
    });

    const optionByName = new Map(created.options.map((option) => [option.name, option]));
    const categoryCode = categoryCodes[item.categorySlug];
    const productCode = String(productIndex + 1).padStart(2, "0");

    for (const [variantIndex, variant] of item.variants.entries()) {
      const valueIds = variant.options.map((label, optionIndex) => {
        const group = item.optionGroups[optionIndex];
        const option = group ? optionByName.get(group.name) : undefined;
        const value = option?.values.find((candidate) => candidate.label === label);
        if (!value) {
          throw new Error(`Missing option value ${label} for ${item.slug}`);
        }
        return value.id;
      });

      await prisma.productVariant.create({
        data: {
          productId: created.id,
          name: variant.options.join(" / ") || "Default",
          sku: `MAK-${categoryCode}-${productCode}-${String(variantIndex + 1).padStart(2, "0")}`,
          price: variant.price,
          compareAtPrice: variant.compareAtPrice,
          stock: variant.stock,
          lowStockThreshold: variant.lowStockThreshold ?? 5,
          imageUrl: variant.imageUrl,
          sortOrder: variantIndex,
          optionValues: {
            create: valueIds.map((valueId) => ({ valueId })),
          },
        },
      });
    }

    seededProducts += 1;
  }

  const [published, drafts, variants] = await Promise.all([
    prisma.product.count({ where: { status: "PUBLISHED" } }),
    prisma.product.count({ where: { status: "DRAFT" } }),
    prisma.productVariant.count(),
  ]);

  console.log(
    `Seeded ${seededProducts} products (${skippedProducts} skipped because they have orders). ${published} published, ${drafts} draft, ${variants} variants.`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
