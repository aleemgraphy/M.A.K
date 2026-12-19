import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CreditCard,
  HeartHandshake,
  Sparkles,
  Truck,
} from "lucide-react";
import { ProductCard } from "@/components/product-card";
import {
  getCheapestActiveVariant,
  listPublishedCategories,
  listPublishedProducts,
} from "@/lib/catalog";
import { formatUgx } from "@/lib/format";
import { getStoreSettings } from "@/lib/settings";

const trustItems = [
  {
    icon: BadgeCheck,
    title: "Considered formulas",
    copy: "Skin-first care, chosen with intention.",
  },
  {
    icon: Truck,
    title: "Across Uganda",
    copy: "Delivered to your door, wherever you are.",
  },
  {
    icon: CreditCard,
    title: "Easy mobile money",
    copy: "Pay with MTN MoMo or Airtel Money.",
  },
  {
    icon: HeartHandshake,
    title: "Real people, real help",
    copy: "A small M.A.K team, always happy to assist.",
  },
];

export default async function HomePage() {
  const [products, categories, settings] = await Promise.all([
    listPublishedProducts(),
    listPublishedCategories(),
    getStoreSettings(),
  ]);

  const featured = products.filter((product) => product.featured).slice(0, 8);
  const heroProduct =
    products.find((product) => product.slug === "glass-glow-vitamin-c-serum") ??
    products[0];
  const floatingProduct =
    products.find((product) => product.slug === "hibiscus-glow-body-oil") ??
    products.find((product) => product.id !== heroProduct?.id) ??
    heroProduct;
  const thirdProduct =
    products.find((product) => product.slug === "umoja-eau-de-parfum") ?? featured[2];
  const heroImage = heroProduct?.images[0]?.url ?? "/images/products/glass-glow-vitamin-c-serum.jpg";
  const floatingImage =
    floatingProduct?.images[0]?.url ?? "/images/products/hibiscus-glow-body-oil.jpg";
  const thirdImage =
    thirdProduct?.images[0]?.url ?? "/images/products/umoja-eau-de-parfum.jpg";
  const floatingPrice = floatingProduct ? getCheapestActiveVariant(floatingProduct)?.price : null;

  return (
    <div className="overflow-hidden">
      <section className="relative isolate overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_85%_12%,rgba(218,200,237,0.95),transparent_40%),radial-gradient(circle_at_92%_78%,rgba(243,213,228,0.82),transparent_35%),linear-gradient(180deg,#fbf8f4_0%,#f8f2fc_55%,#fbf8f4_100%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 top-10 -z-10 h-[620px] w-[620px] rounded-full bg-gradient-to-br from-lilac-200 via-blush-100 to-transparent opacity-80 blur-2xl"
        />

        <div className="container-mak grid gap-12 pb-12 pt-10 sm:pt-14 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-10 lg:pb-20 lg:pt-16">
          <div className="relative z-10 max-w-[620px]">
            <p className="eyebrow flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5" />
              M.A.K Beauty Care · Made for your ritual
            </p>
            <h1 className="mt-5 font-display text-[3.25rem] font-medium leading-[0.93] tracking-[-0.048em] text-plum-950 sm:text-[4.5rem] lg:text-[5.25rem]">
              Beauty that{" "}
              <span className="mr-1 italic text-orchid-600 sm:mr-1.5">feels</span> like you.
            </h1>
            <p className="mt-6 max-w-[500px] text-base leading-8 text-muted sm:text-[17px]">
              Body care, skin care and fragrance for the small rituals that make you feel
              most yourself. Thoughtful formulas, beautiful everyday moments.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/shop" className="btn-primary px-7 py-4">
                Shop Now
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="#categories" className="btn-secondary px-7 py-4">
                Explore Categories
                <Sparkles className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-[12px] font-semibold text-plum-900/70">
              {settings.freeDeliveryThreshold !== null ? (
                <span className="inline-flex items-center gap-2">
                  <Truck className="h-4 w-4 text-plum-600" />
                  Free delivery over {formatUgx(settings.freeDeliveryThreshold)}
                </span>
              ) : null}
              <span className="hidden h-1 w-1 rounded-full bg-plum-400/60 sm:block" />
              <span className="inline-flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-plum-600" />
                Pay with MTN MoMo or Airtel Money
              </span>
            </div>
          </div>

          <div className="relative mx-auto h-[410px] w-full max-w-[570px] sm:h-[520px] lg:h-[560px]">
            <div
              aria-hidden="true"
              className="absolute inset-x-4 bottom-3 top-8 rotate-[-5deg] rounded-[46%_54%_45%_55%/52%_42%_58%_48%] bg-gradient-to-br from-lilac-300 via-lilac-100 to-blush-100 shadow-[inset_0_0_60px_rgba(255,255,255,0.55)] sm:inset-x-8"
            />
            <div
              aria-hidden="true"
              className="animate-drift absolute right-[3%] top-0 h-[90%] w-[68%] overflow-hidden rounded-t-[999px] rounded-b-[42px] border-[7px] border-white/70 bg-lilac-100 shadow-soft sm:right-[6%]"
            >
              <Image
                src={heroImage}
                alt={heroProduct?.images[0]?.alt || "M.A.K hero product"}
                fill
                priority
                sizes="(max-width: 1024px) 70vw, 420px"
                className="object-cover"
              />
            </div>

            <div className="absolute left-0 top-7 z-20 hidden w-[158px] rotate-[-4deg] rounded-[24px] border border-white/80 bg-white/90 p-2.5 shadow-soft backdrop-blur sm:block">
              <div className="relative aspect-square overflow-hidden rounded-[18px] bg-lilac-100">
                {thirdProduct ? (
                  <Image
                    src={thirdImage}
                    alt={thirdProduct.images[0]?.alt || thirdProduct.name}
                    fill
                    sizes="160px"
                    className="object-cover"
                  />
                ) : null}
              </div>
              <p className="mt-2 px-1 text-[9px] font-extrabold uppercase tracking-[0.17em] text-plum-600">
                After-dark
              </p>
              <p className="px-1 pb-1 font-display text-sm leading-tight text-plum-950">
                Your new signature scent
              </p>
            </div>

            <div className="absolute bottom-3 left-0 z-20 w-[215px] rounded-[24px] border border-white/80 bg-white/95 p-3 shadow-soft backdrop-blur sm:bottom-2 sm:w-[245px]">
              <div className="flex items-center gap-3">
                <div className="relative h-[74px] w-[62px] shrink-0 overflow-hidden rounded-[16px] bg-lilac-100">
                  <Image
                    src={floatingImage}
                    alt={floatingProduct?.images[0]?.alt || "M.A.K body oil"}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-[9px] font-extrabold uppercase tracking-[0.17em] text-orchid-600">
                    The daily glow
                  </p>
                  <p className="mt-1 font-display text-[17px] leading-[1.1] tracking-[-0.02em] text-plum-950">
                    {floatingProduct?.name ?? "Hibiscus Glow Body Oil"}
                  </p>
                  {floatingPrice ? (
                    <p className="mt-1.5 text-[11px] font-extrabold text-plum-900/70">
                      From {formatUgx(floatingPrice)}
                    </p>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="absolute bottom-16 right-0 z-20 hidden h-[104px] w-[104px] rotate-6 flex-col items-center justify-center rounded-full border border-white/30 bg-plum-900 text-center text-lilac-100 shadow-soft sm:flex sm:h-[120px] sm:w-[120px]">
              <span className="font-display text-2xl leading-none">M.A.K</span>
              <span className="mt-2 max-w-[80px] text-[8px] font-extrabold uppercase leading-[1.5] tracking-[0.18em] text-lilac-200/75">
                Body · Skin · Scent
              </span>
            </div>
          </div>
        </div>

        <div className="container-mak">
          <div className="grid grid-cols-1 gap-px overflow-hidden rounded-[28px] border border-white/80 bg-white/55 shadow-[0_18px_50px_-35px_rgba(43,16,63,0.35)] backdrop-blur sm:grid-cols-2 lg:grid-cols-4">
            {trustItems.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-center gap-3.5 border-line/70 bg-white/65 px-5 py-5 first:rounded-t-[28px] sm:border-r lg:rounded-none lg:last:border-r-0"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-lilac-100 text-plum-700">
                    <Icon className="h-[19px] w-[19px]" strokeWidth={1.8} />
                  </span>
                  <div>
                    <p className="text-[13px] font-extrabold leading-tight text-plum-950">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-snug text-muted">{item.copy}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section id="categories" className="scroll-mt-24 py-16 sm:py-24">
        <div className="container-mak">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">Find your ritual</p>
              <h2 className="mt-3 max-w-[620px] font-display text-4xl font-medium leading-[1.02] tracking-[-0.035em] text-plum-950 sm:text-5xl">
                A little care for every version of you.
              </h2>
            </div>
            <Link
              href="/shop"
              className="group inline-flex w-fit items-center gap-2 text-sm font-extrabold text-plum-800"
            >
              Browse everything
              <ArrowUpRight className="h-4 w-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="mt-9 grid gap-5 sm:grid-cols-3 sm:gap-6">
            {categories.map((category, index) => (
              <Link
                key={category.id}
                href={`/category/${category.slug}`}
                className="group relative isolate aspect-[4/5] overflow-hidden rounded-[32px] bg-lilac-100 shadow-card sm:aspect-[3/4]"
              >
                {category.imageUrl ? (
                  <Image
                    src={category.imageUrl}
                    alt={`${category.name} at M.A.K`}
                    fill
                    sizes="(max-width: 640px) 100vw, 33vw"
                    className="object-cover transition duration-700 ease-out group-hover:scale-[1.045]"
                  />
                ) : null}
                <div className="absolute inset-0 bg-gradient-to-t from-plum-950 via-plum-950/35 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6 sm:p-7">
                  <div>
                    <span className="text-[10px] font-extrabold tracking-[0.2em] text-lilac-200/75">
                      0{index + 1}
                    </span>
                    <h3 className="mt-1.5 font-display text-3xl font-medium leading-none tracking-[-0.03em] text-white sm:text-[2.1rem]">
                      {category.name}
                    </h3>
                    <p className="mt-3 max-w-[280px] text-[12.5px] leading-5 text-lilac-100/75">
                      {category.description}
                    </p>
                  </div>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-plum-900 transition duration-300 group-hover:bg-orchid-400 group-hover:text-white">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-lilac-50/80 py-16 sm:py-24">
        <div className="container-mak">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow">The M.A.K edit</p>
              <h2 className="mt-3 font-display text-4xl font-medium leading-[1.02] tracking-[-0.035em] text-plum-950 sm:text-5xl">
                Loved for a reason.
              </h2>
            </div>
            <Link href="/shop" className="btn-secondary hidden w-fit sm:inline-flex">
              Shop all products
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-9 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 lg:grid-cols-4 lg:gap-y-12">
            {featured.map((product, index) => (
              <ProductCard key={product.id} product={product} priority={index < 2} />
            ))}
          </div>

          <div className="mt-9 sm:hidden">
            <Link href="/shop" className="btn-secondary w-full">
              Shop all products
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="container-mak">
          <div className="relative isolate overflow-hidden rounded-[36px] bg-plum-950 px-6 py-12 text-white sm:px-12 lg:grid lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:gap-16 lg:px-16 lg:py-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-28 -z-10 h-[400px] w-[400px] rounded-full border border-white/10 bg-gradient-to-br from-orchid-500/35 via-plum-600/20 to-transparent blur-xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-32 -left-16 -z-10 h-[300px] w-[300px] rounded-full bg-orchid-600/20 blur-3xl"
            />

            <div>
              <p className="eyebrow-light">The M.A.K promise</p>
              <h2 className="mt-4 max-w-[520px] font-display text-4xl font-medium leading-[1.02] tracking-[-0.035em] text-white sm:text-5xl">
                Care that meets you where you are.
              </h2>
              <p className="mt-6 max-w-[500px] text-[15px] leading-7 text-lilac-200/75">
                We believe the best beauty routine is one that feels like yours. That is
                why every M.A.K formula is chosen to be a pleasure to use, easy to love,
                and made for real, unhurried moments at home.
              </p>
              <Link href="/about" className="btn-light mt-8">
                Meet M.A.K
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-10 grid gap-3 lg:mt-0">
              {[
                {
                  number: "01",
                  title: "Skin-first formulas",
                  copy: "Thoughtfully chosen ingredients for real routines — never fussy, always pleasurable.",
                },
                {
                  number: "02",
                  title: "Scents that feel personal",
                  copy: "Layered florals, soft ambers and a little after-dark confidence.",
                },
                {
                  number: "03",
                  title: "A real person to help",
                  copy: "Questions about a product or your delivery? The M.A.K team is here.",
                },
              ].map((item) => (
                <div
                  key={item.number}
                  className="flex gap-4 rounded-[22px] border border-white/10 bg-white/[0.06] p-5 backdrop-blur-sm"
                >
                  <span className="font-display text-2xl leading-none text-orchid-400">
                    {item.number}
                  </span>
                  <div>
                    <p className="text-sm font-extrabold text-white">{item.title}</p>
                    <p className="mt-1 text-[12.5px] leading-5 text-lilac-200/65">
                      {item.copy}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
