import { Link } from "@tanstack/react-router";
import { ArrowRight, Facebook, Linkedin, Twitter } from "lucide-react";

/** Placeholder profile URLs — swap for TrioPay's real accounts. */
const socialLinks: { label: string; href: string; icon: typeof Facebook }[] = [
  { label: "Facebook", href: "https://www.facebook.com/triopay", icon: Facebook },
  { label: "X", href: "https://x.com/triopay", icon: Twitter },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/triopay", icon: Linkedin },
];

/**
 * Slim ink strip above the header: the latest changelog entry on the left and
 * the social links on the right. Login and sign-up live in the header itself,
 * so they are not repeated here. Keep the announcement in step with the top
 * entry on /changelog.
 */
export function TopBanner() {
  return (
    <div className="hero-type bg-ink text-[13px] leading-5 text-white">
      <div className="page-container flex h-10 items-center justify-between gap-4">
        <Link
          to="/changelog"
          className="group flex min-w-0 items-center gap-2.5 text-white/80 transition-colors hover:text-white"
        >
          <span className="shrink-0 rounded-full bg-brand/20 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-brand-soft">
            New
          </span>
          <span className="truncate">Payment links and storefronts are here</span>
          <ArrowRight
            className="size-3.5 shrink-0 transition-transform group-hover:translate-x-0.5"
            strokeWidth={2.25}
          />
        </Link>
        <div className="hidden items-center gap-0.5 sm:flex">
          {socialLinks.map((s) => (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`TrioPay on ${s.label}`}
              className="grid size-8 place-items-center rounded-full text-white/60 transition-colors hover:bg-white/10 hover:text-white"
            >
              <s.icon className="size-[15px]" />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
