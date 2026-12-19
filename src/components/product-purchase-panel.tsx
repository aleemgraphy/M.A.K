"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Minus, Plus } from "lucide-react";
import { useCart } from "./cart-provider";
import { cn } from "@/lib/cn";
import { formatUgx, getDiscountPercent } from "@/lib/format";

type PurchaseOption = {
  id: string;
  name: string;
  values: { id: string; label: string }[];
};

type PurchaseVariant = {
  id: string;
  name: string;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  lowStockThreshold: number;
  imageUrl: string | null;
  isActive: boolean;
  selections: { optionId: string; valueId: string }[];
};

export type PurchasePanelProps = {
  productId: string;
  productSlug: string;
  productName: string;
  fallbackImageUrl: string | null;
  options: PurchaseOption[];
  variants: PurchaseVariant[];
};

function selectionFromVariant(
  variant: PurchaseVariant | undefined,
  options: PurchaseOption[],
) {
  const next: Record<string, string> = {};
  if (!variant) return next;
  for (const option of options) {
    const match = variant.selections.find((selection) => selection.optionId === option.id);
    if (match) next[option.id] = match.valueId;
  }
  return next;
}

function variantMatches(
  variant: PurchaseVariant,
  options: PurchaseOption[],
  selected: Record<string, string>,
) {
  return options.every((option) => {
    const wanted = selected[option.id];
    if (!wanted) return false;
    return variant.selections.some(
      (selection) => selection.optionId === option.id && selection.valueId === wanted,
    );
  });
}

export function ProductPurchasePanel({
  productId,
  productSlug,
  productName,
  fallbackImageUrl,
  options,
  variants,
}: PurchasePanelProps) {
  const { addItem, ready } = useCart();

  const initialVariant = useMemo(() => {
    const active = variants.filter((variant) => variant.isActive);
    return (
      active.find((variant) => variant.stock > 0) ?? active[0] ?? variants[0] ?? null
    );
  }, [variants]);

  const [selected, setSelected] = useState<Record<string, string>>(() =>
    selectionFromVariant(initialVariant ?? undefined, options),
  );
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const matchedVariant = useMemo(() => {
    if (options.length === 0) {
      return variants.find((variant) => variant.isActive) ?? variants[0] ?? null;
    }
    return (
      variants.find(
        (variant) => variant.isActive && variantMatches(variant, options, selected),
      ) ?? null
    );
  }, [options, selected, variants]);

  const maxQuantity = Math.max(1, Math.min(matchedVariant?.stock ?? 0, 20));

  const isAvailable = Boolean(matchedVariant && matchedVariant.isActive && matchedVariant.stock > 0);
  const isLowStock =
    isAvailable &&
    matchedVariant !== null &&
    matchedVariant.stock <= matchedVariant.lowStockThreshold;
  const discount = matchedVariant
    ? getDiscountPercent(matchedVariant.price, matchedVariant.compareAtPrice)
    : null;

  function chooseValue(optionId: string, valueId: string) {
    setSelected((current) => ({ ...current, [optionId]: valueId }));
    setQuantity(1);
    setAdded(false);
  }

  function optionValueAvailable(optionId: string, valueId: string) {
    if (selected[optionId] === valueId) return true;
    const candidate = { ...selected, [optionId]: valueId };
    return variants.some(
      (variant) => variant.isActive && variantMatches(variant, options, candidate),
    );
  }

  function handleAdd() {
    if (!matchedVariant || !isAvailable) return;
    addItem(
      {
        variantId: matchedVariant.id,
        productId,
        slug: productSlug,
        productName,
        variantName: matchedVariant.name,
        price: matchedVariant.price,
        compareAtPrice: matchedVariant.compareAtPrice,
        imageUrl: matchedVariant.imageUrl ?? fallbackImageUrl,
        stock: matchedVariant.stock,
      },
      quantity,
    );
    setAdded(true);
  }

  if (!matchedVariant) {
    return (
      <div className="mt-7 rounded-3xl border border-line bg-white p-5 text-sm text-muted">
        This product is not available to order right now.
      </div>
    );
  }

  return (
    <div className="mt-7">
      <div className="flex flex-wrap items-end gap-x-3 gap-y-1">
        <span className="font-display text-[2.1rem] font-medium leading-none tracking-[-0.03em] text-plum-950">
          {formatUgx(matchedVariant.price)}
        </span>
        {matchedVariant.compareAtPrice &&
        matchedVariant.compareAtPrice > matchedVariant.price ? (
          <>
            <span className="pb-0.5 text-sm font-medium text-muted/70 line-through">
              {formatUgx(matchedVariant.compareAtPrice)}
            </span>
            {discount ? (
              <span className="mb-0.5 rounded-full bg-blush-100 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.08em] text-plum-800">
                Save {discount}%
              </span>
            ) : null}
          </>
        ) : null}
      </div>

      {options.map((option) => (
        <fieldset key={option.id} className="mt-6">
          <legend className="field-label">
            {option.name}
            {selected[option.id] ? (
              <span className="ml-2 font-semibold normal-case tracking-normal text-muted">
                {option.values.find((value) => value.id === selected[option.id])?.label}
              </span>
            ) : null}
          </legend>
          <div className="flex flex-wrap gap-2">
            {option.values.map((value) => {
              const active = selected[option.id] === value.id;
              const available = optionValueAvailable(option.id, value.id);
              return (
                <button
                  key={value.id}
                  type="button"
                  aria-pressed={active}
                  disabled={!available}
                  onClick={() => chooseValue(option.id, value.id)}
                  className={cn(
                    "rounded-full border px-4 py-2.5 text-sm font-bold transition",
                    active
                      ? "border-plum-800 bg-plum-800 text-white shadow-[0_8px_18px_-12px_rgba(43,16,63,0.8)]"
                      : "border-line bg-white text-plum-900 hover:border-orchid-500 hover:bg-lilac-50",
                    !available &&
                      "cursor-not-allowed border-line/60 text-muted/40 line-through hover:border-line/60 hover:bg-white",
                  )}
                >
                  {value.label}
                </button>
              );
            })}
          </div>
        </fieldset>
      ))}

      <div className="mt-6 flex items-center gap-3">
        <div className="inline-flex items-center rounded-full border border-line bg-white">
          <button
            type="button"
            aria-label="Decrease quantity"
            disabled={quantity <= 1 || !isAvailable}
            onClick={() => setQuantity((value) => Math.max(1, value - 1))}
            className="flex h-11 w-11 items-center justify-center rounded-full text-plum-900 transition hover:bg-lilac-50 disabled:cursor-not-allowed disabled:opacity-35"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-7 text-center text-sm font-extrabold text-plum-950" aria-live="polite">
            {quantity}
          </span>
          <button
            type="button"
            aria-label="Increase quantity"
            disabled={quantity >= maxQuantity || !isAvailable}
            onClick={() =>
              setQuantity((value) => Math.min(maxQuantity, value + 1))
            }
            className="flex h-11 w-11 items-center justify-center rounded-full text-plum-900 transition hover:bg-lilac-50 disabled:cursor-not-allowed disabled:opacity-35"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <button
          type="button"
          disabled={!isAvailable || !ready}
          onClick={handleAdd}
          className="btn-primary h-[50px] flex-1"
        >
          {!isAvailable ? "Out of stock" : added ? "Added to bag" : "Add to bag"}
          {isAvailable && added ? (
            <Check className="h-4 w-4" />
          ) : isAvailable ? (
            <ArrowRight className="h-4 w-4" />
          ) : null}
        </button>
      </div>

      <div className="mt-3 flex min-h-6 items-center justify-between gap-3 text-xs">
        {isAvailable ? (
          <span
            className={cn(
              "inline-flex items-center gap-1.5 font-bold",
              isLowStock ? "text-amber-800" : "text-emerald-800",
            )}
          >
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                isLowStock ? "bg-amber-500" : "bg-emerald-600",
              )}
            />
            {isLowStock ? `Only ${matchedVariant.stock} left` : "In stock · ready to order"}
          </span>
        ) : (
          <span className="font-bold text-rose-700">This option is currently sold out</span>
        )}
        {added ? (
          <Link
            href="/cart"
            className="font-extrabold text-plum-800 underline decoration-orchid-400 decoration-2 underline-offset-4"
          >
            View your bag
          </Link>
        ) : (
          <span className="text-muted/75">Pay via mobile money after confirmation</span>
        )}
      </div>
    </div>
  );
}
