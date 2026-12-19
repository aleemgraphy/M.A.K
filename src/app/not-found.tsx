import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Logo } from "@/components/logo";

export default function NotFound() {
  return (
    <main className="container-mak flex min-h-[75vh] flex-col items-center justify-center py-16 text-center">
      <Logo />
      <p className="eyebrow mt-12">404 — a little off the path</p>
      <h1 className="mt-3 max-w-[620px] font-display text-4xl font-medium leading-[1] tracking-[-0.04em] text-plum-950 sm:text-6xl">
        This page has slipped away.
      </h1>
      <p className="mt-4 max-w-md text-[15px] leading-7 text-muted">
        The page you were looking for may have moved, or the link may be out of date.
        Let’s get you back to something lovely.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-primary">
          Back to home
          <ArrowRight className="h-4 w-4" />
        </Link>
        <Link href="/shop" className="btn-secondary">
          Explore the collection
        </Link>
      </div>
    </main>
  );
}
