import { z } from "zod";

const optionalTrimmed = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((value) => value || undefined);

const emailField = z.string().trim().toLowerCase().email().max(254);

export const checkoutSchema = z.object({
  contactName: z.string().trim().min(2, "Please enter your full name.").max(120),
  contactEmail: emailField,
  contactPhone: z
    .string()
    .trim()
    .min(9, "Please enter a reachable phone number.")
    .max(24)
    .regex(/^[+0-9()\s-]+$/, "Please use digits, spaces, + or - for the phone number."),
  deliveryZoneId: z.string().trim().min(1, "Please choose your delivery area."),
  deliveryArea: z
    .string()
    .trim()
    .min(2, "Please enter your town, area or district.")
    .max(120),
  deliveryAddress: z
    .string()
    .trim()
    .min(2, "Please enter your street, building or landmark.")
    .max(240),
  deliveryLandmark: optionalTrimmed(160),
  customerNote: optionalTrimmed(600),
  marketingOptIn: z.boolean().default(false),
  requestKey: z.string().trim().min(8).max(100),
  items: z
    .array(
      z.object({
        variantId: z.string().trim().min(1),
        quantity: z.coerce.number().int().min(1).max(20),
      }),
    )
    .min(1, "Your bag is empty.")
    .max(40),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;

export const paymentSubmissionSchema = z.object({
  method: z.enum(["MTN_MOMO", "AIRTEL_MONEY"], {
    message: "Choose MTN MoMo or Airtel Money.",
  }),
  reference: z
    .string()
    .trim()
    .min(4, "Enter the transaction ID from your payment message.")
    .max(80)
    .regex(/^[A-Za-z0-9._\-\s]+$/, "Use letters, numbers, dots or dashes only."),
});

export const settingsSchema = z.object({
  supportEmail: emailField,
  supportPhone: z.string().trim().min(7).max(40),
  ownerAlertEmail: z
    .union([z.literal(""), emailField])
    .optional()
    .transform((value) => value || ""),
  freeDeliveryThreshold: z
    .union([z.literal(""), z.coerce.number().int().min(0).max(1_000_000_000)])
    .optional()
    .transform((value) => (value === "" || value === undefined ? null : value)),
  mtnInstructions: z
    .string()
    .trim()
    .min(10, "Add instructions customers can follow for MTN MoMo.")
    .max(1200),
  airtelInstructions: z
    .string()
    .trim()
    .min(10, "Add instructions customers can follow for Airtel Money.")
    .max(1200),
});

export const deliveryZoneSchema = z.object({
  id: z.string().trim().optional(),
  name: z.string().trim().min(2, "Zone name is required.").max(80),
  fee: z.coerce.number().int().min(0, "Fee cannot be negative.").max(50_000_000),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  isActive: z.boolean().default(true),
});

const moneyField = z.coerce
  .number()
  .int("Use a whole number of shillings.")
  .min(1, "Price must be at least UGX 1.")
  .max(1_000_000_000);

const compareAtField = z
  .union([z.literal(""), z.coerce.number().int().min(0).max(1_000_000_000)])
  .optional()
  .transform((value) => (value === "" || value === undefined ? null : value));

export const productPayloadSchema = z.object({
  id: z.string().trim().optional(),
  name: z.string().trim().min(2, "Product name is required.").max(140),
  slug: z
    .string()
    .trim()
    .min(2, "Product slug is required.")
    .max(160)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug may contain lowercase letters, numbers and dashes."),
  categoryId: z.string().trim().min(1, "Choose a category."),
  shortDescription: z.string().trim().min(10, "Add a short description.").max(220),
  description: z.string().trim().min(30, "Add a fuller description.").max(5000),
  benefits: z
    .array(z.string().trim().min(1).max(120))
    .max(8, "Keep it to eight benefits or fewer.")
    .default([]),
  ingredients: z.string().trim().max(4000).optional().default(""),
  howToUse: z.string().trim().max(2000).optional().default(""),
  skinType: z.string().trim().max(240).optional().default(""),
  fragranceNotes: z.string().trim().max(1000).optional().default(""),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).default("DRAFT"),
  featured: z.boolean().default(false),
  images: z
    .array(
      z.object({
        url: z
          .string()
          .trim()
          .min(1, "Image URL is missing.")
          .refine(
            (value) => value.startsWith("/") || value.startsWith("https://"),
            "Image must be an uploaded path or an https URL.",
          ),
        alt: z.string().trim().max(200).default(""),
      }),
    )
    .min(1, "Add at least one product image.")
    .max(8, "You can add up to eight images."),
  optionGroups: z
    .array(
      z.object({
        name: z.string().trim().min(1, "Option name is required.").max(40),
        values: z
          .array(z.string().trim().min(1, "Option value cannot be empty.").max(50))
          .min(1, "Add at least one option value.")
          .max(12),
      }),
    )
    .max(2, "A product can have up to two option types."),
  variants: z
    .array(
      z.object({
        id: z.string().trim().optional(),
        options: z.array(z.string().trim()).max(2),
        sku: z.string().trim().max(64).optional().default(""),
        price: moneyField,
        compareAtPrice: compareAtField,
        stock: z.coerce.number().int().min(0, "Stock cannot be negative.").max(1_000_000),
        lowStockThreshold: z.coerce.number().int().min(0).max(100_000).default(5),
        imageUrl: z
          .union([
            z.literal(""),
            z
              .string()
              .trim()
              .refine(
                (value) => value.startsWith("/") || value.startsWith("https://"),
                "Variant image must be an uploaded path or an https URL.",
              ),
          ])
          .optional()
          .transform((value) => value || undefined),
      }),
    )
    .min(1, "Add at least one variant."),
});

export type ProductPayload = z.infer<typeof productPayloadSchema>;

export const newsletterSchema = z.object({
  email: emailField,
});

export function getFirstIssue(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Please check the details and try again.";
}

export function validateProductStructure(payload: ProductPayload): string | null {
  const groupNames = new Set<string>();
  for (const group of payload.optionGroups) {
    const key = group.name.toLowerCase();
    if (groupNames.has(key)) return "Option group names must be unique.";
    groupNames.add(key);
    const values = group.values.map((value) => value.toLowerCase());
    if (new Set(values).size !== values.length) {
      return `Option values for “${group.name}” must be unique.`;
    }
  }

  let expectedCombinations = 1;
  for (const group of payload.optionGroups) expectedCombinations *= group.values.length;
  if (payload.optionGroups.length === 0) expectedCombinations = 1;

  if (payload.variants.length !== expectedCombinations) {
    return "The variant combinations do not match the option values. Rebuild the variants before saving.";
  }

  const seenCombinations = new Set<string>();
  const seenSkus = new Set<string>();

  for (const variant of payload.variants) {
    if (variant.options.length !== payload.optionGroups.length) {
      return "Each variant must have exactly one value for every option group.";
    }
    for (const [index, label] of variant.options.entries()) {
      const group = payload.optionGroups[index];
      if (!group?.values.includes(label)) {
        return `Variant option “${label}” does not exist in its option group.`;
      }
    }
    const key = variant.options.join("|||").toLowerCase();
    if (seenCombinations.has(key)) return "Duplicate variant combination found.";
    seenCombinations.add(key);

    if (variant.sku) {
      const sku = variant.sku.toLowerCase();
      if (seenSkus.has(sku)) return "Each variant SKU must be unique.";
      seenSkus.add(sku);
    }
    if (variant.compareAtPrice !== null && variant.compareAtPrice <= variant.price) {
      return "Compare-at price must be higher than the selling price.";
    }
  }
  return null;
}
