import Link from "next/link";
import { Mail, Phone } from "lucide-react";
import type { StoreSettingsData } from "@/lib/settings";
import { Logo } from "./logo";
import { NewsletterForm } from "./newsletter-form";

function FooterHeading({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-4 text-[10px] font-extrabold uppercase tracking-[0.22em] text-orchid-400">
      {children}
    </p>
  );
}

export function SiteFooter({
  settings,
  isDemo,
}: {
  settings: Pick<StoreSettingsData, "supportEmail" | "supportPhone" | "freeDeliveryThreshold">;
  isDemo: boolean;
}) {
  const phoneHref = `tel:${settings.supportPhone.replace(/[^\d+]/g, "")}`;
  const year = new Date().getFullYear();

  return (
    <footer className="mt-24 bg-plum-950 text-lilac-100">
      <div className="container-mak grid gap-12 py-16 lg:grid-cols-[1.05fr_1.5fr] lg:gap-20 lg:py-20">
        <div>
          <Logo tone="light" />
          <p className="mt-6 max-w-sm text-sm leading-7 text-lilac-200/75">
            Thoughtful body care, skin care and fragrance for the small rituals that make
            you feel most like yourself. Made for everyday glow, delivered across Uganda.
          </p>
          <div className="mt-8 max-w-md">
            <p className="mb-2 text-sm font-extrabold text-white">Letters from M.A.K</p>
            <NewsletterForm />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-8 gap-y-10 lg:grid-cols-[0.85fr_0.85fr_0.85fr_1.35fr]">
          <div>
            <FooterHeading>Shop</FooterHeading>
            <ul className="space-y-3 text-sm text-lilac-200/75">
              <li>
                <Link className="transition hover:text-white" href="/shop">
                  Shop all
                </Link>
              </li>
              <li>
                <Link className="transition hover:text-white" href="/category/body-care">
                  Body care
                </Link>
              </li>
              <li>
                <Link className="transition hover:text-white" href="/category/skin-care">
                  Skin care
                </Link>
              </li>
              <li>
                <Link className="transition hover:text-white" href="/category/fragrances">
                  Fragrances
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <FooterHeading>Help</FooterHeading>
            <ul className="space-y-3 text-sm text-lilac-200/75">
              <li>
                <Link className="transition hover:text-white" href="/contact">
                  Contact
                </Link>
              </li>
              <li>
                <Link className="transition hover:text-white" href="/faq">
                  FAQ
                </Link>
              </li>
              <li>
                <Link className="transition hover:text-white" href="/policies/shipping-returns">
                  Shipping &amp; returns
                </Link>
              </li>
              <li>
                <Link className="transition hover:text-white" href="/policies/privacy">
                  Privacy
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <FooterHeading>M.A.K</FooterHeading>
            <ul className="space-y-3 text-sm text-lilac-200/75">
              <li>
                <Link className="transition hover:text-white" href="/about">
                  Our story
                </Link>
              </li>
              <li>
                <Link className="transition hover:text-white" href="/policies/terms">
                  Terms
                </Link>
              </li>
              <li>
                <Link className="transition hover:text-white" href="/account">
                  Your account
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <FooterHeading>Say hello</FooterHeading>
            <ul className="space-y-3 text-sm text-lilac-200/75">
              <li>
                <a
                  href={`mailto:${settings.supportEmail}`}
                  className="inline-flex break-words transition hover:text-white"
                >
                  <Mail className="mr-2 mt-0.5 h-4 w-4 shrink-0 text-orchid-400" />
                  <span className="break-words text-[13px]">{settings.supportEmail}</span>
                </a>
              </li>
              <li>
                <a
                  href={phoneHref}
                  className="inline-flex items-center transition hover:text-white"
                >
                  <Phone className="mr-2 h-4 w-4 shrink-0 text-orchid-400" />
                  {settings.supportPhone}
                </a>
              </li>
              <li className="pt-1 text-xs leading-6 text-lilac-200/50">
                Kampala, Uganda
                <br />
                Mon–Sat · 9am–6pm EAT
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-mak flex flex-col gap-4 py-6 text-[11px] text-lilac-200/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} M.A.K Beauty Care. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link className="transition hover:text-white" href="/policies/privacy">
              Privacy
            </Link>
            <Link className="transition hover:text-white" href="/policies/terms">
              Terms
            </Link>
            <Link className="transition hover:text-white" href="/policies/shipping-returns">
              Shipping &amp; returns
            </Link>
          </div>
        </div>
        {isDemo ? (
          <div className="container-mak pb-6">
            <p className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-[11px] leading-relaxed text-lilac-200/55">
              Local review build — placeholder catalogue, temporary stock photography and
              sample payment instructions. Not a live shop.
            </p>
          </div>
        ) : null}
      </div>
    </footer>
  );
}
