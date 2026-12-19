import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SignUp } from "@clerk/nextjs";
import { getViewer, safeNextPath } from "@/lib/auth";
import { isClerkConfigured, isDemoMode } from "@/lib/config";

export const metadata: Metadata = {
  title: "Create an account",
  robots: { index: false, follow: false },
};

export default async function SignUpPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const query = await searchParams;
  const viewer = await getViewer();
  if (viewer) redirect(viewer.isAdmin ? "/admin" : "/account");

  const next = safeNextPath(query.next, "/account");

  if (isDemoMode()) {
    redirect(`/sign-in?next=${encodeURIComponent(next)}`);
  }

  if (!isClerkConfigured()) {
    redirect("/sign-in");
  }

  return (
    <section className="container-mak flex justify-center py-12 sm:py-16">
      <div className="w-full max-w-md">
        <div className="mb-7 text-center">
          <p className="eyebrow">A little more you</p>
          <h1 className="mt-2 font-display text-4xl font-medium tracking-[-0.035em] text-plum-950">
            Create your M.A.K account
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted">
            Optional, always. An account keeps your order history in one place.
          </p>
        </div>
        <div className="flex justify-center">
          <SignUp fallbackRedirectUrl={next} />
        </div>
      </div>
    </section>
  );
}
