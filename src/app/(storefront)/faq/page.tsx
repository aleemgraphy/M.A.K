import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ChevronDown, MessageCircle } from "lucide-react";

export const metadata: Metadata = {
  title: "Frequently asked questions",
  description:
    "Answers about M.A.K orders, mobile-money payment, delivery across Uganda, product use, accounts and returns.",
  alternates: { canonical: "/faq" },
};

const sections = [
  {
    heading: "Ordering & payment",
    questions: [
      {
        q: "How do I place an order?",
        a: "Add your favourite variants to your bag, continue to checkout and enter your contact and delivery details. This sends M.A.K an order request — it is not a payment yet. We confirm availability and delivery, then your private order page shows MTN Mobile Money and Airtel Money instructions.",
      },
      {
        q: "How do I pay?",
        a: "After M.A.K confirms your order, send the exact total using MTN Mobile Money or Airtel Money with your order number as the reference. Then return to your order page and submit the transaction reference from your payment message. You can also attach a receipt screenshot or PDF — it is optional, but helps us verify faster.",
      },
      {
        q: "Is my order confirmed as soon as I submit it?",
        a: "Your order starts as Pending confirmation while M.A.K checks stock and your delivery area. When we accept it, the status changes to Awaiting payment. Stock is only reduced once your payment is verified and the order is marked Paid.",
      },
      {
        q: "Can I use more than one promo code?",
        a: "Promo codes are not part of the first M.A.K web release. If you received a special offer elsewhere, please contact M.A.K before paying so nothing is misunderstood.",
      },
    ],
  },
  {
    heading: "Delivery",
    questions: [
      {
        q: "Where does M.A.K deliver?",
        a: "We deliver across Uganda. Multiple delivery areas are available at checkout, each with its own fee. Delivery is complimentary when your item subtotal reaches the free-delivery threshold shown in your bag.",
      },
      {
        q: "How long will my order take?",
        a: "Delivery timing is arranged by M.A.K after payment is verified. We will keep your order page updated at each step — Paid, Processing, Shipped and Delivered. If you need an urgent delivery, message us before paying and we will do our best to help.",
      },
      {
        q: "Will I get tracking?",
        a: "Your private order page is the place to check progress. A tracking number or courier feed is not part of the first web release; a member of the M.A.K team handles delivery follow-up personally.",
      },
    ],
  },
  {
    heading: "Products & accounts",
    questions: [
      {
        q: "How do I choose a size or scent?",
        a: "When a product comes in options, the available sizes and scents appear on its product page. Choose your combination before adding to your bag — each combination may have its own price and stock. Some scented products offer both size and scent choices.",
      },
      {
        q: "Do I need an account to check out?",
        a: "No. Guest checkout is always available. An optional account keeps your order history in one place when you sign in with the same verified email. Your bag itself is saved in your browser on this device.",
      },
      {
        q: "What if an item is out of stock?",
        a: "Out-of-stock variants cannot be added to your bag. If stock runs out while your order is waiting for confirmation, M.A.K will contact you before any payment is requested. We do not accept backorders.",
      },
      {
        q: "How are products reviewed?",
        a: "Customer reviews are not part of the first M.A.K web release. Product information shown in the review build is sample content and should be replaced with M.A.K’s final approved details before launch.",
      },
    ],
  },
  {
    heading: "Changes, returns & help",
    questions: [
      {
        q: "Can I cancel my order?",
        a: "If you need to cancel, contact M.A.K as soon as possible with your order number. M.A.K handles cancellations from the dashboard. Cancelling an order releases any stock that was reserved for it; refunds are arranged by the team and recorded on your order.",
      },
      {
        q: "What if my product arrives damaged or incorrect?",
        a: "Please get in touch with your order number and photos. We will make it right. For hygiene reasons, opened cosmetic products cannot be returned unless they arrived damaged or incorrect. The full review draft is on our Shipping & Returns page.",
      },
      {
        q: "Who can I talk to?",
        a: "A real person at M.A.K. Visit the Contact page for the M.A.K care desk email and phone number, or reply to your order email.",
      },
    ],
  },
];

export default function FaqPage() {
  return (
    <div>
      <section className="border-b border-line/60 bg-[radial-gradient(circle_at_90%_10%,rgba(218,200,237,0.85),transparent_36%),linear-gradient(180deg,#f7f1fc_0%,#fbf8f4_100%)]">
        <div className="container-mak py-11 sm:py-14">
          <nav aria-label="Breadcrumb" className="text-xs font-bold text-muted">
            <Link href="/" className="transition hover:text-plum-800">
              Home
            </Link>
            <span className="mx-2.5 text-muted/40">/</span>
            <span className="text-plum-900">FAQ</span>
          </nav>
          <p className="eyebrow mt-8">Good to know</p>
          <h1 className="mt-3 font-display text-[2.9rem] font-medium leading-[0.96] tracking-[-0.045em] text-plum-950 sm:text-6xl">
            Questions, <span className="italic text-orchid-600">answered</span>.
          </h1>
          <p className="mt-5 max-w-[560px] text-[15px] leading-8 text-muted">
            Everything you need to know about ordering, payment, delivery and caring for
            your M.A.K ritual. Still unsure? A real person is one message away.
          </p>
        </div>
      </section>

      <section className="container-mak grid gap-10 py-12 sm:py-16 lg:grid-cols-[260px_1fr] lg:gap-16">
        <aside className="lg:sticky lg:top-[100px] lg:self-start">
          <div className="panel p-6">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-lilac-100 text-plum-700">
              <MessageCircle className="h-5 w-5" />
            </span>
            <h2 className="mt-4 font-display text-2xl font-medium leading-tight text-plum-950">
              Still have a question?
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted">
              The M.A.K care desk can help with an order or a product choice.
            </p>
            <Link href="/contact" className="btn-primary btn-small mt-5 w-full">
              Talk to M.A.K
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </aside>

        <div className="space-y-10">
          {sections.map((section) => (
            <div key={section.heading}>
              <h2 className="font-display text-3xl font-medium tracking-[-0.025em] text-plum-950">
                {section.heading}
              </h2>
              <div className="mt-4 divide-y divide-line overflow-hidden rounded-[28px] border border-line bg-white shadow-card">
                {section.questions.map((item, index) => (
                  <details key={item.q} className="group" open={index === 0 && section.heading === "Ordering & payment"}>
                    <summary className="flex list-none items-center justify-between gap-4 px-5 py-5 text-left text-sm font-extrabold leading-snug text-plum-950 transition hover:bg-lilac-25 sm:px-6 [&::-webkit-details-marker]:hidden">
                      {item.q}
                      <ChevronDown className="h-4 w-4 shrink-0 text-plum-600 transition group-open:rotate-180" />
                    </summary>
                    <div className="px-5 pb-5 sm:px-6">
                      <p className="max-w-[700px] text-sm leading-7 text-muted">{item.a}</p>
                    </div>
                  </details>
                ))}
              </div>
            </div>
          ))}
          <p className="rounded-2xl border border-amber-100 bg-amber-50/60 px-4 py-3 text-[11px] leading-5 text-amber-950">
            Review-build note: FAQ answers are sample copy written for the dummy storefront.
            M.A.K must confirm final policies, delivery windows and care instructions
            before public launch.
          </p>
        </div>
      </section>
    </div>
  );
}
