import type { ProductStatus } from "../src/generated/prisma/enums";

type SizeRow = {
  label: string;
  price: number;
  stock: number;
  compareAtPrice?: number;
  lowStockThreshold?: number;
  imageUrl?: string;
};

export type SeedVariant = {
  options: string[];
  price: number;
  stock: number;
  compareAtPrice?: number;
  lowStockThreshold?: number;
  imageUrl?: string;
};

export type SeedProduct = {
  name: string;
  slug: string;
  categorySlug: "body-care" | "skin-care" | "fragrances";
  shortDescription: string;
  description: string;
  benefits: string[];
  ingredients: string;
  howToUse: string;
  skinType?: string;
  fragranceNotes?: string;
  status: ProductStatus;
  featured: boolean;
  imageUrl: string;
  imageAlt: string;
  optionGroups: { name: string; values: string[] }[];
  variants: SeedVariant[];
};

function sizes(rows: SizeRow[]): Pick<SeedProduct, "optionGroups" | "variants"> {
  return {
    optionGroups: [{ name: "Size", values: rows.map((row) => row.label) }],
    variants: rows.map((row) => ({
      options: [row.label],
      price: row.price,
      stock: row.stock,
      compareAtPrice: row.compareAtPrice,
      lowStockThreshold: row.lowStockThreshold,
      imageUrl: row.imageUrl,
    })),
  };
}

export const categorySeed = [
  {
    name: "Body Care",
    slug: "body-care",
    description:
      "From whipped butters to glow oils — everyday rituals for soft, nourished, glowing skin.",
    imageUrl: "/images/products/shea-silk-whipped-body-butter.jpg",
    sortOrder: 1,
  },
  {
    name: "Skin Care",
    slug: "skin-care",
    description:
      "Considered formulas for a calm, hydrated, lit-from-within complexion.",
    imageUrl: "/images/products/glass-glow-vitamin-c-serum.jpg",
    sortOrder: 2,
  },
  {
    name: "Fragrances",
    slug: "fragrances",
    description:
      "Layered stories in scent — soft florals, warm ambers, and a little after-dark magic.",
    imageUrl: "/images/products/kampala-nights-eau-de-parfum.jpg",
    sortOrder: 3,
  },
] as const;

const imageAlt = (name: string) =>
  `M.A.K ${name} product photograph — placeholder stock image`;

export const products: SeedProduct[] = [
  {
    name: "Shea Silk Whipped Body Butter",
    slug: "shea-silk-whipped-body-butter",
    categorySlug: "body-care",
    shortDescription: "Whipped shea butter that melts into skin for lasting softness.",
    description:
      "A cushiony body butter blended with raw shea and cocoa butters to comfort dry skin and seal in moisture. It absorbs cleanly, leaving behind a soft, powdery vanilla trail.",
    benefits: [
      "Up to 48-hour moisture",
      "Softens elbows, knees & heels",
      "Rich, non-greasy finish",
    ],
    ingredients:
      "Butyrospermum Parkii (Shea) Butter, Theobroma Cacao (Cocoa) Seed Butter, Prunus Amygdalus Dulcis (Sweet Almond) Oil, Tocopherol (Vitamin E), Vanilla Planifolia Fruit Extract, Parfum.",
    howToUse:
      "Scoop a pea-sized amount and massage into warm, damp skin after showering. Reapply to rough patches as needed.",
    skinType: "Dry, very dry and mature skin",
    fragranceNotes: "Warm vanilla, soft cocoa.",
    status: "PUBLISHED",
    featured: true,
    imageUrl: "/images/products/shea-silk-whipped-body-butter.jpg",
    imageAlt: imageAlt("Shea Silk Whipped Body Butter"),
    ...sizes([
      { label: "150 g", price: 32000, stock: 18 },
      { label: "250 g", price: 48000, compareAtPrice: 55000, stock: 11 },
    ]),
  },
  {
    name: "Cocoa Veil Body Cream",
    slug: "cocoa-veil-body-cream",
    categorySlug: "body-care",
    shortDescription: "A light, velvety daily cream for soft, comfortable skin.",
    description:
      "A fast-absorbing body cream with cocoa butter, glycerin and oat extract that cushions thirsty skin without a heavy feel. The subtle cocoa-vanilla scent makes everyday moisturising feel like a small ritual.",
    benefits: [
      "Daily lightweight hydration",
      "Helps smooth dry patches",
      "Layer-friendly under sunscreen or perfume",
    ],
    ingredients:
      "Aqua, Glycerin, Theobroma Cacao Seed Butter, Avena Sativa (Oat) Kernel Extract, Cetearyl Alcohol, Butyrospermum Parkii Butter, Tocopheryl Acetate, Parfum.",
    howToUse:
      "Smooth over clean skin morning and night. Massage in upward strokes until absorbed.",
    skinType: "Normal to dry skin",
    fragranceNotes: "Milk chocolate, warm vanilla.",
    status: "PUBLISHED",
    featured: false,
    imageUrl: "/images/products/cocoa-veil-body-cream.jpg",
    imageAlt: imageAlt("Cocoa Veil Body Cream"),
    ...sizes([
      { label: "200 ml", price: 34000, stock: 22 },
      { label: "400 ml", price: 52000, stock: 9 },
    ]),
  },
  {
    name: "Hibiscus Glow Body Oil",
    slug: "hibiscus-glow-body-oil",
    categorySlug: "body-care",
    shortDescription: "A silky botanical body oil with a soft-focus glow.",
    description:
      "A lightweight blend of hibiscus-seed, jojoba and sweet almond oils that glides over skin and leaves a dewy, never-sticky finish. Choose your size and your mood.",
    benefits: [
      "Leaves a dewy, soft-focus glow",
      "Locks in moisture after showering",
      "Layers over lotion or wears beautifully alone",
    ],
    ingredients:
      "Jojoba Seed Oil, Sweet Almond Oil, Hibiscus Sabdariffa Seed Oil, Sunflower Seed Oil, Tocopherol, Parfum.",
    howToUse:
      "Warm 2–3 pumps between palms and massage into damp skin. For extra glow, press a few drops over shoulders and shins.",
    skinType: "All skin types, especially dry skin",
    fragranceNotes:
      "Hibiscus Bloom: fresh petals and soft musk. Vanilla Amber: warm vanilla, amber and tonka.",
    status: "PUBLISHED",
    featured: true,
    imageUrl: "/images/products/hibiscus-glow-body-oil.jpg",
    imageAlt: imageAlt("Hibiscus Glow Body Oil"),
    optionGroups: [
      { name: "Size", values: ["100 ml", "200 ml"] },
      { name: "Scent", values: ["Hibiscus Bloom", "Vanilla Amber"] },
    ],
    variants: [
      { options: ["100 ml", "Hibiscus Bloom"], price: 58000, stock: 14 },
      {
        options: ["200 ml", "Hibiscus Bloom"],
        price: 88000,
        compareAtPrice: 98000,
        stock: 8,
      },
      { options: ["100 ml", "Vanilla Amber"], price: 58000, stock: 12 },
      {
        options: ["200 ml", "Vanilla Amber"],
        price: 88000,
        compareAtPrice: 98000,
        stock: 5,
      },
    ],
  },
  {
    name: "Amber & Oud Body Wash",
    slug: "amber-oud-body-wash",
    categorySlug: "body-care",
    shortDescription: "A sulphate-free body wash that cleanses without the squeak.",
    description:
      "A creamy, low-foam body cleanser with gentle coconut-derived surfactants and a warm amber-oud accord. Skin feels clean, soft and quietly perfumed.",
    benefits: [
      "Gentle sulphate-free cleanse",
      "Leaves skin soft, not stripped",
      "Warm, unisex scent",
    ],
    ingredients:
      "Aqua, Cocamidopropyl Betaine, Decyl Glucoside, Glycerin, Coco-Glucoside, Aloe Barbadensis Leaf Juice, Parfum, Sodium Benzoate.",
    howToUse:
      "Apply a small amount to wet skin or a soft cloth, lather, then rinse thoroughly. Follow with body oil or cream.",
    skinType: "All skin types",
    fragranceNotes: "Amber, oud, a whisper of bergamot.",
    status: "PUBLISHED",
    featured: false,
    imageUrl: "/images/products/amber-oud-body-wash.jpg",
    imageAlt: imageAlt("Amber & Oud Body Wash"),
    ...sizes([
      { label: "250 ml", price: 36000, stock: 20 },
      { label: "500 ml", price: 58000, stock: 10 },
    ]),
  },
  {
    name: "Café Rose Body Polish",
    slug: "cafe-rose-body-polish",
    categorySlug: "body-care",
    shortDescription: "A sugar-soft polishing treat with coffee and rose.",
    description:
      "Fine sugar and coffee grounds buff away dry patches while a blend of rosehip and almond oils leaves skin supple and luminous. The rose-coffee scent is cosy, never sweet.",
    benefits: [
      "Gently exfoliates",
      "Leaves a satin finish",
      "Softens rough knees and elbows",
    ],
    ingredients:
      "Sucrose, Coffea Arabica Seed Powder, Prunus Amygdalus Dulcis Oil, Rosa Canina Fruit Oil, Glycerin, Tocopherol, Parfum.",
    howToUse:
      "Scoop a small amount onto damp skin and massage in gentle circles. Rinse well. Use twice weekly.",
    skinType: "All skin types, except irritated or broken skin",
    fragranceNotes: "Roasted coffee, rose petals.",
    status: "PUBLISHED",
    featured: false,
    imageUrl: "/images/products/cafe-rose-body-polish.jpg",
    imageAlt: imageAlt("Café Rose Body Polish"),
    ...sizes([
      { label: "200 g", price: 38000, stock: 16 },
      { label: "350 g", price: 56000, stock: 7 },
    ]),
  },
  {
    name: "Oat Milk Comfort Lotion",
    slug: "oat-milk-comfort-lotion",
    categorySlug: "body-care",
    shortDescription: "Everyday comfort for sensitive-feeling skin.",
    description:
      "A gentle lotion with oat milk, glycerin and ceramide-supporting lipids to calm tightness and deliver featherlight hydration. No fragrance, just soft skin.",
    benefits: ["Fragrance-free", "Calms dry, tight-feeling skin", "Light enough for daily use"],
    ingredients:
      "Aqua, Glycerin, Avena Sativa Kernel Extract, Butyrospermum Parkii Butter, Ceramide NP, Sodium Hyaluronate, Tocopherol.",
    howToUse: "Apply generously after bathing, morning and evening.",
    skinType: "Sensitive, normal to dry skin",
    fragranceNotes: "Fragrance free.",
    status: "PUBLISHED",
    featured: true,
    imageUrl: "/images/products/oat-milk-comfort-lotion.jpg",
    imageAlt: imageAlt("Oat Milk Comfort Lotion"),
    ...sizes([
      { label: "250 ml", price: 30000, stock: 30 },
      { label: "400 ml", price: 44000, stock: 15 },
    ]),
  },
  {
    name: "Coconut & Shea Body Oil",
    slug: "coconut-shea-body-oil",
    categorySlug: "body-care",
    shortDescription: "A simple comfort blend for skin that drinks it in.",
    description:
      "A minimal oil blend of fractionated coconut and shea oils that softens, seals in moisture and adds a natural sheen. Unscented and dependable.",
    benefits: ["Non-sticky satin finish", "Seals in moisture", "Simple, considered formula"],
    ingredients:
      "Caprylic/Capric Triglyceride, Hydrogenated Ethylhexyl Olivate, Butyrospermum Parkii Butter Extract, Cocos Nucifera Oil, Tocopherol, Bisabolol.",
    howToUse:
      "Massage a few drops into damp skin after showering. Also lovely on cuticles.",
    skinType: "Dry and sensitive skin",
    fragranceNotes: "Unscented.",
    status: "PUBLISHED",
    featured: false,
    imageUrl: "/images/products/coconut-shea-body-oil.jpg",
    imageAlt: imageAlt("Coconut & Shea Body Oil"),
    ...sizes([
      { label: "100 ml", price: 52000, stock: 13 },
      { label: "200 ml", price: 82000, stock: 6 },
    ]),
  },
  {
    name: "Mango Glow Body Oil",
    slug: "mango-glow-body-oil",
    categorySlug: "body-care",
    shortDescription: "A sunny, fast-absorbing oil for shoulders, legs and everything after.",
    description:
      "A glow-loving blend of mango seed butter, marula oil and squalane that leaves skin luminous and soft with a juicy mango-vanilla scent. Rich but never greasy.",
    benefits: ["Instant glass-skin glow", "Helps soften dry skin", "Tropical mango aroma"],
    ingredients:
      "Mangifera Indica Seed Butter, Sclerocarya Birrea Seed Oil, Squalane, Helianthus Annuus Seed Oil, Tocopherol, Parfum.",
    howToUse:
      "Massage into damp skin after showering. Add a drop to body lotion for extra glow.",
    skinType: "Normal to dry skin",
    fragranceNotes: "Ripe mango, vanilla, soft musk.",
    status: "PUBLISHED",
    featured: false,
    imageUrl: "/images/products/mango-glow-body-oil.jpg",
    imageAlt: imageAlt("Mango Glow Body Oil"),
    ...sizes([
      { label: "100 ml", price: 48000, stock: 20 },
      { label: "200 ml", price: 78000, stock: 9 },
    ]),
  },
  {
    name: "Glass Glow Vitamin C Serum",
    slug: "glass-glow-vitamin-c-serum",
    categorySlug: "skin-care",
    shortDescription: "A brightening daily serum for a fresh, even-looking glow.",
    description:
      "A stable vitamin C derivative pairs with ferulic acid and humectants to help tone down dullness while keeping skin comfortably hydrated. The weightless gel-serum layers beautifully under moisturiser and SPF.",
    benefits: [
      "Helps brighten dull-looking skin",
      "Weightless hydration",
      "Supports a smoother-looking texture",
    ],
    ingredients:
      "Aqua, 3-O-Ethyl Ascorbic Acid, Propanediol, Glycerin, Ferulic Acid, Sodium Hyaluronate, Panthenol, Tocopherol.",
    howToUse:
      "Apply 4–5 drops to clean, dry skin in the morning before moisturiser and sunscreen.",
    skinType: "All skin types, especially dull or uneven-looking skin",
    fragranceNotes: "Fragrance free.",
    status: "PUBLISHED",
    featured: true,
    imageUrl: "/images/products/glass-glow-vitamin-c-serum.jpg",
    imageAlt: imageAlt("Glass Glow Vitamin C Serum"),
    ...sizes([
      { label: "30 ml", price: 72000, stock: 4 },
      { label: "50 ml", price: 105000, compareAtPrice: 115000, stock: 10 },
    ]),
  },
  {
    name: "Marula Renewal Face Oil",
    slug: "marula-renewal-face-oil",
    categorySlug: "skin-care",
    shortDescription: "A nightly botanical oil for supple, rested-looking skin.",
    description:
      "Marula, rosehip and squalane oils replenish moisture while a touch of bisabolol helps soothe the look of tightness. The silky dry-touch oil sinks in overnight.",
    benefits: [
      "Nourishes without heaviness",
      "Softens the look of dry lines",
      "A calm night-time ritual",
    ],
    ingredients:
      "Sclerocarya Birrea Seed Oil, Rosa Canina Fruit Oil, Squalane, Tocopherol, Bisabolol, Helianthus Annuus Seed Oil.",
    howToUse:
      "Warm 3–4 drops between palms and press into clean skin at night as your last skincare step.",
    skinType: "Dry, normal and mature skin",
    fragranceNotes: "Subtle nutty rosehip.",
    status: "PUBLISHED",
    featured: false,
    imageUrl: "/images/products/marula-renewal-face-oil.jpg",
    imageAlt: imageAlt("Marula Renewal Face Oil"),
    ...sizes([
      { label: "30 ml", price: 85000, stock: 9 },
      { label: "50 ml", price: 125000, stock: 5 },
    ]),
  },
  {
    name: "Rosewater Dew Toner",
    slug: "rosewater-dew-toner",
    categorySlug: "skin-care",
    shortDescription: "A refreshing rosewater mist that rebalances and hydrates.",
    description:
      "Steam-distilled rose water and glycerin give skin a soft, dewy drink after cleansing. Use it as a daily toner, a post-cleanse mist or a quick afternoon reset.",
    benefits: ["Alcohol-free and cooling", "Preps skin for serum", "Can be used over makeup"],
    ingredients:
      "Rosa Damascena Flower Water, Glycerin, Panthenol, Sodium Hyaluronate, Sodium Benzoate, Potassium Sorbate.",
    howToUse:
      "Spritz onto clean skin morning and night, then press in gently. Follow with serum.",
    skinType: "All skin types, including sensitive-feeling skin",
    fragranceNotes: "Fresh rose petals.",
    status: "PUBLISHED",
    featured: false,
    imageUrl: "/images/products/rosewater-dew-toner.jpg",
    imageAlt: imageAlt("Rosewater Dew Toner"),
    ...sizes([
      { label: "100 ml", price: 42000, stock: 24 },
      { label: "200 ml", price: 62000, stock: 14 },
    ]),
  },
  {
    name: "Ceramide Cloud Moisturiser",
    slug: "ceramide-cloud-moisturiser",
    categorySlug: "skin-care",
    shortDescription: "A pillowy barrier cream for comfortably hydrated skin.",
    description:
      "A cushiony moisturiser with ceramides, squalane and glycerin that helps reinforce the skin barrier and lock in hydration without a heavy finish. It makes a beautiful morning or night cream.",
    benefits: ["Supports the skin barrier", "Soft, bouncy finish", "Layers well over serums"],
    ingredients:
      "Aqua, Glycerin, Squalane, Ceramide NP, Cetearyl Olivate, Sorbitan Olivate, Sodium Hyaluronate, Bisabolol, Tocopherol.",
    howToUse:
      "Smooth a pearl-sized amount over face and neck after serum. Use morning and/or night.",
    skinType: "Normal, dry and barrier-compromised skin",
    fragranceNotes: "Fragrance free.",
    status: "PUBLISHED",
    featured: true,
    imageUrl: "/images/products/ceramide-cloud-moisturiser.jpg",
    imageAlt: imageAlt("Ceramide Cloud Moisturiser"),
    ...sizes([
      { label: "50 ml", price: 58000, stock: 16 },
      { label: "100 ml", price: 92000, stock: 8 },
    ]),
  },
  {
    name: "Papaya Enzyme Gel Cleanser",
    slug: "papaya-enzyme-gel-cleanser",
    categorySlug: "skin-care",
    shortDescription: "A fresh gel cleanser that clarifies without stripping.",
    description:
      "Papaya enzymes and gentle amino-acid cleansers lift away makeup, oil and everyday grime while leaving skin soft, not tight. A clear, light gel that rinses clean.",
    benefits: ["Dissolves daily buildup", "Gentle enough for daily use", "Leaves skin comfortable"],
    ingredients:
      "Aqua, Coco-Glucoside, Glycerin, Carica Papaya Fruit Extract, Sodium Cocoyl Isethionate, Panthenol, Sodium Benzoate.",
    howToUse:
      "Massage a small amount onto damp skin, add water to emulsify and rinse well. Follow with toner.",
    skinType: "Normal, oily and combination skin",
    fragranceNotes: "Fresh papaya, light and clean.",
    status: "PUBLISHED",
    featured: false,
    imageUrl: "/images/products/papaya-enzyme-gel-cleanser.jpg",
    imageAlt: imageAlt("Papaya Enzyme Gel Cleanser"),
    ...sizes([
      { label: "100 ml", price: 39000, stock: 18 },
      { label: "200 ml", price: 58000, stock: 8 },
    ]),
  },
  {
    name: "Niacinamide Night Drops",
    slug: "niacinamide-night-drops",
    categorySlug: "skin-care",
    shortDescription: "An overnight serum for clearer-looking, more balanced skin.",
    description:
      "Niacinamide, zinc and hyaluronic acid help refine the look of pores and cushion skin through the night. A silky, low-irritation formula for regular use.",
    benefits: [
      "Helps refine the look of pores",
      "Supports a more even-looking tone",
      "Hydrating overnight care",
    ],
    ingredients:
      "Aqua, Niacinamide, Glycerin, Sodium Hyaluronate, Zinc PCA, Propanediol, Panthenol, Allantoin.",
    howToUse:
      "Apply 3–4 drops to clean skin at night before moisturiser. Introduce gradually if new to niacinamide.",
    skinType: "Oily, combination and blemish-prone skin",
    fragranceNotes: "Fragrance free.",
    status: "PUBLISHED",
    featured: false,
    imageUrl: "/images/products/niacinamide-night-drops.jpg",
    imageAlt: imageAlt("Niacinamide Night Drops"),
    ...sizes([
      { label: "30 ml", price: 55000, stock: 20 },
      { label: "50 ml", price: 82000, stock: 6 },
    ]),
  },
  {
    name: "Baobab Barrier Repair Oil",
    slug: "baobab-barrier-repair-oil",
    categorySlug: "skin-care",
    shortDescription: "A rich repair oil for dry, stressed-looking skin.",
    description:
      "Cold-pressed baobab and jojoba oils come together with calendula extract to comfort parched skin and support a resilient-looking barrier. A concentrated nightly treat.",
    benefits: ["Deeply nourishing", "Calming botanical blend", "Softens dry, flaky patches"],
    ingredients:
      "Adansonia Digitata Seed Oil, Simmondsia Chinensis Seed Oil, Calendula Officinalis Extract, Squalane, Tocopherol.",
    howToUse:
      "Warm 2–3 drops and press into damp skin at night. Use alone or layered over moisturiser.",
    skinType: "Dry, flaky and stressed skin",
    fragranceNotes: "Soft golden-amber, faintly herbal.",
    status: "PUBLISHED",
    featured: false,
    imageUrl: "/images/products/baobab-barrier-repair-oil.jpg",
    imageAlt: imageAlt("Baobab Barrier Repair Oil"),
    ...sizes([{ label: "30 ml", price: 78000, stock: 7 }]),
  },
  {
    name: "Squalane Comfort Serum",
    slug: "squalane-comfort-serum",
    categorySlug: "skin-care",
    shortDescription: "A quiet, cushioning serum for days when skin needs less noise.",
    description:
      "A simple squalane-first serum with panthenol and hyaluronic acid that softens and comforts dehydrated-feeling skin. No fragrance, no fuss.",
    benefits: ["Lightweight comfort", "Fragrance-free", "Layers under anything"],
    ingredients: "Squalane, Aqua, Glycerin, Panthenol, Sodium Hyaluronate, Sodium Benzoate.",
    howToUse: "Apply 2–3 drops to damp skin morning and night.",
    skinType: "Dehydrated and sensitive-feeling skin",
    fragranceNotes: "Fragrance free.",
    status: "DRAFT",
    featured: false,
    imageUrl: "/images/products/squalane-comfort-serum.jpg",
    imageAlt: imageAlt("Squalane Comfort Serum"),
    ...sizes([{ label: "30 ml", price: 62000, stock: 12 }]),
  },
  {
    name: "Umoja Eau de Parfum",
    slug: "umoja-eau-de-parfum",
    categorySlug: "fragrances",
    shortDescription: "A golden floral-amber eau de parfum for everyday confidence.",
    description:
      "Umoja opens with sparkling bergamot and pear, blooms into orange blossom and jasmine, and settles into soft amber and tonka. A warm, lifted signature that feels like sunlight on warm skin.",
    benefits: [
      "Eau de parfum concentration",
      "Warm floral-amber trail",
      "Long-wear everyday signature",
    ],
    ingredients:
      "Alcohol Denat., Parfum (Fragrance), Aqua, Limonene, Linalool, Benzyl Salicylate, Tocopherol.",
    howToUse:
      "Spray on pulse points — wrists, inner elbows and neck — from about 15 cm away. Let it settle without rubbing.",
    fragranceNotes:
      "Top: bergamot, pear. Heart: orange blossom, jasmine. Base: amber, tonka bean, musk.",
    status: "PUBLISHED",
    featured: true,
    imageUrl: "/images/products/umoja-eau-de-parfum.jpg",
    imageAlt: imageAlt("Umoja Eau de Parfum"),
    ...sizes([
      { label: "30 ml", price: 75000, stock: 20 },
      { label: "50 ml", price: 110000, compareAtPrice: 120000, stock: 12 },
      { label: "100 ml", price: 165000, stock: 6 },
    ]),
  },
  {
    name: "Kampala Nights Eau de Parfum",
    slug: "kampala-nights-eau-de-parfum",
    categorySlug: "fragrances",
    shortDescription: "A smouldering oud-amber for evenings you want to remember.",
    description:
      "Kampala Nights wraps smoky oud, frankincense and dark rose in soft vanilla and amberwood. It is rich, velvety and lingering — made for cool evenings and slow entrances.",
    benefits: ["Rich oud-rose character", "Evening-worthy longevity", "Unisex warm-spicy profile"],
    ingredients:
      "Alcohol Denat., Parfum (Fragrance), Aqua, Linalool, Coumarin, Citronellol, Tocopherol.",
    fragranceNotes:
      "Top: pink pepper, saffron. Heart: dark rose, frankincense. Base: oud, amberwood, vanilla.",
    howToUse:
      "Spray two or three times on pulse points or clothing. Best layered lightly for a longer trail.",
    status: "PUBLISHED",
    featured: true,
    imageUrl: "/images/products/kampala-nights-eau-de-parfum.jpg",
    imageAlt: imageAlt("Kampala Nights Eau de Parfum"),
    ...sizes([
      { label: "30 ml", price: 80000, stock: 18 },
      { label: "50 ml", price: 120000, stock: 9 },
      { label: "100 ml", price: 180000, stock: 4 },
    ]),
  },
  {
    name: "Pearl of the Nile Eau de Parfum",
    slug: "pearl-of-the-nile-eau-de-parfum",
    categorySlug: "fragrances",
    shortDescription: "A luminous white-floral scent with a clean skin finish.",
    description:
      "Pearl of the Nile is a soft veil of pear blossom, white freesia and creamy sandalwood that feels polished and intimate. It is the one for bright mornings and fresh linen.",
    benefits: ["Fresh white-floral bouquet", "Easy daytime wear", "Soft, clean dry-down"],
    ingredients:
      "Alcohol Denat., Parfum (Fragrance), Aqua, Limonene, Linalool, Benzyl Alcohol, Tocopherol.",
    fragranceNotes:
      "Top: pear, freesia. Heart: white peony, orange blossom. Base: sandalwood, soft musk.",
    howToUse:
      "Spray on pulse points or into the air and walk through. Reapply lightly if needed.",
    status: "PUBLISHED",
    featured: true,
    imageUrl: "/images/products/pearl-of-the-nile-eau-de-parfum.jpg",
    imageAlt: imageAlt("Pearl of the Nile Eau de Parfum"),
    ...sizes([
      { label: "30 ml", price: 70000, stock: 22 },
      { label: "50 ml", price: 105000, stock: 11 },
      { label: "100 ml", price: 155000, stock: 7 },
    ]),
  },
  {
    name: "Velvet Oud Eau de Parfum",
    slug: "velvet-oud-eau-de-parfum",
    categorySlug: "fragrances",
    shortDescription: "An opulent oud with rose, spice and a velvety finish.",
    description:
      "Velvet Oud is a deep, smooth composition of oud, damask rose and cardamom resting on suede-like amber and patchouli. A little goes a long way; its warmth stays close to the skin.",
    benefits: ["Deep resinous oud", "Rose-spice heart", "Long-lasting evening scent"],
    ingredients:
      "Alcohol Denat., Parfum (Fragrance), Aqua, Eugenol, Linalool, Coumarin, Tocopherol.",
    fragranceNotes:
      "Top: cardamom, saffron. Heart: damask rose, oud. Base: suede, patchouli, amber.",
    howToUse: "Spray once or twice on wrists and neck. Allow to dry naturally.",
    status: "PUBLISHED",
    featured: false,
    imageUrl: "/images/products/velvet-oud-eau-de-parfum.jpg",
    imageAlt: imageAlt("Velvet Oud Eau de Parfum"),
    ...sizes([
      { label: "30 ml", price: 90000, stock: 14 },
      { label: "50 ml", price: 135000, stock: 8 },
      { label: "100 ml", price: 195000, stock: 3 },
    ]),
  },
  {
    name: "Vanilla Bloom Eau de Parfum",
    slug: "vanilla-bloom-eau-de-parfum",
    categorySlug: "fragrances",
    shortDescription: "Creamy vanilla wrapped in soft floral petals.",
    description:
      "Vanilla Bloom pairs Madagascar vanilla and tonka with peony and a gentle hint of coconut for a cosy but grown-up gourmand. Comforting, luminous and unmistakably warm.",
    benefits: ["Warm vanilla-floral blend", "Cosy everyday treat", "Lingering soft trail"],
    ingredients:
      "Alcohol Denat., Parfum (Fragrance), Aqua, Coumarin, Linalool, Benzyl Benzoate, Tocopherol.",
    fragranceNotes:
      "Top: pear nectar, peony. Heart: lily of the valley, vanilla orchid. Base: vanilla, tonka, sandalwood.",
    howToUse:
      "Mist onto pulse points and décolletage. Layer with a matching body lotion for a softer sillage.",
    status: "PUBLISHED",
    featured: false,
    imageUrl: "/images/products/vanilla-bloom-eau-de-parfum.jpg",
    imageAlt: imageAlt("Vanilla Bloom Eau de Parfum"),
    ...sizes([
      { label: "30 ml", price: 65000, stock: 24 },
      { label: "50 ml", price: 95000, stock: 13 },
      { label: "100 ml", price: 140000, stock: 9 },
    ]),
  },
  {
    name: "Lavender Haze Eau de Parfum",
    slug: "lavender-haze-eau-de-parfum",
    categorySlug: "fragrances",
    shortDescription: "A calm lavender haze with a clean, powdery finish.",
    description:
      "French lavender is softened with bergamot, chamomile and a powdery musk for a scent that feels like freshly laundered sheets in a sunlit room. Grounding morning or night.",
    benefits: ["Soothing lavender heart", "Soft powdery dry-down", "Light, wearable concentration"],
    ingredients:
      "Alcohol Denat., Parfum (Fragrance), Aqua, Linalool, Limonene, Coumarin, Tocopherol.",
    fragranceNotes:
      "Top: bergamot, chamomile. Heart: French lavender, violet leaf. Base: white musk, sandalwood.",
    howToUse:
      "Spray onto pulse points or bed linen. Ideal for a quiet evening wind-down.",
    status: "PUBLISHED",
    featured: false,
    imageUrl: "/images/products/lavender-haze-eau-de-parfum.jpg",
    imageAlt: imageAlt("Lavender Haze Eau de Parfum"),
    ...sizes([
      { label: "30 ml", price: 68000, stock: 20 },
      { label: "50 ml", price: 98000, stock: 10 },
      { label: "100 ml", price: 145000, stock: 6 },
    ]),
  },
  {
    name: "Mango & Musk Eau de Parfum",
    slug: "mango-musk-eau-de-parfum",
    categorySlug: "fragrances",
    shortDescription: "A juicy mango over warm skin musk — bright and irresistible.",
    description:
      "Mango & Musk is a playful blend of ripe mango, mandarin and peach softened with coconut milk and creamy musk. It feels like vacation skin: golden, easy and a little sweet.",
    benefits: ["Fruity floral-gourmand", "Warm musk base", "Light-hearted daytime scent"],
    ingredients:
      "Alcohol Denat., Parfum (Fragrance), Aqua, Limonene, Linalool, Coumarin, Tocopherol.",
    fragranceNotes: "Top: mango, mandarin. Heart: peach, coconut milk. Base: skin musk, vanilla.",
    howToUse:
      "Spray on pulse points; apply to shoulders for a warm daytime scent cloud.",
    status: "PUBLISHED",
    featured: false,
    imageUrl: "/images/products/mango-musk-eau-de-parfum.jpg",
    imageAlt: imageAlt("Mango & Musk Eau de Parfum"),
    ...sizes([
      { label: "30 ml", price: 62000, stock: 25 },
      { label: "50 ml", price: 92000, stock: 12 },
      { label: "100 ml", price: 135000, stock: 8 },
    ]),
  },
  {
    name: "Golden Hour Eau de Parfum",
    slug: "golden-hour-eau-de-parfum",
    categorySlug: "fragrances",
    shortDescription: "A sun-drenched amber that glows long after dusk.",
    description:
      "Golden Hour blends juicy bergamot and creamy white florals with sun-warmed amber, cocoa and sandalwood. It is the scent of the last light on a warm evening.",
    benefits: ["Luminous amber-gourmand", "Long-wear evening scent", "Giftable signature bottle"],
    ingredients:
      "Alcohol Denat., Parfum (Fragrance), Aqua, Coumarin, Linalool, Benzyl Benzoate, Tocopherol.",
    fragranceNotes:
      "Top: bergamot, mandarin. Heart: jasmine, orange blossom. Base: amber, cocoa, sandalwood.",
    howToUse:
      "Spray two times on pulse points or clothing. Let the fragrance bloom for a few minutes.",
    status: "PUBLISHED",
    featured: false,
    imageUrl: "/images/products/golden-hour-eau-de-parfum.jpg",
    imageAlt: imageAlt("Golden Hour Eau de Parfum"),
    ...sizes([
      { label: "30 ml", price: 72000, stock: 18 },
      { label: "50 ml", price: 108000, stock: 9 },
      { label: "100 ml", price: 160000, stock: 0 },
    ]),
  },
];

export const settingsSeed = {
  id: "default",
  supportEmail: "hello@makbeauty.example",
  supportPhone: "+256 700 000 000",
  ownerAlertEmail: "owner@makbeauty.example",
  freeDeliveryThreshold: 150000,
  mtnInstructions:
    "Send the order total to M.A.K Beauty via MTN Mobile Money on 0700 000 000.\nUse your order number as the reference, then submit the transaction ID from your MoMo SMS below.",
  airtelInstructions:
    "Send the order total to M.A.K Beauty via Airtel Money on 0700 000 000.\nUse your order number as the reference, then submit the transaction ID from your Airtel Money SMS below.",
};

export const deliveryZonesSeed = [
  { name: "Kampala & Wakiso", fee: 8000, sortOrder: 1 },
  { name: "Entebbe, Mukono & Mpigi", fee: 12000, sortOrder: 2 },
  { name: "Rest of Uganda", fee: 18000, sortOrder: 3 },
];
