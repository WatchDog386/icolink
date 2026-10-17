import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/*
 * Type, buttons and links for the marketing site, matched to forex.com's
 * stylesheet: Poppins throughout, 16/22 body, regular-weight headings that
 * step down below 1440px and again below 768px, a light page title, 14px
 * uppercase pill buttons, and uppercase links led by a small solid triangle.
 *
 * Sizes are in px because the root font size is 14px, so rem utilities would
 * render every measurement at 87.5% of the reference.
 */

/**
 * forex.com's page scale: page title (its hero heading, light 300), section
 * title and sub-section title. Headings other than the page title are
 * regular: the reference's reset makes them inherit the body's 400.
 */
export const fxPageH1 =
  "fs-37 font-light lh-47 md:fs-48 md:lh-58 min-[1440px]:fs-60 min-[1440px]:lh-70";
export const fxPageH2 =
  "fs-30 font-normal lh-40 md:fs-36 md:lh-46 min-[1440px]:fs-40 min-[1440px]:lh-50";

/** Section heading on the homepage: forex.com's h2, the same scale as fxPageH2. */
export const fxH2 =
  "fs-30 font-normal lh-40 md:fs-36 md:lh-46 min-[1440px]:fs-40 min-[1440px]:lh-50";
/** Card and list-item heading: forex.com's h4, 24/30. */
export const fxH3 = "fs-24 lh-30";
/** Body copy: forex.com's 16/22. */
export const fxBody = "fs-16 lh-22";
/** Vertical rhythm between sections. */
export const fxPad = "py-[56px] lg:py-[80px]";

/**
 * The homepage hero's headline and lead, which every page header shares so
 * the site opens on one voice. The hero keeps its own type rather than
 * forex.com's scale: a light 44px headline held to a 560px measure, and a
 * lead in Inter at 14px, which `hero-type` swaps in over the marketing
 * layout's Poppins. Colour is the caller's: white on ink, navy on light.
 */
export const heroTitle = "font-light leading-[1.2] fs-30 sm:fs-38 lg:fs-44 max-w-[560px]";
export const heroLead = "hero-type mt-5 max-w-lg text-base leading-relaxed";
/** forex.com's two brand blues, as its gradient heroes and CTA bars use them. */
export const fxBlueGradient = "linear-gradient(225deg, #1e95cb 0%, #11377c 48%, #12225c 100%)";
/** Body copy on light surfaces: the reference sets it black, not navy. */
export const fxCopy = "fs-16 lh-22 text-black";
/** Body copy on navy. */
export const fxCopyDark = "fs-16 lh-22 text-white";
/** Card, tile and teaser titles: 20/26 medium. */
export const fxCardTitle = "fs-20 font-medium lh-26";
export const fxPageH3 =
  "fs-27 font-normal lh-40 md:fs-28 md:lh-36 min-[1440px]:fs-30 min-[1440px]:lh-40";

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

/**
 * forex.com's buttons: 14px uppercase, weight 500, fully rounded. Exported for
 * the pills that are not router links (a mailto, a form submit).
 */
export const pillBase =
  "inline-flex h-[44px] shrink-0 items-center justify-center gap-[8px] rounded-full px-[24px] fs-14 font-medium uppercase tracking-[0.03em] transition-colors";

/** The blue action pill, with its chevron. */
export function ActionPill({
  to,
  children,
  className,
  onClick,
}: {
  to: string;
  children: ReactNode;
  className?: string;
  onClick?: (() => void) | undefined;
}) {
  return (
    <Link
      to={to}
      onClick={onClick}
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
  onClick,
}: {
  to: string;
  children: ReactNode;
  tone?: "navy" | "white";
  className?: string;
  onClick?: (() => void) | undefined;
}) {
  return (
    <Link
      to={to}
      onClick={onClick}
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
        "inline-flex items-center gap-[8px] fs-14 font-medium uppercase tracking-[0.03em] transition-opacity hover:opacity-70",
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
