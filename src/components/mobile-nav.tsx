"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  LayoutDashboard,
  Menu,
  ShoppingBag,
  UserRound,
  X,
} from "lucide-react";

type NavLink = { href: string; label: string };

export function MobileNav({
  links,
  signedIn,
  isAdmin,
}: {
  links: NavLink[];
  signedIn: boolean;
  isAdmin: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative lg:hidden">
      <button
        type="button"
        className="inline-flex h-11 w-11 items-center justify-center rounded-full text-plum-900 transition hover:bg-lilac-100"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls="mak-mobile-menu"
        onClick={() => setOpen((value) => !value)}
      >
        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {open ? (
        <div
          id="mak-mobile-menu"
          className="absolute right-0 top-full z-50 mt-2 w-[min(20rem,calc(100vw-2rem))] overflow-hidden rounded-[26px] border border-line bg-white p-3 shadow-soft"
        >
          <p className="px-4 pb-2 pt-2 text-[10px] font-extrabold uppercase tracking-[0.22em] text-plum-700/70">
            Explore M.A.K
          </p>
          <nav aria-label="Mobile navigation" className="flex flex-col">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="group flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-bold text-plum-950 transition hover:bg-lilac-50"
              >
                {link.label}
                <ArrowRight className="h-3.5 w-3.5 text-plum-500 opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
              </Link>
            ))}
          </nav>
          <div className="mt-2 grid grid-cols-2 gap-2 border-t border-line px-1 pt-3">
            <Link
              href={signedIn ? "/account" : "/sign-in"}
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded-2xl bg-lilac-50 px-4 py-3 text-xs font-bold text-plum-900"
            >
              <UserRound className="h-4 w-4" />
              {signedIn ? "My account" : "Sign in"}
            </Link>
            <Link
              href="/cart"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded-2xl bg-lilac-50 px-4 py-3 text-xs font-bold text-plum-900"
            >
              <ShoppingBag className="h-4 w-4" />
              Your bag
            </Link>
          </div>
          {isAdmin ? (
            <Link
              href="/admin"
              onClick={() => setOpen(false)}
              className="mt-2 flex items-center justify-center gap-2 rounded-2xl bg-plum-800 px-4 py-3 text-xs font-bold text-white"
            >
              <LayoutDashboard className="h-4 w-4" />
              Open owner dashboard
            </Link>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
