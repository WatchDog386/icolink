import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export { Section } from "./ui";

/**
 * Hero band for the standalone marketing pages.
 *
 * Pure solid background — no grid, no glow, no gradient.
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

          <h1
            className={cn(
              "display mt-6 max-w-2xl text-4xl sm:text-5xl lg:text-6xl",
              dark ? "text-white" : "text-gray-900",
            )}
          >
            {title}
            {highlight ? (
              <>
                {" "}
                <span className={dark ? "text-brand-soft" : "text-brand-ink"}>{highlight}</span>
              </>
            ) : null}
          </h1>

          {description ? (
            <p
              className={cn(
                "mt-6 max-w-xl text-lg leading-relaxed",
                dark ? "text-white/65" : "text-gray-600",
              )}
            >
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
