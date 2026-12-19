import Link from "next/link";
import { cn } from "@/lib/cn";

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={cn("h-10 w-10", className)}
    >
      <path
        d="M24 43V21"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M24 25C11 24 7.6 13.4 8.7 5.8c8.4.9 16.4 5.5 15.3 19.2Z"
        fill="currentColor"
      />
      <path
        d="M24 25c13-1 16.4-11.6 15.3-19.2-8.4.9-16.4 5.5-15.3 19.2Z"
        fill="currentColor"
        opacity=".78"
      />
      <path
        d="M24 35c-8.2 0-12.3-4.8-13.2-10.4 6.8.1 12 3 13.2 10.4Z"
        fill="currentColor"
        opacity=".55"
      />
      <path
        d="M24 35c8.2 0 12.3-4.8 13.2-10.4-6.8.1-12 3-13.2 10.4Z"
        fill="currentColor"
        opacity=".72"
      />
    </svg>
  );
}

export function Logo({
  className,
  tone = "dark",
  href = "/",
}: {
  className?: string;
  tone?: "dark" | "light";
  href?: string;
}) {
  return (
    <Link
      href={href}
      aria-label="M.A.K Beauty Care home"
      className={cn(
        "inline-flex shrink-0 items-center gap-2.5 rounded-2xl",
        tone === "dark" ? "text-plum-900" : "text-white",
        className,
      )}
    >
      <BrandMark className="h-10 w-10 shrink-0" />
      <span className="flex flex-col">
        <span className="font-display text-[1.85rem] font-semibold leading-[0.84] tracking-[-0.055em]">
          M.A.K
        </span>
        <span
          className={cn(
            "mt-1.5 text-[8.5px] font-extrabold uppercase tracking-[0.33em]",
            tone === "dark" ? "text-plum-800/70" : "text-lilac-200/80",
          )}
        >
          Beauty Care
        </span>
      </span>
    </Link>
  );
}
