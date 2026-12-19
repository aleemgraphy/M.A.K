"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Settings,
  ShoppingBag,
  Users,
} from "lucide-react";
import { cn } from "@/lib/cn";

const links = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminNav({ variant }: { variant: "desktop" | "mobile" }) {
  const pathname = usePathname();

  function isActive(href: string) {
    if (href === "/admin") return pathname === "/admin";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  if (variant === "mobile") {
    return (
      <nav aria-label="Admin navigation" className="no-scrollbar flex gap-1.5 overflow-x-auto">
        {links.map((link) => {
          const active = isActive(link.href);
          const Icon = link.icon;
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "inline-flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2 text-xs font-extrabold transition",
                active
                  ? "bg-plum-800 text-white"
                  : "text-plum-900/70 hover:bg-lilac-100",
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {link.label}
            </Link>
          );
        })}
      </nav>
    );
  }

  return (
    <nav aria-label="Admin navigation" className="mt-8 space-y-1">
      {links.map((link) => {
        const active = isActive(link.href);
        const Icon = link.icon;
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold transition",
              active
                ? "bg-white text-plum-900 shadow-[0_10px_25px_-18px_rgba(0,0,0,0.6)]"
                : "text-lilac-200/70 hover:bg-white/[0.07] hover:text-white",
            )}
          >
            <Icon className={cn("h-[18px] w-[18px]", active ? "text-plum-700" : "text-lilac-300/65")} strokeWidth={1.9} />
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
