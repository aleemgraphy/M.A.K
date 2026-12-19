"use client";

import { useCart } from "./cart-provider";

export function CartCount() {
  const { count, ready } = useCart();
  if (!ready || count === 0) return null;
  return (
    <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-orchid-600 px-1 text-[10px] font-extrabold leading-none text-white ring-2 ring-cream">
      {count > 99 ? "99+" : count}
    </span>
  );
}
