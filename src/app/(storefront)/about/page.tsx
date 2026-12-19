import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, HeartHandshake, Leaf, Sparkles } from "lucide-react";

export const metadata: Metadata = {
  title: "Our story",
  description:
    "M.A.K Beauty Care is a Ugandan beauty house for body care, skin care and fragrance — thoughtful formulas for everyday rituals.",
  alternates: { canonical: "/about" },
};

const values = [
  {
    icon: Leaf,
    title: "Considered, not complicated",
    copy: "We choose formulas that feel good to use and fit a real routine — a little luxury, never a long list of rules.",
  },
  {
    icon: Sparkles,
    title: "Made to feel like you",
    copy: "From a quiet morning body oil to a scent for a big evening, every M.A.K ritual is yours to make personal.",
  },
  {
    icon: HeartHandshake,
    title: "A real team behind the bottle",
    copy: "When you message M.A.K, a person answers. We care for the whole experience, from finding your favourite to delivery day.",
  },
];

export default function AboutPage() {
  return (
    <article>
      <section className="relative overflow-hidden border-b border-line/60 bg-[radial-gradient(circle_at_86%_15%,rgba(218,200,237,0.9),transparent_38%),linear-gradient(180deg,#f7f1fc_0%,#fbf8f4_100%)]">
        <div className="container-mak grid gap-10 py-11 sm:py-14 lg:grid-cols-[1fr_0.9fr] lg:items-center lg:gap-16 lg:py-16">
          <div>
            <nav aria-label="Breadcrumb" className="text-xs font-bold text-muted">
              <Link href="/" className="transition hover:text-plum-800">
                Home
              </Link>
              <span className="mx-2.5 text-muted/40">/</span>
              <span className="text-plum-900">Our story</span>
            </nav>
            <p className="eyebrow mt-8">The M.A.K story</p>
            <h1 className="mt-4 max-w-[620px] font-display text-[2.9rem] font-medium leading-[0.96] tracking-[-0.045em] text-plum-950 sm:text-6xl">
              Beauty that feels like <span className="italic text-orchid-600">you</span>.
              Care that feels like home.
            </h1>
            <p className="mt-6 max-w-[520px] text-[15px] leading-8 text-muted sm:text-base">
              M.A.K is a beauty care house made for real, unhurried moments at home. We
              bring together body care, skin care and fragrance that feel thoughtful,
              personal and a pleasure to reach for every day.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/shop" className="btn-primary px-7 py-4">
                Explore the collection
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/contact" className="btn-secondary px-7 py-4">
                Say hello
              </Link>
            </div>
          </div>

          <div className="relative mx-auto h-[380px] w-full max-w-[500px] sm:h-[460px]">
            <div
              aria-hidden="true"
              className="absolute inset-x-2 bottom-3 top-8 rotate-3 rounded-[48%_52%_44%_56%/50%_43%_57%_50%] bg-gradient-to-br from-lilac-300 via-blush-100 to-lilac-100"
            />
            <div className="absolute right-[5%] top-0 h-[89%] w-[76%] overflow-hidden rounded-t-[999px] rounded-b-[40px] border-[7px] border-white/70 bg-lilac-100 shadow-soft">
              <Image
                src="/images/products/hibiscus-glow-body-oil.jpg"
                alt="M.A.K body oil still life — placeholder photography"
                fill
                priority
                sizes="(max-width: 1024px) 80vw, 420px"
                className="object-cover"
              />
            </div>
            <div className="absolute bottom-2 left-0 z-10 w-[168px] rotate-[-4deg] rounded-[24px] border border-white/80 bg-white/95 p-2.5 shadow-soft">
              <div className="relative aspect-square overflow-hidden rounded-[18px] bg-lilac-100">
                <Image
                  src="/images/products/kampala-nights-eau-de-parfum.jpg"
                  alt="M.A.K fragrance — placeholder photography"
                  fill
                  sizes="180px"
                  className="object-cover"
                />
              </div>
              <p className="mt-2 px-1 font-display text-base leading-tight text-plum-950">
                A little day. A little night.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="container-mak grid gap-10 py-14 sm:py-20 lg:grid-cols-[0.72fr_1.28fr] lg:gap-20">
        <div>
          <p className="eyebrow">What we believe</p>
          <h2 className="mt-3 font-display text-4xl font-medium leading-[1.02] tracking-[-0.035em] text-plum-950">
            A small house with a clear point of view.
          </h2>
        </div>
        <div className="story-copy max-w-[660px]">
          <p>
            We started M.A.K with a simple idea: the best beauty routine is the one that
            feels like yours. Not a list of things you should do — just a few lovely
            formulas you look forward to reaching for.
          </p>
          <p>
            Our shelves bring together body care, skin care and fragrance for the small
            in-between moments: the body oil after a warm shower, the serum while your
            tea cools, the scent you choose just because today deserves it.
          </p>
          <h2>Everyday is a ritual.</h2>
          <p>
            We look for products that are a pleasure to use and easy to understand. A
            shea butter that sinks in and comforts. A cleanser that leaves your skin
            comfortable. A fragrance that feels like a second skin. Simple, considered,
            and chosen with care.
          </p>
          <h2>Made for Uganda.</h2>
          <p>
            M.A.K is a Ugandan beauty house, built around the way we actually live: busy
            days, warm evenings, and the need for a little pause that is just for you.
            Our team confirms every order personally and delivers across Uganda.
          </p>
        </div>
      </section>

      <section className="bg-lilac-50/80 py-14 sm:py-20">
        <div className="container-mak">
          <div className="max-w-[620px]">
            <p className="eyebrow">The M.A.K way</p>
            <h2 className="mt-3 font-display text-4xl font-medium leading-[1.02] tracking-[-0.035em] text-plum-950 sm:text-5xl">
              Three things we care about.
            </h2>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {values.map((value) => {
              const Icon = value.icon;
              return (
                <div key={value.title} className="rounded-[28px] border border-line bg-white p-6 shadow-card sm:p-7">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-lilac-100 text-plum-700">
                    <Icon className="h-5 w-5" strokeWidth={1.8} />
                  </span>
                  <h3 className="mt-5 font-display text-2xl font-medium leading-tight tracking-[-0.02em] text-plum-950">
                    {value.title}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-muted">{value.copy}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="container-mak py-14 sm:py-20">
        <div className="relative overflow-hidden rounded-[36px] bg-plum-950 px-6 py-12 text-center text-white sm:px-12 sm:py-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-0 h-[280px] w-[480px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-orchid-500/25 blur-3xl"
          />
          <p className="eyebrow-light relative">Come find your ritual</p>
          <h2 className="relative mx-auto mt-3 max-w-[620px] font-display text-4xl font-medium leading-[1.02] tracking-[-0.035em] sm:text-5xl">
            There is something here for the version of you today.
          </h2>
          <div className="relative mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/shop" className="btn-light">
              Shop the collection
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/contact" className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/10">
              Talk to M.A.K
            </Link>
          </div>
        </div>
      </section>
    </article>
  );
}
