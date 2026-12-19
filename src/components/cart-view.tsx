"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShieldCheck, ShoppingBag, Trash2, Truck } from "lucide-react";
import { useCart } from "./cart-provider";
import { formatUgx } from "@/lib/format";

export function CartView({
  freeDeliveryThreshold,
}: {
  freeDeliveryThreshold: number | null;
}) {
  const { items, count, subtotal, ready, updateQuantity, removeItem } = useCart();

  if (!ready) {
    return (
      <div className="grid gap-8 lg:grid-cols-[1.4fr_0.6fr]">
        <div className="space-y-4">
          {[0, 1].map((item) => (
            <div key={item} className="h-32 animate-pulse rounded-[26px] bg-lilac-100" />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-[28px] bg-lilac-100" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="panel flex flex-col items-center px-6 py-16 text-center sm:py-20">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-lilac-100 text-plum-700">
          <ShoppingBag className="h-7 w-7" strokeWidth={1.6} />
        </span>
        <p className="eyebrow mt-6">Your bag is waiting</p>
        <h1 className="mt-2 font-display text-4xl font-medium tracking-[-0.03em] text-plum-950">
          A little ritual goes a long way.
        </h1>
        <p className="mt-3 max-w-md text-sm leading-7 text-muted">
          Your bag is empty for now. Explore the collection and add something that feels
          like you.
        </p>
        <Link href="/shop" className="btn-primary mt-7">
          Explore the collection
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  const remainingForFreeDelivery =
    freeDeliveryThreshold !== null && subtotal < freeDeliveryThreshold
      ? freeDeliveryThreshold - subtotal
      : null;

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1.35fr_0.65fr] lg:gap-12">
      <div>
        <div className="flex items-center justify-between">
          <h1 className="font-display text-4xl font-medium tracking-[-0.035em] text-plum-950 sm:text-5xl">
            Your bag
          </h1>
          <span className="text-xs font-extrabold uppercase tracking-[0.14em] text-plum-700/70">
            {count} {count === 1 ? "item" : "items"}
          </span>
        </div>

        {freeDeliveryThreshold !== null ? (
          <div className="mt-5 rounded-[22px] border border-line bg-white/70 px-4 py-3.5">
            {remainingForFreeDelivery === null ? (
              <p className="flex items-center gap-2 text-xs font-extrabold text-emerald-800">
                <Truck className="h-4 w-4" />
                You’ve unlocked free delivery.
              </p>
            ) : (
              <>
                <p className="flex items-center justify-between gap-3 text-xs font-semibold text-muted">
                  <span className="inline-flex items-center gap-2">
                    <Truck className="h-4 w-4 text-plum-600" />
                    Add {formatUgx(remainingForFreeDelivery)} more for free delivery.
                  </span>
                </p>
                <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-lilac-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-orchid-500 to-plum-700 transition-all"
                    style={{
                      width: `${Math.min(100, Math.round((subtotal / freeDeliveryThreshold) * 100))}%`,
                    }}
                  />
                </div>
              </>
            )}
          </div>
        ) : null}

        <ul className="mt-5 divide-y divide-line rounded-[28px] border border-line bg-white px-5 shadow-card sm:px-6">
          {items.map((item) => (
            <li key={item.variantId} className="flex gap-4 py-5 sm:gap-5">
              <Link
                href={`/product/${item.slug}`}
                className="relative h-[112px] w-[90px] shrink-0 overflow-hidden rounded-[20px] bg-lilac-100 sm:h-[128px] sm:w-[104px]"
              >
                {item.imageUrl ? (
                  <Image
                    src={item.imageUrl}
                    alt={item.productName}
                    fill
                    sizes="104px"
                    className="object-cover"
                  />
                ) : null}
              </Link>

              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      href={`/product/${item.slug}`}
                      className="text-[15px] font-extrabold leading-tight text-plum-950 transition hover:text-plum-700"
                    >
                      {item.productName}
                    </Link>
                    <p className="mt-1.5 text-xs font-semibold text-muted">
                      {item.variantName}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Remove ${item.productName} from your bag`}
                    onClick={() => removeItem(item.variantId)}
                    className="shrink-0 rounded-full p-2 text-muted/60 transition hover:bg-rose-50 hover:text-rose-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-4">
                  <div className="inline-flex items-center rounded-full border border-line bg-white">
                    <button
                      type="button"
                      aria-label={`Decrease quantity of ${item.productName}`}
                      disabled={item.quantity <= 1}
                      onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                      className="flex h-9 w-9 items-center justify-center rounded-full text-plum-900 transition hover:bg-lilac-50 disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-6 text-center text-xs font-extrabold text-plum-950">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label={`Increase quantity of ${item.productName}`}
                      disabled={item.quantity >= Math.min(item.stock, 20)}
                      onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                      className="flex h-9 w-9 items-center justify-center rounded-full text-plum-900 transition hover:bg-lilac-50 disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-extrabold text-plum-950">
                      {formatUgx(item.price * item.quantity)}
                    </p>
                    {item.quantity > 1 ? (
                      <p className="mt-0.5 text-[11px] text-muted">
                        {formatUgx(item.price)} each
                      </p>
                    ) : null}
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <Link
          href="/shop"
          className="mt-5 inline-flex items-center gap-2 text-sm font-extrabold text-plum-700 transition hover:text-orchid-600"
        >
          <span aria-hidden="true">←</span> Continue shopping
        </Link>
      </div>

      <aside className="panel p-6 sm:p-7 lg:sticky lg:top-[100px]">
        <p className="eyebrow">Order summary</p>
        <div className="mt-5 space-y-3 text-sm">
          <div className="flex items-center justify-between text-muted">
            <span>Subtotal</span>
            <span className="font-bold text-plum-950">{formatUgx(subtotal)}</span>
          </div>
          <div className="flex items-center justify-between text-muted">
            <span>Delivery</span>
            <span className="text-right text-xs font-semibold">Calculated at checkout</span>
          </div>
        </div>
        <div className="mt-5 flex items-end justify-between border-t border-line pt-5">
          <span className="text-sm font-extrabold text-plum-950">Total so far</span>
          <span className="font-display text-3xl font-medium tracking-[-0.03em] text-plum-950">
            {formatUgx(subtotal)}
          </span>
        </div>
        <Link href="/checkout" className="btn-primary mt-6 w-full py-4">
          Continue to checkout
          <ArrowRight className="h-4 w-4" />
        </Link>
        <p className="mt-4 flex items-start gap-2 text-[11px] leading-5 text-muted">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-plum-600" />
          No online payment is taken here. M.A.K confirms your order first, then sends
          MTN MoMo or Airtel Money instructions.
        </p>
      </aside>
    </div>
  );
}
