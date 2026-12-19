import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Globe2,
  Mail,
  MapPin,
  MessageCircle,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import {
  deleteDeliveryZoneAction,
  saveDeliveryZoneAction,
  updateSettingsAction,
} from "@/app/actions/admin";
import { formatUgx } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { getStoreSettings } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Settings",
};

export const dynamic = "force-dynamic";

const savedCopy: Record<string, string> = {
  store: "Store settings saved. New copies of instructions and delivery thresholds are live.",
  zone: "Delivery zone saved. Checkout will use the updated fee for active zones.",
  "zone-deleted": "Delivery zone removed.",
};

export default async function AdminSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const query = await searchParams;
  const [settings, zones] = await Promise.all([
    getStoreSettings(),
    prisma.deliveryZone.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: { _count: { select: { orders: true } } },
    }),
  ]);

  const nextSortOrder =
    zones.reduce((max, zone) => Math.max(max, zone.sortOrder), 0) + 1;

  return (
    <div>
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Store operations</p>
          <h1 className="mt-2.5 font-display text-[2.6rem] font-medium leading-[0.98] tracking-[-0.04em] text-plum-950 sm:text-5xl">
            Settings
          </h1>
          <p className="mt-3 max-w-[660px] text-sm leading-6 text-muted">
            The details customers see when they order: how to reach M.A.K, where we
            deliver, what it costs and how to pay by mobile money.
          </p>
        </div>
      </header>

      {query.saved && savedCopy[query.saved] ? (
        <div
          role="status"
          className="mt-6 flex items-start gap-3 rounded-[22px] border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-sm leading-6 text-emerald-900"
        >
          <CheckCircle2 className="mt-1 h-4 w-4 shrink-0" />
          <span>{savedCopy[query.saved]}</span>
        </div>
      ) : null}
      {query.error ? (
        <div
          role="alert"
          className="mt-6 flex items-start gap-3 rounded-[22px] border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm leading-6 text-rose-900"
        >
          <AlertCircle className="mt-1 h-4 w-4 shrink-0" />
          <span>{query.error}</span>
        </div>
      ) : null}

      <div className="mt-7 grid items-start gap-5 xl:grid-cols-[1.05fr_0.95fr]">
        <form action={updateSettingsAction} className="panel p-5 sm:p-7">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-lilac-100 text-plum-700">
              <Mail className="h-[18px] w-[18px]" />
            </span>
            <div>
              <p className="eyebrow">Contact &amp; messaging</p>
              <h2 className="mt-1 font-display text-2xl font-medium tracking-[-0.025em] text-plum-950">
                How M.A.K talks to customers
              </h2>
            </div>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="support-email" className="field-label">
                Customer support email
              </label>
              <input
                id="support-email"
                name="supportEmail"
                type="email"
                defaultValue={settings.supportEmail}
                required
                className="field-input"
              />
            </div>
            <div>
              <label htmlFor="support-phone" className="field-label">
                Customer support phone
              </label>
              <input
                id="support-phone"
                name="supportPhone"
                defaultValue={settings.supportPhone}
                required
                className="field-input"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="owner-alert-email" className="field-label">
                Owner alert email
              </label>
              <input
                id="owner-alert-email"
                name="ownerAlertEmail"
                type="email"
                defaultValue={settings.ownerAlertEmail ?? ""}
                placeholder="Where new-order and payment alerts should go"
                className="field-input"
              />
              <p className="field-help">
                New orders and payment submissions are emailed here via Resend. Use an
                address you actually monitor once a sending domain is connected.
              </p>
            </div>
          </div>

          <div className="mt-8 border-t border-line pt-6">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-lilac-100 text-plum-700">
                <Globe2 className="h-[18px] w-[18px]" />
              </span>
              <div>
                <p className="eyebrow">Delivery threshold</p>
                <h2 className="mt-1 font-display text-2xl font-medium tracking-[-0.025em] text-plum-950">
                  A little thank-you
                </h2>
              </div>
            </div>
            <div className="mt-5">
              <label htmlFor="free-threshold" className="field-label">
                Free-delivery threshold (UGX)
              </label>
              <input
                id="free-threshold"
                name="freeDeliveryThreshold"
                type="number"
                min={0}
                step={1}
                defaultValue={settings.freeDeliveryThreshold ?? ""}
                placeholder="Leave blank to charge the zone fee on every order"
                className="field-input"
              />
              <p className="field-help">
                Based on item subtotal before delivery.{" "}
                {settings.freeDeliveryThreshold !== null
                  ? `Currently: free delivery on bags of ${formatUgx(settings.freeDeliveryThreshold)} or more.`
                  : "Currently: no free-delivery threshold."}
              </p>
            </div>
          </div>

          <div className="mt-8 border-t border-line pt-6">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-lilac-100 text-plum-700">
                <MessageCircle className="h-[18px] w-[18px]" />
              </span>
              <div>
                <p className="eyebrow">Manual payment instructions</p>
                <h2 className="mt-1 font-display text-2xl font-medium tracking-[-0.025em] text-plum-950">
                  How to pay by mobile money
                </h2>
              </div>
            </div>
            <p className="mt-3 text-xs leading-6 text-muted">
              These words appear on every confirmed order page and in the “awaiting
              payment” email. Make sure the collection number, merchant name and steps are
              correct. This website never asks for a mobile-money PIN.
            </p>
            <div className="mt-4 space-y-4">
              <div>
                <label htmlFor="mtn-instructions" className="field-label">
                  MTN Mobile Money instructions
                </label>
                <textarea
                  id="mtn-instructions"
                  name="mtnInstructions"
                  defaultValue={settings.mtnInstructions}
                  required
                  rows={4}
                  className="field-textarea"
                />
              </div>
              <div>
                <label htmlFor="airtel-instructions" className="field-label">
                  Airtel Money instructions
                </label>
                <textarea
                  id="airtel-instructions"
                  name="airtelInstructions"
                  defaultValue={settings.airtelInstructions}
                  required
                  rows={4}
                  className="field-textarea"
                />
              </div>
            </div>
          </div>

          <div className="mt-6 flex justify-end border-t border-line pt-6">
            <button type="submit" className="btn-primary">
              <Save className="h-4 w-4" />
              Save store settings
            </button>
          </div>
           <p className="mt-4 text-[11px] leading-5 text-muted">
              The seeded contact details, delivery fees and payment instructions are
              placeholders for the review build. Replace them with M.A.K’s approved
              information before public launch.
            </p>
        </form>

        <section id="zones" className="scroll-mt-28">
          <div className="panel p-5 sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-lilac-100 text-plum-700">
                  <MapPin className="h-[18px] w-[18px]" />
                </span>
                <div>
                  <p className="eyebrow">Delivery areas</p>
                  <h2 className="mt-1 font-display text-2xl font-medium tracking-[-0.025em] text-plum-950">
                    Zones &amp; flat fees
                  </h2>
                </div>
              </div>
              <span className="text-[11px] font-bold text-muted">
                {zones.length} {zones.length === 1 ? "zone" : "zones"}
              </span>
            </div>
            <p className="mt-4 text-xs leading-6 text-muted">
              Customers choose one active zone at checkout. The fee is charged per order
              unless the free-delivery threshold is reached. Inactive zones disappear from
              checkout but stay here for your records.
            </p>

            <div className="mt-6 space-y-3">
              {zones.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-lilac-300 px-4 py-4 text-xs leading-5 text-muted">
                  No delivery zones yet. Add one below so customers can complete checkout.
                </p>
              ) : null}
              {zones.map((zone) => (
                <div key={zone.id} className="rounded-[24px] border border-line bg-lilac-25/70 p-4">
                  <form action={saveDeliveryZoneAction} className="space-y-3">
                    <input type="hidden" name="id" value={zone.id} />
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-plum-700">
                        {zone.name}
                      </p>
                      <span className="text-[11px] font-bold text-muted">
                        {zone._count.orders} {zone._count.orders === 1 ? "order" : "orders"} on record
                      </span>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-[1.4fr_0.75fr_0.55fr]">
                      <div>
                        <label htmlFor={`zone-name-${zone.id}`} className="field-label">
                          Zone name
                        </label>
                        <input
                          id={`zone-name-${zone.id}`}
                          name="name"
                          defaultValue={zone.name}
                          required
                          className="field-input py-2.5 text-xs"
                        />
                      </div>
                      <div>
                        <label htmlFor={`zone-fee-${zone.id}`} className="field-label">
                          Flat fee (UGX)
                        </label>
                        <input
                          id={`zone-fee-${zone.id}`}
                          name="fee"
                          type="number"
                          min={0}
                          step={1}
                          defaultValue={zone.fee}
                          required
                          className="field-input py-2.5 text-xs"
                        />
                      </div>
                      <div>
                        <label htmlFor={`zone-sort-${zone.id}`} className="field-label">
                          Sort
                        </label>
                        <input
                          id={`zone-sort-${zone.id}`}
                          name="sortOrder"
                          type="number"
                          min={0}
                          step={1}
                          defaultValue={zone.sortOrder}
                          className="field-input py-2.5 text-xs"
                        />
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-plum-900">
                        <input
                          type="checkbox"
                          name="isActive"
                          defaultChecked={zone.isActive}
                          className="h-4 w-4"
                        />
                        Active at checkout
                      </label>
                      <button type="submit" className="btn-secondary btn-small text-xs">
                        <Save className="h-3.5 w-3.5" />
                        Save zone
                      </button>
                    </div>
                  </form>
                  {zone._count.orders === 0 ? (
                    <form action={deleteDeliveryZoneAction} className="mt-3 border-t border-line pt-3">
                      <input type="hidden" name="id" value={zone.id} />
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1.5 text-[11px] font-bold text-rose-700 transition hover:text-rose-900"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete unused zone
                      </button>
                    </form>
                  ) : null}
                </div>
              ))}
            </div>
          </div>

          <div className="panel mt-5 p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <Plus className="h-4 w-4 text-plum-600" />
              <p className="eyebrow">Add a delivery zone</p>
            </div>
            <form action={saveDeliveryZoneAction} className="mt-4 space-y-3">
              <div className="grid gap-3 sm:grid-cols-[1.4fr_0.75fr_0.55fr]">
                <div>
                  <label htmlFor="new-zone-name" className="field-label">
                    Zone name
                  </label>
                  <input
                    id="new-zone-name"
                    name="name"
                    placeholder="e.g. Gulu & Arua"
                    required
                    className="field-input py-2.5 text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="new-zone-fee" className="field-label">
                    Flat fee (UGX)
                  </label>
                  <input
                    id="new-zone-fee"
                    name="fee"
                    type="number"
                    min={0}
                    step={1}
                    placeholder="e.g. 20000"
                    required
                    className="field-input py-2.5 text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="new-zone-sort" className="field-label">
                    Sort
                  </label>
                  <input
                    id="new-zone-sort"
                    name="sortOrder"
                    type="number"
                    min={0}
                    step={1}
                    defaultValue={nextSortOrder}
                    className="field-input py-2.5 text-xs"
                  />
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-plum-900">
                  <input type="checkbox" name="isActive" defaultChecked className="h-4 w-4" />
                  Make active at checkout
                </label>
                <button type="submit" className="btn-primary btn-small text-xs">
                  <Plus className="h-3.5 w-3.5" />
                  Add zone
                </button>
              </div>
            </form>
          </div>
        </section>
      </div>

      <p className="mt-6 text-xs leading-6 text-muted">
        Looking for homepage copy, promo codes or staff accounts? Those are deliberately
        deferred from the Launch Core.{" "}
        <Link href="/admin" className="font-extrabold text-plum-700 underline decoration-orchid-400 underline-offset-2">
          Back to the cockpit
        </Link>
        .
      </p>
    </div>
  );
}
