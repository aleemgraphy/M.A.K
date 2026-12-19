"use client";

import { useMemo, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Loader2,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { placeOrderAction } from "@/app/actions/checkout";
import { useCart } from "./cart-provider";
import { formatUgx } from "@/lib/format";
import { calculateOrderTotals } from "@/lib/pricing";

type ZoneOption = { id: string; name: string; fee: number };
type CheckoutViewer = { name: string; email: string } | null;

export function CheckoutForm({
  zones,
  freeDeliveryThreshold,
  viewer,
}: {
  zones: ZoneOption[];
  freeDeliveryThreshold: number | null;
  viewer: CheckoutViewer;
}) {
  const router = useRouter();
  const { items, subtotal, ready, clearCart } = useCart();
  const [zoneId, setZoneId] = useState(zones[0]?.id ?? "");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestKeyRef = useRef<string | null>(null);

  const selectedZone = useMemo(
    () => zones.find((zone) => zone.id === zoneId) ?? null,
    [zoneId, zones],
  );
  const { deliveryFee, total } = calculateOrderTotals(
    items.map((item) => ({ unitPrice: item.price, quantity: item.quantity })),
    selectedZone?.fee ?? 0,
    freeDeliveryThreshold,
  );
  const getsFreeDelivery =
    freeDeliveryThreshold !== null && subtotal >= freeDeliveryThreshold;
  const remainingForFreeDelivery =
    freeDeliveryThreshold !== null && subtotal < freeDeliveryThreshold
      ? freeDeliveryThreshold - subtotal
      : null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || !ready || items.length === 0) return;
    setError(null);
    setPending(true);

    if (!requestKeyRef.current) requestKeyRef.current = crypto.randomUUID();
    const formData = new FormData(event.currentTarget);

    try {
      const result = await placeOrderAction({
        contactName: formData.get("contactName"),
        contactEmail: formData.get("contactEmail"),
        contactPhone: formData.get("contactPhone"),
        deliveryZoneId: formData.get("deliveryZoneId"),
        deliveryArea: formData.get("deliveryArea"),
        deliveryAddress: formData.get("deliveryAddress"),
        deliveryLandmark: formData.get("deliveryLandmark"),
        customerNote: formData.get("customerNote"),
        marketingOptIn: formData.get("marketingOptIn") === "on",
        requestKey: requestKeyRef.current,
        items: items.map((item) => ({
          variantId: item.variantId,
          quantity: item.quantity,
        })),
      });

      if (result.ok) {
        clearCart();
        router.push(`/order/${result.statusToken}`);
        return;
      }
      setError(result.error);
    } catch {
      setError("We could not reach the shop just now. Please check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  if (!ready) {
    return (
      <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-4">
          {[0, 1, 2].map((item) => (
            <div key={item} className="h-44 animate-pulse rounded-[28px] bg-lilac-100" />
          ))}
        </div>
        <div className="h-80 animate-pulse rounded-[28px] bg-lilac-100" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="panel flex flex-col items-center px-6 py-16 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-lilac-100 text-plum-700">
          <ShoppingBag className="h-7 w-7" strokeWidth={1.6} />
        </span>
        <h2 className="mt-5 font-display text-3xl font-medium text-plum-950">
          Your bag is empty.
        </h2>
        <p className="mt-2 max-w-md text-sm leading-7 text-muted">
          Add a M.A.K ritual to your bag and come back to finish your order request.
        </p>
        <Link href="/shop" className="btn-primary mt-6">
          Explore the collection
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid items-start gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
      <div className="space-y-5">
        {zones.length === 0 ? (
          <div role="alert" className="rounded-[22px] border border-amber-200 bg-amber-50 px-4 py-3.5 text-sm leading-6 text-amber-900">
            Checkout is not available right now because no delivery areas are active.
            Please try again shortly.
          </div>
        ) : null}

        <section className="rounded-[28px] border border-line bg-white p-5 shadow-card sm:p-7">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-plum-800 text-xs font-extrabold text-white">1</span>
            <div>
              <h2 className="text-base font-extrabold text-plum-950">Contact details</h2>
              <p className="mt-0.5 text-xs text-muted">We’ll use these for order updates.</p>
            </div>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="checkout-name" className="field-label">
                Full name
              </label>
              <input
                id="checkout-name"
                name="contactName"
                required
                autoComplete="name"
                defaultValue={viewer?.name ?? ""}
                placeholder="e.g. Amina Nakato"
                className="field-input"
              />
            </div>
            <div>
              <label htmlFor="checkout-email" className="field-label">
                Email address
              </label>
              <input
                id="checkout-email"
                name="contactEmail"
                type="email"
                required
                autoComplete="email"
                defaultValue={viewer?.email ?? ""}
                placeholder="you@example.com"
                className="field-input"
              />
            </div>
            <div>
              <label htmlFor="checkout-phone" className="field-label">
                Phone number
              </label>
              <input
                id="checkout-phone"
                name="contactPhone"
                type="tel"
                required
                autoComplete="tel"
                placeholder="+256 7XX XXX XXX"
                className="field-input"
              />
            </div>
          </div>
        </section>

        <section className="rounded-[28px] border border-line bg-white p-5 shadow-card sm:p-7">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-plum-800 text-xs font-extrabold text-white">2</span>
            <div>
              <h2 className="text-base font-extrabold text-plum-950">Delivery details</h2>
              <p className="mt-0.5 text-xs text-muted">We deliver across Uganda.</p>
            </div>
          </div>
          <div className="mt-5 grid gap-4">
            <div>
              <label htmlFor="checkout-zone" className="field-label">
                Delivery area
              </label>
              <select
                id="checkout-zone"
                name="deliveryZoneId"
                required
                value={zoneId}
                onChange={(event) => setZoneId(event.target.value)}
                className="field-select"
              >
                {zones.map((zone) => (
                  <option key={zone.id} value={zone.id}>
                    {zone.name} — {formatUgx(zone.fee)}
                  </option>
                ))}
              </select>
              <p className="field-help">
                {getsFreeDelivery
                  ? "Your bag qualifies for free delivery."
                  : "Delivery is free once your bag reaches the threshold."}
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="checkout-area" className="field-label">
                  Town, division or district
                </label>
                <input
                  id="checkout-area"
                  name="deliveryArea"
                  required
                  autoComplete="address-level2"
                  placeholder="e.g. Ntinda, Kampala"
                  className="field-input"
                />
              </div>
              <div>
                <label htmlFor="checkout-landmark" className="field-label">
                  Nearest landmark <span className="normal-case tracking-normal text-muted/70">(optional)</span>
                </label>
                <input
                  id="checkout-landmark"
                  name="deliveryLandmark"
                  autoComplete="off"
                  placeholder="e.g. Near Capital Shoppers"
                  className="field-input"
                />
              </div>
            </div>
            <div>
              <label htmlFor="checkout-address" className="field-label">
                Street, building or area details
              </label>
              <input
                id="checkout-address"
                name="deliveryAddress"
                required
                autoComplete="street-address"
                placeholder="e.g. Plot 12, Kira Road, Flat 3B"
                className="field-input"
              />
            </div>
            <div>
              <label htmlFor="checkout-note" className="field-label">
                Order note <span className="normal-case tracking-normal text-muted/70">(optional)</span>
              </label>
              <textarea
                id="checkout-note"
                name="customerNote"
                maxLength={600}
                placeholder="Delivery instructions or anything M.A.K should know"
                className="field-textarea"
              />
            </div>
          </div>
        </section>

        <section className="rounded-[28px] border border-line bg-white p-5 shadow-card sm:p-7">
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              name="marketingOptIn"
              value="on"
              className="mt-1 h-4 w-4 rounded"
            />
            <span className="text-sm leading-6 text-muted">
              <span className="font-bold text-plum-950">Send me a little M.A.K in my inbox.</span>{" "}
              Occasional rituals, new arrivals and small offers. Unsubscribe anytime.
              We never sell your details.
            </span>
          </label>
          <p className="mt-4 text-xs leading-6 text-muted">
            By placing this order you agree to our{" "}
            <Link href="/policies/terms" className="font-bold text-plum-800 underline decoration-orchid-400 underline-offset-2">
              Terms
            </Link>{" "}
            and{" "}
            <Link href="/policies/privacy" className="font-bold text-plum-800 underline decoration-orchid-400 underline-offset-2">
              Privacy Policy
            </Link>
            .
          </p>
        </section>

        {error ? (
          <div role="alert" className="flex items-start gap-3 rounded-[22px] border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm leading-6 text-rose-900">
            <MapPin className="mt-1 h-4 w-4 shrink-0" />
            <div>
              <p>{error}</p>
              <Link href="/cart" className="mt-1 inline-block text-xs font-extrabold underline underline-offset-2">
                Review your bag
              </Link>
            </div>
          </div>
        ) : null}

        <Link
          href="/cart"
          className="inline-flex items-center gap-2 text-sm font-extrabold text-plum-700 transition hover:text-orchid-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to your bag
        </Link>
      </div>

      <aside className="panel p-5 sm:p-7 lg:sticky lg:top-[100px]">
        <div className="flex items-center justify-between">
          <p className="eyebrow">Your order</p>
          <span className="text-[11px] font-bold text-muted">
            {items.reduce((sum, item) => sum + item.quantity, 0)} items
          </span>
        </div>

        <ul className="mt-4 max-h-[320px] space-y-4 overflow-y-auto pr-1">
          {items.map((item) => (
            <li key={item.variantId} className="flex gap-3">
              <div className="relative h-[68px] w-[56px] shrink-0 overflow-hidden rounded-[14px] bg-lilac-100">
                {item.imageUrl ? (
                  <Image
                    src={item.imageUrl}
                    alt={item.productName}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                ) : null}
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-plum-800 px-1 text-[10px] font-extrabold text-white">
                  {item.quantity}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-extrabold leading-snug text-plum-950">
                  {item.productName}
                </p>
                <p className="mt-1 text-[11px] font-semibold text-muted">
                  {item.variantName}
                </p>
                <p className="mt-1 text-xs font-extrabold text-plum-900">
                  {formatUgx(item.price * item.quantity)}
                </p>
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-6 space-y-3 border-t border-line pt-5 text-sm">
          <div className="flex justify-between text-muted">
            <span>Subtotal</span>
            <span className="font-bold text-plum-950">{formatUgx(subtotal)}</span>
          </div>
          <div className="flex justify-between text-muted">
            <span>Delivery · {selectedZone?.name ?? "—"}</span>
            <span className="font-bold text-plum-950">
              {deliveryFee === 0 ? "Free" : formatUgx(deliveryFee)}
            </span>
          </div>
        </div>
        <div className="mt-4 flex items-end justify-between border-t border-line pt-5">
          <span className="text-sm font-extrabold text-plum-950">Total</span>
          <span className="font-display text-3xl font-medium tracking-[-0.03em] text-plum-950">
            {formatUgx(total)}
          </span>
        </div>

        {remainingForFreeDelivery !== null && freeDeliveryThreshold !== null ? (
          <p className="mt-3 flex items-start gap-2 rounded-2xl bg-lilac-50 px-3.5 py-3 text-[11px] leading-5 text-plum-800">
            <Truck className="mt-0.5 h-4 w-4 shrink-0" />
            Add {formatUgx(remainingForFreeDelivery)} more to unlock free delivery.
          </p>
        ) : null}

        <button
          type="submit"
          disabled={pending || zones.length === 0}
          className="btn-primary mt-6 w-full py-4"
        >
          {pending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Placing your order…
            </>
          ) : (
            <>
              Place order request
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
        <p className="mt-4 flex items-start gap-2 text-[11px] leading-5 text-muted">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-plum-600" />
          No payment is taken now. M.A.K confirms your order first, then you submit your
          mobile-money reference on your private order page.
        </p>
      </aside>
    </form>
  );
}
