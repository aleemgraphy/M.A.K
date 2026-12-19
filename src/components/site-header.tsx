import Link from "next/link";
import { LayoutDashboard, ShoppingBag, UserRound } from "lucide-react";
import { formatUgx } from "@/lib/format";
import { Logo } from "./logo";
import { CartCount } from "./cart-count";
import { MobileNav } from "./mobile-nav";

type HeaderViewer = {
  name: string;
  isAdmin: boolean;
} | null;

const navLinks = [
  { href: "/shop", label: "Shop all" },
  { href: "/category/body-care", label: "Body care" },
  { href: "/category/skin-care", label: "Skin care" },
  { href: "/category/fragrances", label: "Fragrances" },
  { href: "/about", label: "Our story" },
];

export function SiteHeader({
  viewer,
  freeDeliveryThreshold,
}: {
  viewer: HeaderViewer;
  freeDeliveryThreshold: number | null;
}) {
  return (
    <>
      {freeDeliveryThreshold !== null ? (
        <div className="bg-plum-900 px-4 py-2.5 text-center text-[10.5px] font-bold uppercase tracking-[0.14em] text-lilac-200 sm:text-[11px]">
          Complimentary delivery on orders over{" "}
          <span className="text-white">{formatUgx(freeDeliveryThreshold)}</span>
        </div>
      ) : null}
      <header className="sticky top-0 z-40 border-b border-line/80 bg-cream/90 backdrop-blur-xl">
        <div className="container-mak flex h-[74px] items-center justify-between gap-4">
          <Logo />

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 lg:flex"
          >
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-full px-3.5 py-2 text-[13px] font-bold text-plum-950/75 transition hover:bg-lilac-100/70 hover:text-plum-900 xl:px-4"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-0.5 sm:gap-1">
            {viewer?.isAdmin ? (
              <Link
                href="/admin"
                className="mr-1 hidden items-center gap-2 rounded-full bg-plum-800 px-3.5 py-2.5 text-[11px] font-extrabold uppercase tracking-[0.12em] text-white transition hover:bg-plum-700 sm:inline-flex"
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                Owner
              </Link>
            ) : null}
            <Link
              href={viewer ? "/account" : "/sign-in"}
              aria-label={viewer ? `Account for ${viewer.name}` : "Sign in or create an account"}
              title={viewer ? "Your account" : "Sign in"}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full text-plum-900 transition hover:bg-lilac-100"
            >
              <UserRound className="h-[21px] w-[21px]" strokeWidth={1.9} />
            </Link>
            <Link
              href="/cart"
              aria-label="Open your shopping bag"
              title="Your bag"
              className="relative inline-flex h-11 w-11 items-center justify-center rounded-full text-plum-900 transition hover:bg-lilac-100"
            >
              <ShoppingBag className="h-[21px] w-[21px]" strokeWidth={1.9} />
              <CartCount />
            </Link>
            <MobileNav
              links={navLinks}
              signedIn={Boolean(viewer)}
              isAdmin={Boolean(viewer?.isAdmin)}
            />
          </div>
        </div>
      </header>
    </>
  );
}
