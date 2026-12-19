import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FileText, Info } from "lucide-react";

type PolicySection = { heading: string; paragraphs: string[]; bullets?: string[] };
type Policy = {
  title: string;
  eyebrow: string;
  summary: string;
  sections: PolicySection[];
};

const policies: Record<string, Policy> = {
  "shipping-returns": {
    title: "Shipping & returns",
    eyebrow: "Delivery & care",
    summary:
      "How M.A.K delivers your order, what happens if something goes wrong, and how cancellations and refunds are handled.",
    sections: [
      {
        heading: "Delivery areas and fees",
        paragraphs: [
          "M.A.K delivers within Uganda. At checkout you choose one of the delivery areas M.A.K has made available. Each area has a flat delivery fee, and delivery is complimentary when the item subtotal reaches the free-delivery threshold shown in your bag.",
          "Delivery is arranged after M.A.K has verified your payment. Your private order page is updated as your order moves through Paid, Processing, Shipped and Delivered.",
        ],
      },
      {
        heading: "Receiving your order",
        paragraphs: [
          "Please make sure the name, phone number and delivery details on your order are correct. If you need to change them, contact M.A.K as soon as possible using the details on our Contact page and quote your order number.",
          "Delivery windows are confirmed by the M.A.K team. Delivery timelines can vary with location, weather and courier availability.",
        ],
      },
      {
        heading: "Damaged or incorrect items",
        paragraphs: [
          "If your order arrives damaged, incomplete or incorrect, contact M.A.K promptly with your order number and photos of the item and packaging so we can put it right.",
        ],
      },
      {
        heading: "Returns, cancellations and refunds",
        bullets: [
          "For hygiene reasons, opened cosmetic products cannot be returned unless they arrived damaged or incorrect.",
          "To cancel before delivery, contact M.A.K as soon as possible. Cancellations are handled from the dashboard; any stock held for the order is released.",
          "Refunds are arranged offline by the M.A.K team and recorded on your order. They are not automatic online payments.",
          "Nothing in this draft affects rights you may have under applicable Ugandan consumer law.",
        ],
        paragraphs: [],
      },
    ],
  },
  privacy: {
    title: "Privacy policy",
    eyebrow: "Your information",
    summary:
      "What M.A.K collects when you use this website, why we hold it, and the choices you have.",
    sections: [
      {
        heading: "Information we collect",
        paragraphs: [
          "When you place an order we collect your name, email address, phone number, delivery details, order contents and payment reference. If you send us a receipt, we store it privately for verification. If you create an optional account, Clerk handles your sign-in credentials; M.A.K never sees your password.",
          "If you choose to join our mailing list, we record your email address, the fact that you opted in and when you did so. We do not buy personal data or sell it to anyone.",
        ],
      },
      {
        heading: "How we use it",
        paragraphs: [
          "We use your information to confirm and deliver your order, send service messages about it, verify your mobile-money payment, respond to your questions and — only if you opted in — send occasional M.A.K updates. Our service providers include Clerk for sign-in, Neon for our database, Vercel for hosting and image storage, and Resend for transactional email.",
        ],
      },
      {
        heading: "Your choices and rights",
        paragraphs: [
          "You can ask to access, correct or delete the personal information we hold about you by contacting the M.A.K care desk. We may need to keep limited order records for accounting and fraud-prevention purposes; where we can, those records will be stripped of personal details rather than kept in full.",
          "You can unsubscribe from marketing emails at any time. Transactional emails about an order you placed are separate from marketing.",
        ],
      },
      {
        heading: "Cookies and local storage",
        paragraphs: [
          "Your bag is saved in your browser’s local storage so it survives a refresh. Authentication cookies are set only when you choose to sign in. The review build does not include advertising pixels or third-party product analytics.",
        ],
      },
    ],
  },
  terms: {
    title: "Terms of use",
    eyebrow: "The ground rules",
    summary:
      "The basics of buying from M.A.K’s website, including orders, payment, pricing and cancellations.",
    sections: [
      {
        heading: "About these terms",
        paragraphs: [
          "These terms apply when you use the M.A.K Beauty Care website and place an order through it. By placing an order you confirm that the details you give us are accurate and that you are old enough to enter into a contract under applicable law.",
        ],
      },
      {
        heading: "Orders and acceptance",
        paragraphs: [
          "Submitting checkout creates an order request. Your order is only confirmed once M.A.K has checked availability and delivery and updated it to Awaiting payment. We may decline or cancel an order if stock is unavailable, a delivery area cannot be served, or a pricing or stock error has occurred.",
        ],
      },
      {
        heading: "Prices and payment",
        bullets: [
          "Prices are shown in Ugandan shillings (UGX) and include any applicable taxes. There is no separate tax breakdown in the review build.",
          "Payment is made manually using MTN Mobile Money or Airtel Money after M.A.K confirms your order. No online card or automatic payment is collected on this website.",
          "An order is marked Paid only after M.A.K verifies the payment reference. Please check your transaction reference before submitting it.",
        ],
        paragraphs: [],
      },
      {
        heading: "Stock, cancellations and refunds",
        paragraphs: [
          "Stock is reduced when M.A.K verifies payment. Cancelling an order releases any stock that was reserved for it. Refunds are handled offline and recorded on your order. Our Shipping & Returns page has more detail.",
        ],
      },
      {
        heading: "Product information",
        paragraphs: [
          "We try to describe products accurately, but colours, packaging and formulations can vary. Product content shown in the review build is placeholder sample copy and is not a substitute for the final product label or professional advice. Stop using a product if it irritates your skin and seek appropriate advice.",
        ],
      },
      {
        heading: "Contact",
        paragraphs: [
          "Questions about these terms can be sent to the M.A.K care desk through our Contact page. We may update these terms from time to time; the latest version will live on this page.",
        ],
      },
    ],
  },
};

const policySlugs = Object.keys(policies);

export function generateStaticParams() {
  return policySlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const policy = policies[slug];
  if (!policy) return { title: "Not found" };
  return {
    title: policy.title,
    description: policy.summary,
    alternates: { canonical: `/policies/${slug}` },
  };
}

export default async function PolicyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const policy = policies[slug];
  if (!policy) notFound();

  return (
    <section className="container-mak py-10 sm:py-14">
      <nav aria-label="Breadcrumb" className="text-xs font-bold text-muted">
        <Link href="/" className="transition hover:text-plum-800">
          Home
        </Link>
        <span className="mx-2.5 text-muted/40">/</span>
        <span className="text-plum-900">{policy.title}</span>
      </nav>

      <div className="mt-7 grid gap-8 lg:grid-cols-[0.72fr_1.28fr] lg:gap-16">
        <aside className="lg:sticky lg:top-[100px] lg:self-start">
          <p className="eyebrow">{policy.eyebrow}</p>
          <h1 className="mt-3 font-display text-[2.9rem] font-medium leading-[0.96] tracking-[-0.045em] text-plum-950 sm:text-5xl">
            {policy.title}
          </h1>
          <p className="mt-4 text-[15px] leading-7 text-muted">{policy.summary}</p>
          <div className="mt-6 rounded-[24px] border border-amber-100 bg-amber-50/70 p-4 text-xs leading-6 text-amber-950">
            <p className="flex items-center gap-2 font-extrabold">
              <Info className="h-4 w-4 shrink-0" />
              Review draft — not final legal copy
            </p>
            <p className="mt-1.5">
              This is sample placeholder wording for the review build. M.A.K must supply
              or approve its final policy before public launch.
            </p>
          </div>
          <div className="mt-5 space-y-2">
            {policySlugs.map((item) => (
              <Link
                key={item}
                href={`/policies/${item}`}
                className={`flex items-center gap-2 rounded-2xl px-3.5 py-2.5 text-sm font-bold transition ${
                  item === slug
                    ? "bg-plum-800 text-white"
                    : "text-plum-800 hover:bg-lilac-100"
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                {policies[item].title}
              </Link>
            ))}
          </div>
        </aside>

        <article className="rounded-[28px] border border-line bg-white p-6 shadow-card sm:p-9">
          {policy.sections.map((section) => (
            <section key={section.heading} className="border-b border-line pb-7 pt-7 first:pt-0 last:border-b-0 last:pb-0">
              <h2 className="font-display text-2xl font-medium leading-tight tracking-[-0.02em] text-plum-950">
                {section.heading}
              </h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph} className="mt-3 text-[14px] leading-7 text-muted">
                  {paragraph}
                </p>
              ))}
              {section.bullets?.length ? (
                <ul className="mt-4 space-y-2.5">
                  {section.bullets.map((bullet) => (
                    <li key={bullet} className="flex gap-3 text-[14px] leading-7 text-muted">
                      <span className="mt-[11px] h-1.5 w-1.5 shrink-0 rounded-full bg-orchid-500" />
                      {bullet}
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}
          <div className="mt-8 border-t border-line pt-6">
            <Link href="/contact" className="inline-flex items-center gap-2 text-sm font-extrabold text-plum-700 transition hover:text-orchid-600">
              <ArrowLeft className="h-4 w-4" />
              Questions? Talk to M.A.K
            </Link>
          </div>
        </article>
      </div>
    </section>
  );
}
