import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { heroLead, heroTitle } from "@/components/app/marketing/fx";
import { cn } from "@/lib/utils";

export { Section } from "./ui";

/**
 * Hero band for the standalone marketing pages.
 *
 * Pure solid background — no grid, no glow, no gradient. The headline and
 * lead are set in the homepage hero's type.
 */
export function PageHero({
  eyebrow,
  kicker,
  title,
  highlight,
  description,
  dark = false,
  media,
  children,
  className,
}: {
  /** Uppercase label above the title. `kicker` is the older prop name. */
  eyebrow?: string;
  kicker?: string;
  title: string;
  /** Trailing fragment of the title rendered in solid brand color. */
  highlight?: string;
  description?: string;
  dark?: boolean;
  media?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  const label = eyebrow ?? kicker;
  return (
    <section className={cn(dark ? "bg-ink" : "bg-white", className)}>
      {/* With a `media` card the copy stacks on top and the card is anchored to
          the bottom edge of the hero, so it meets the boundary with the section
          below instead of floating beside the headline. */}
      <div className={cn("page-container pt-16 lg:pt-24", media ? "pb-0" : "pb-16 lg:pb-24")}>
        <div className="max-w-3xl">
          <nav
            className={cn(
              "flex items-center gap-1.5 text-xs font-semibold",
              dark ? "text-white/40" : "text-gray-400",
            )}
            aria-label="Breadcrumb"
          >
            <Link
              to="/"
              className={cn(
                "transition-colors",
                dark ? "hover:text-white/70" : "hover:text-gray-600",
              )}
            >
              Home
            </Link>
            <ChevronRight className="size-3" />
            <span className={dark ? "text-white/70" : "text-gray-600"}>{label}</span>
          </nav>

          <h1 className={cn("mt-6", heroTitle, dark ? "text-white" : "text-fx-navy")}>
            {title}
            {highlight ? (
              <>
                {" "}
                <span className={dark ? "text-brand" : "text-brand-ink"}>{highlight}</span>
              </>
            ) : null}
          </h1>

          {description ? (
            <p className={cn(heroLead, dark ? "text-white/65" : "text-fx-navy/70")}>
              {description}
            </p>
          ) : null}

          {children}
        </div>

        {media ? <div className="mt-14 lg:mt-20">{media}</div> : null}
      </div>
    </section>
  );
}
