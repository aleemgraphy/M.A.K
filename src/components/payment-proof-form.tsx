"use client";

import { useActionState } from "react";
import { CheckCircle2, Loader2, Upload } from "lucide-react";
import {
  submitPaymentAction,
  type PaymentActionState,
} from "@/app/actions/payment";
import { cn } from "@/lib/cn";

export function PaymentProofForm({
  token,
  existingMethod,
  existingReference,
  hasExisting,
}: {
  token: string;
  existingMethod?: string | null;
  existingReference?: string | null;
  hasExisting: boolean;
}) {
  const [state, formAction, pending] = useActionState<
    PaymentActionState | null,
    FormData
  >(submitPaymentAction.bind(null, token), null);

  if (state?.ok) {
    return (
      <div
        role="status"
        className="flex items-start gap-3 rounded-[22px] border border-emerald-200 bg-emerald-50 p-4 text-sm leading-6 text-emerald-900"
      >
        <CheckCircle2 className="mt-1 h-5 w-5 shrink-0" />
        <div>
          <p className="font-extrabold">Payment details received.</p>
          <p className="mt-0.5">{state.message}</p>
        </div>
      </div>
    );
  }

  const defaultMethod = existingMethod ?? "MTN_MOMO";

  return (
    <form action={formAction} className="space-y-5">
      <fieldset>
        <legend className="field-label">Which number did you pay from?</legend>
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          {[
            { value: "MTN_MOMO", label: "MTN Mobile Money", hint: "MoMo" },
            { value: "AIRTEL_MONEY", label: "Airtel Money", hint: "Airtel" },
          ].map((method) => (
            <label
              key={method.value}
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-2xl border border-line bg-white p-4 transition",
                "has-[:checked]:border-plum-800 has-[:checked]:bg-lilac-50 has-[:checked]:shadow-[0_10px_30px_-22px_rgba(43,16,63,0.7)]",
              )}
            >
              <input
                type="radio"
                name="method"
                value={method.value}
                defaultChecked={defaultMethod === method.value}
                required
                className="h-4 w-4"
              />
              <span>
                <span className="block text-sm font-extrabold text-plum-950">
                  {method.label}
                </span>
                <span className="mt-0.5 block text-[11px] font-semibold text-muted">
                  {method.hint} transaction
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="payment-reference" className="field-label">
          Transaction reference
        </label>
        <input
          id="payment-reference"
          name="reference"
          required
          minLength={4}
          maxLength={80}
          defaultValue={existingReference ?? ""}
          placeholder="e.g. MP2607.1234.A56789"
          autoComplete="off"
          autoCapitalize="characters"
          className="field-input"
          disabled={pending}
        />
        <p className="field-help">
          Find this in the confirmation SMS from your mobile-money provider. It is not
          your phone number or the amount sent.
        </p>
      </div>

      <div>
        <label htmlFor="payment-receipt" className="field-label">
          Receipt screenshot <span className="normal-case tracking-normal text-muted/70">(optional)</span>
        </label>
        <label
          htmlFor="payment-receipt"
          className="flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-lilac-400 bg-lilac-50/60 px-4 py-3.5 transition hover:border-orchid-500 hover:bg-lilac-50"
        >
          <Upload className="h-4 w-4 shrink-0 text-plum-600" />
          <span className="text-xs font-semibold leading-5 text-muted">
            Upload a screenshot or PDF — optional, but it helps us verify faster.
          </span>
          <input
            id="payment-receipt"
            type="file"
            name="receipt"
            accept="image/jpeg,image/png,image/webp,application/pdf"
            className="sr-only"
            disabled={pending}
          />
        </label>
        <p className="field-help">JPG, PNG, WebP or PDF · up to 8 MB. Stored privately for M.A.K to verify.</p>
      </div>

      {state?.error ? (
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm leading-6 text-rose-900"
        >
          {state.error}
        </div>
      ) : null}

      <button type="submit" disabled={pending} className="btn-primary w-full py-3.5">
        {pending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Submitting…
          </>
        ) : hasExisting ? (
          "Update payment details"
        ) : (
          "Submit payment reference"
        )}
      </button>
    </form>
  );
}
