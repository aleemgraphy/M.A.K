"use client";

import { useActionState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import {
  subscribeToNewsletter,
  type NewsletterState,
} from "@/app/actions/newsletter";

export function NewsletterForm() {
  const [state, formAction, pending] = useActionState<NewsletterState | null, FormData>(
    subscribeToNewsletter,
    null,
  );

  return (
    <div>
      <form action={formAction} className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="Your email address"
          className="min-w-0 flex-1 rounded-full border border-white/15 bg-white/[0.08] px-5 py-3 text-sm text-white outline-none placeholder:text-lilac-200/55 focus:border-orchid-400 focus:ring-4 focus:ring-orchid-500/20"
          disabled={pending}
        />
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
        />
        <button
          type="submit"
          disabled={pending}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-extrabold text-plum-900 transition hover:bg-lilac-100 disabled:opacity-60"
        >
          {pending ? "Joining…" : "Join the list"}
          {pending ? null : <ArrowRight className="h-4 w-4" />}
        </button>
      </form>
      {state?.ok ? (
        <p className="mt-3 flex items-center gap-2 text-xs font-semibold text-lilac-100">
          <CheckCircle2 className="h-4 w-4 text-orchid-400" />
          {state.message}
        </p>
      ) : null}
      {state?.error ? (
        <p className="mt-3 text-xs font-semibold text-amber-200">{state.error}</p>
      ) : null}
      <p className="mt-3 text-[11px] leading-relaxed text-lilac-200/55">
        Occasional rituals, new arrivals and small offers. Unsubscribe whenever you like.
      </p>
    </div>
  );
}
