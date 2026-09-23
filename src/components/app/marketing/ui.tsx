import { Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";
import type { ComponentType, ReactNode } from "react";
import { cn } from "@/lib/utils";

/* ──────────────────────────────────────────────────────────────────────────
   Marketing design primitives.

   The public site leans on layered depth (hairline ring + soft shadow) rather
   than hard 1px gray borders, display type for headings, and three section
   tones that alternate down the page: white → mist → ink.
   ────────────────────────────────────────────────────────────────────────── */

export type Tone = "white" | "mist" | "ink";

const toneClass: Record<Tone, string> = {
  white: "bg-white",
  mist: "bg-mist",
  ink: "bg-ink",
};

/** Small uppercase pill that labels a section. */
export function Eyebrow({
  children,
  dark = false,
  className,
}: {
  children: ReactNode;
  dark?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em]",
        dark ? "bg-white/10 text-brand-soft" : "bg-brand/10 text-brand-ink",
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {children}
    </span>
  );
}

/** Section wrapper: pure tone background, consistent vertical rhythm. */
export function Section({
  id,
  tone = "white",
  decorated = false,
  className,
  innerClassName,
  children,
}: {
  id?: string;
  tone?: Tone;
  decorated?: boolean;
  className?: string;
  innerClassName?: string;
  children: ReactNode;
}) {
  void decorated;
  return (
    <section id={id} className={cn("relative", toneClass[tone], className)}>
      <div className={cn("relative page-container py-16 lg:py-24", innerClassName)}>{children}</div>
    </section>
  );
}

/**
 * Eyebrow + display heading + lead paragraph, with an optional right action.
 * Headings are balanced so they never strand a single word on the last line;
 * leads are pretty-wrapped for the same reason.
 */
export function SectionHeading({
  eyebrow,
  title,
  lead,
  dark = false,
  action,
  align = "left",
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  lead?: string;
  dark?: boolean;
  action?: ReactNode;
  align?: "left" | "center";
  className?: string;
}) {
  const centered = align === "center";
  return (
    <div
      className={cn(
        centered
          ? "flex flex-col items-center text-center"
          : "flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between",
        className,
      )}
    >
      <div className={cn(centered && "flex flex-col items-center")}>
        {eyebrow ? <Eyebrow dark={dark}>{eyebrow}</Eyebrow> : null}
        <h2
          className={cn(
            "display-tight max-w-2xl text-balance text-3xl sm:text-4xl lg:text-[2.75rem]",
            eyebrow && "mt-5",
            dark ? "text-white" : "text-ink",
          )}
        >
          {title}
        </h2>
        {lead ? (
          <p
            className={cn(
              "mt-5 max-w-xl text-pretty text-base leading-relaxed sm:text-lg",
              dark ? "text-white/65" : "text-gray-600",
            )}
          >
            {lead}
          </p>
        ) : null}
      </div>
      {action ? <div className={cn("shrink-0", centered && "mt-8")}>{action}</div> : null}
    </div>
  );
}

/** The base card surface. Hairline ring + layered shadow, optional hover lift. */
export function Panel({
  id,
  dark = false,
  hover = false,
  className,
  children,
}: {
  id?: string | undefined;
  dark?: boolean | undefined;
  hover?: boolean | undefined;
  className?: string | undefined;
  children: ReactNode;
}) {
  return (
    <div
      id={id}
      className={cn(
        "rounded-2xl p-7",
        dark
          ? "bg-white/[0.04] ring-1 ring-white/10"
          : "bg-white shadow-soft ring-1 ring-gray-900/[0.06]",
        hover &&
          "transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-float",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** Solid brand-green icon square — pure color, no gradient. */
export function IconTile({
  icon: Icon,
  solid = false,
  dark = false,
  className,
}: {
  icon: ComponentType<{ className?: string }>;
  solid?: boolean | undefined;
  dark?: boolean | undefined;
  className?: string | undefined;
}) {
  return (
    <span
      className={cn(
        "grid size-12 shrink-0 place-items-center rounded-xl",
        solid
          ? "bg-brand text-white"
          : dark
            ? "bg-white/10 text-brand-soft"
            : "bg-brand/10 text-brand-ink",
        className,
      )}
    >
      <Icon className="size-5" />
    </span>
  );
}

/** Oversized tabular figure with a caption. */
export function Stat({
  value,
  label,
  dark = false,
  className,
}: {
  value: string;
  label: string;
  dark?: boolean;
  className?: string;
}) {
  return (
    <div className={className}>
      <p
        className={cn(
          "numeric display text-4xl sm:text-5xl",
          dark ? "text-white" : "text-gray-900",
        )}
      >
        {value}
      </p>
      <p className={cn("mt-2 text-sm", dark ? "text-white/55" : "text-gray-500")}>{label}</p>
    </div>
  );
}

/** Checklist row used across feature lists. */
export function CheckItem({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  return (
    <li className={cn("flex gap-3", dark ? "text-white/80" : "text-gray-700")}>
      <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-brand/12 text-brand-ink">
        <Check className="size-3" strokeWidth={3.5} />
      </span>
      <span className="leading-relaxed">{children}</span>
    </li>
  );
}

/** macOS-style window chrome for code samples and product mockups. */
export function WindowFrame({
  label,
  action,
  tabs,
  className,
  children,
}: {
  label?: string;
  action?: ReactNode;
  tabs?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl bg-ink-code ring-1 ring-white/10 shadow-ink",
        className,
      )}
    >
      <div className="flex items-center gap-2 border-b border-white/[0.07] bg-white/[0.02] px-4 py-3">
        <div className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
        </div>
        {label ? (
          <span className="font-mono text-xs font-medium text-white/40">{label}</span>
        ) : null}
        {tabs}
        {action ? <span className="ml-auto">{action}</span> : null}
      </div>
      {children}
    </div>
  );
}

/**
 * Primary / secondary button styles shared by every marketing CTA: the flat,
 * square-cornered, uppercase button the header's "Create free account" uses,
 * in its #1fc341 green. Secondary is solid white on dark sections (as in the
 * hero) and an outline on light ones.
 */
const primaryButton =
  "group inline-flex h-12 items-center justify-center gap-2 rounded bg-[#1fc341] px-8 text-[13px] font-medium uppercase text-white transition-colors duration-200 hover:bg-[#1aab39]";

/**
 * `params` is only ever passed for dynamic routes such as /pay/$reference.
 * It is applied conditionally rather than as `params={params}` because the
 * project runs with `exactOptionalPropertyTypes`, so an explicit `undefined`
 * is not assignable to Link's optional prop.
 */
export function PrimaryLink({
  to,
  params,
  children,
  className,
  hideArrow = false,
}: {
  to: string;
  params?: Record<string, string> | undefined;
  children: ReactNode;
  className?: string | undefined;
  hideArrow?: boolean | undefined;
}) {
  const cls = cn(primaryButton, className);
  const inner = (
    <>
      {children}
      {hideArrow ? null : (
        <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
      )}
    </>
  );
  return params ? (
    <Link to={to} params={params} className={cls}>
      {inner}
    </Link>
  ) : (
    <Link to={to} className={cls}>
      {inner}
    </Link>
  );
}

/**
 * The same pill as {@link PrimaryLink}, as a <button>. Exists because
 * PrimaryLink renders a <Link>, so anything that fires an action instead of
 * navigating (the media-kit download, the contact form submit) was
 * hand-copying PrimaryLink's exact class string and drifting from it.
 */
export function PrimaryButton({
  children,
  className,
  icon: Icon,
  ...rest
}: {
  children: ReactNode;
  className?: string | undefined;
  icon?: ComponentType<{ className?: string }> | undefined;
} & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "className">) {
  return (
    <button className={cn(primaryButton, "disabled:opacity-60", className)} {...rest}>
      {Icon ? <Icon className="size-4" /> : null}
      {children}
    </button>
  );
}

export function SecondaryLink({
  to,
  params,
  dark = false,
  children,
  className,
}: {
  to: string;
  params?: Record<string, string> | undefined;
  dark?: boolean | undefined;
  children: ReactNode;
  className?: string | undefined;
}) {
  const cls = cn(
    "inline-flex h-12 items-center justify-center gap-2 rounded px-8 text-[13px] font-medium uppercase transition-colors duration-200",
    dark
      ? "bg-white text-black hover:bg-gray-100"
      : "text-ink ring-1 ring-ink/20 ring-inset hover:bg-ink/[0.04]",
    className,
  );
  return params ? (
    <Link to={to} params={params} className={cls}>
      {children}
    </Link>
  ) : (
    <Link to={to} className={cls}>
      {children}
    </Link>
  );
}

/** Inline "keep reading" link with a sliding chevron. */
export function TextLink({
  to,
  params,
  children,
  dark = false,
  className,
}: {
  to: string;
  params?: Record<string, string> | undefined;
  children: ReactNode;
  dark?: boolean | undefined;
  className?: string | undefined;
}) {
  const cls = cn(
    "group inline-flex items-center gap-1.5 text-sm font-bold",
    dark ? "text-brand-soft" : "text-brand-ink",
    className,
  );
  const inner = (
    <>
      {children}
      <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-1" />
    </>
  );
  return params ? (
    <Link to={to} params={params} className={cls}>
      {inner}
    </Link>
  ) : (
    <Link to={to} className={cls}>
      {inner}
    </Link>
  );
}

/** The closing call-to-action band used at the foot of every page. */
export function CtaBand({
  title,
  lead,
  primary = { to: "/register", label: "Create a free account" },
  secondary,
  note = "Free in sandbox · No card required",
}: {
  title: string;
  lead: string;
  primary?: { to: string; label: string };
  secondary?: { to: string; label: string };
  note?: string;
}) {
  return (
    <section className="bg-white">
      <div className="page-container py-20">
        <div className="rounded-2xl bg-ink px-6 py-16 text-center sm:px-12 lg:py-20">
          <div>
            <h2 className="display-tight mx-auto max-w-2xl text-balance text-3xl text-white sm:text-4xl lg:text-[2.75rem]">
              {title}
            </h2>
            <p className="mx-auto mt-5 max-w-md text-pretty text-base leading-relaxed text-white/65 sm:text-lg">
              {lead}
            </p>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <PrimaryLink to={primary.to} hideArrow>
                {primary.label}
              </PrimaryLink>
              {secondary ? (
                <SecondaryLink to={secondary.to} dark>
                  {secondary.label}
                </SecondaryLink>
              ) : null}
            </div>
            {note ? <p className="mt-5 text-sm text-white/45">{note}</p> : null}
          </div>
        </div>
      </div>
    </section>
  );
}
