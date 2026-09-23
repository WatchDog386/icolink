import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/*
 * Type, buttons and links for the homepage sections below the hero, matched
 * to forex.com: Poppins with light 48px headings, pill buttons in green or a
 * 2px outline, and uppercase links led by a small solid triangle.
 *
 * Sizes are in px because the root font size is 14px, so rem utilities would
 * render every measurement at 87.5% of the reference.
 */

/** Section heading: 44px, weight 300 — matches the hero headline size. */
export const fxH2 = "font-light leading-[1.2] text-[30px] sm:text-[38px] lg:text-[44px]";
/** Card and list-item heading: 26px, weight 400. */
export const fxH3 = "text-[22px] leading-[1.3] sm:text-[26px]";
export const fxBody = "text-[16px] leading-[26px] sm:text-[17px]";
/** Vertical rhythm between sections. */
export const fxPad = "py-[56px] lg:py-[80px]";

/** The small solid triangle forex.com puts before or after link text. */
export function Triangle({ className }: { className?: string }) {
  return (
    <svg
      width="7"
      height="9"
      viewBox="0 0 7 9"
      aria-hidden
      className={cn("shrink-0 fill-current", className)}
    >
      <path d="M0 0l7 4.5L0 9z" />
    </svg>
  );
}

const pillBase =
  "inline-flex h-[44px] shrink-0 items-center justify-center gap-[8px] rounded-full px-[24px] text-[13px] font-semibold uppercase tracking-[0.03em] transition-colors";

/** The green action pill, with its chevron. */
export function GreenPill({
  to,
  children,
  className,
}: {
  to: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link
      to={to}
      className={cn(pillBase, "bg-fx-green text-white hover:bg-fx-green-hover", className)}
    >
      {children}
      <ChevronRight size={16} strokeWidth={2.5} aria-hidden />
    </Link>
  );
}

/** The secondary pill: a 2px outline, navy on light and white on navy. */
export function OutlinePill({
  to,
  children,
  tone = "navy",
  className,
}: {
  to: string;
  children: ReactNode;
  tone?: "navy" | "white";
  className?: string;
}) {
  return (
    <Link
      to={to}
      className={cn(
        pillBase,
        "font-medium",
        tone === "white"
          ? "border-2 border-white text-white hover:bg-white/10"
          : "border-2 border-fx-navy text-fx-navy hover:bg-fx-navy/5",
        className,
      )}
    >
      {children}
    </Link>
  );
}

/** Uppercase link with a trailing triangle, as under each forex.com card. */
export function ArrowLink({
  to,
  children,
  tone = "navy",
  className,
}: {
  to: string;
  children: ReactNode;
  tone?: "navy" | "white" | "blue";
  className?: string;
}) {
  return (
    <Link
      to={to}
      className={cn(
        "inline-flex items-center gap-[8px] text-[13px] font-medium uppercase tracking-[0.03em] transition-opacity hover:opacity-70",
        tone === "white" ? "text-white" : tone === "blue" ? "text-fx-blue" : "text-fx-navy",
        className,
      )}
    >
      {children}
      <Triangle />
    </Link>
  );
}

/** Inline blue link inside body copy. */
export function FxLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="text-fx-blue hover:underline">
      {children}
    </Link>
  );
}
