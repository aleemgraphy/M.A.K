"use client";

import { useActionState } from "react";
import { CheckCircle2, ChevronDown, Loader2 } from "lucide-react";
import {
  updateOrderStatusAction,
  type OrderActionState,
} from "@/app/actions/admin";
import {
  ACTION_LABELS,
  getPrimaryNextStatus,
  type OrderStatusValue,
} from "@/lib/order-status";
import { cn } from "@/lib/cn";

function TransitionForm({
  orderId,
  nextStatus,
  primary = false,
  requireNote = false,
  blockReason,
}: {
  orderId: string;
  nextStatus: OrderStatusValue;
  primary?: boolean;
  requireNote?: boolean;
  blockReason?: string | null;
}) {
  const [state, formAction, pending] = useActionState<
    OrderActionState | null,
    FormData
  >(updateOrderStatusAction.bind(null, orderId, nextStatus), null);

  if (state?.ok) {
    return (
      <div
        role="status"
        className="flex items-start gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-xs leading-5 text-emerald-900"
      >
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
        <span>{state.message}</span>
      </div>
    );
  }

  const destructive = nextStatus === "CANCELLED" || nextStatus === "REFUNDED";

  return (
    <form action={formAction} className={primary ? "space-y-3" : "space-y-3"}>
      {!primary || requireNote ? (
        <div>
          <label
            htmlFor={`note-${orderId}-${nextStatus}`}
            className="field-label"
          >
            {nextStatus === "REFUNDED"
              ? "Refund note"
              : nextStatus === "CANCELLED"
                ? "Reason / note (recommended)"
                : "Note (optional)"}
          </label>
          <textarea
            id={`note-${orderId}-${nextStatus}`}
            name="note"
            required={requireNote}
            maxLength={1000}
            placeholder={
              nextStatus === "REFUNDED"
                ? "e.g. Refund sent via MTN MoMo on 21 Dec — ref 12345"
                : nextStatus === "CANCELLED"
                  ? "e.g. Customer requested cancellation"
                  : "Add a note for the order timeline"
            }
            className="field-textarea min-h-20"
            disabled={pending || Boolean(blockReason)}
          />
          {nextStatus === "REFUNDED" ? (
            <p className="field-help">
              Required. The refund itself is made offline; this records it on the order.
              Stock is not automatically added back on a refund.
            </p>
          ) : null}
        </div>
      ) : null}

      {blockReason ? (
        <p className="rounded-2xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-xs leading-5 text-amber-950">
          {blockReason}
        </p>
      ) : null}

      {state?.error ? (
        <p role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs leading-5 text-rose-900">
          {state.error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending || Boolean(blockReason)}
        className={cn(
          primary
            ? "btn-primary w-full"
            : destructive
              ? "btn-danger w-full"
              : "btn-secondary w-full",
          "py-3 text-xs",
        )}
      >
        {pending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Updating…
          </>
        ) : (
          ACTION_LABELS[nextStatus] ?? nextStatus
        )}
      </button>
    </form>
  );
}

export function OrderStatusActions({
  orderId,
  currentStatus,
  transitions,
  hasPaymentReference,
}: {
  orderId: string;
  currentStatus: OrderStatusValue;
  transitions: OrderStatusValue[];
  hasPaymentReference: boolean;
}) {
  const primaryNext = getPrimaryNextStatus(currentStatus);
  const primary = primaryNext && transitions.includes(primaryNext) ? primaryNext : null;
  const others = transitions.filter((status) => status !== primary);
  const blockReason =
    primary === "PAID" && !hasPaymentReference
      ? "The customer has not submitted a payment reference yet. Once they do, you can verify it and mark this order Paid."
      : null;

  return (
    <div>
      {primary ? (
        <TransitionForm
          key={`${orderId}-${currentStatus}-${primary}`}
          orderId={orderId}
          nextStatus={primary}
          primary
          blockReason={blockReason}
        />
      ) : null}

      {others.length > 0 ? (
        <details className="group mt-4">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-2xl border border-line bg-white px-3.5 py-3 text-xs font-extrabold text-plum-900 [&::-webkit-details-marker]:hidden">
            More actions
            <ChevronDown className="h-3.5 w-3.5 text-muted transition group-open:rotate-180" />
          </summary>
          <div className="mt-3 space-y-4 border-t border-line pt-4">
            {others.map((status) => (
              <div key={status}>
                <p className="mb-2 text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted">
                  {ACTION_LABELS[status] ?? status}
                </p>
                <TransitionForm
                  key={`${orderId}-${currentStatus}-${status}`}
                  orderId={orderId}
                  nextStatus={status}
                  requireNote={status === "REFUNDED"}
                  blockReason={
                    status === "PAID" && !hasPaymentReference
                      ? "No payment reference has been submitted. Confirm the customer paid before using this override."
                      : null
                  }
                />
              </div>
            ))}
          </div>
        </details>
      ) : null}

      {!primary && others.length === 0 ? (
        <p className="rounded-2xl bg-lilac-50 px-4 py-3 text-xs leading-5 text-muted">
          This order has reached the end of its current journey. No further status
          changes are available.
        </p>
      ) : null}
    </div>
  );
}
