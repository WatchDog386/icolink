import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { ArrowLink, Triangle, fxCopy, fxPageH2 } from "@/components/app/marketing/fx";
import { helpCategories } from "@/components/app/marketing/helpFaq";
import { cn } from "@/lib/utils";

/*
 * The support section's shared pieces, laid out after forex.com's help and
 * contact pages: the FAQ category tiles, the arrowed link lists and the grey
 * "How can we help?" callout, shared by Quick help, Contact us and the status
 * page. The answers themselves live in helpFaq.ts.
 */

/* ─────────────────────────────────────────────── "Search FAQs by category" */

/**
 * forex.com's FAQ teasers: an outlined tile per category, a large line icon
 * over its title and a "See FAQs" link, four to a row on desktop. Each tile
 * jumps to that category's answers on the Quick help page.
 */
export function FaqCategoryTiles({ title }: { title: string }) {
  return (
    <section className="bg-white">
      <div className="page-container py-[50px] lg:py-[70px]">
        <h2 className={cn(fxPageH2, "text-center text-fx-navy")}>{title}</h2>
        <ul className="mt-[30px] grid grid-cols-2 gap-[12px] md:grid-cols-4 md:gap-[20px]">
          {helpCategories.map((c) => (
            <li key={c.id}>
              <Link
                to="/help"
                hash={c.id}
                className="group flex h-full flex-col items-center rounded-[10px] border border-fx-line bg-white px-[12px] pb-[20px] pt-[26px] text-center transition-shadow duration-300 hover:shadow-[0_0_10px_0_rgb(0_0_0/0.14)] md:px-[20px]"
              >
                <c.icon className="size-[40px] text-fx-sky" strokeWidth={1.3} aria-hidden />
                <span className="mt-[16px] flex-1 text-[16px] font-medium leading-[22px] text-fx-navy md:text-[18px] md:leading-[24px]">
                  {c.title}
                </span>
                <span className="mt-[14px] inline-flex items-center gap-[8px] text-[13px] font-medium uppercase tracking-[0.03em] text-fx-blue transition-opacity group-hover:opacity-70">
                  See FAQs
                  <Triangle />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────── arrowed link lists */

export type ArrowedLink = { label: string; to: string; hash?: string };

/**
 * forex.com's arrowed link list: a 30/40 navy heading over a column of links,
 * each led by a small triangle, at 20/30 from md and 16/22 on phones.
 */
export function ArrowedLinkList({
  title,
  links,
  action,
}: {
  title: string;
  links: ArrowedLink[];
  action?: ReactNode;
}) {
  return (
    <div>
      <h2 className="text-[30px] font-normal leading-[40px] text-fx-navy">{title}</h2>
      <ul className="mt-[24px] space-y-[16px] md:mt-[30px] md:space-y-[20px]">
        {links.map((l) => (
          <li key={l.label}>
            <Link
              to={l.to}
              {...(l.hash ? { hash: l.hash } : {})}
              className="group inline-flex items-start gap-[14px] text-[16px] leading-[22px] text-fx-navy transition-colors hover:text-fx-blue md:text-[20px] md:leading-[30px]"
            >
              <Triangle className="mt-[7px] text-fx-sky md:mt-[11px]" />
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
      {action ? <div className="mt-[30px]">{action}</div> : null}
    </div>
  );
}

/* ──────────────────────── "how can we help?", straddling navy and white */

/**
 * The grey callout forex.com closes its support pages with: copy beside a
 * photo, on a card that straddles the navy band above and the white below.
 * The navy section before it needs ~160px of bottom padding to sit under it.
 */
export function HowCanWeHelp() {
  return (
    <div className="relative">
      <div className="absolute inset-x-0 top-0 h-1/2 bg-fx-navy" aria-hidden />
      <div className="page-container relative -mt-[110px] lg:-mt-[130px]">
        <div className="rounded-[10px] bg-fx-bg px-[20px] py-[30px] shadow-[0_0_10px_0_rgb(0_0_0/0.14)] sm:px-[40px] lg:px-[60px] lg:py-[50px]">
          {/* Copy left, image right; on phones the copy leads. */}
          <div className="flex flex-col-reverse gap-[30px] lg:flex-row-reverse lg:items-center">
            <div className="lg:flex-1">
              <img
                src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1400&q=72"
                alt="Colleagues working together at a laptop"
                loading="lazy"
                className="aspect-[3/2] w-full rounded-[10px] object-cover"
              />
            </div>
            <div className="lg:flex-1 lg:pr-[30px]">
              <h2 className={cn(fxPageH2, "text-fx-navy")}>How can we help?</h2>
              <p className={cn(fxCopy, "mt-[20px]")}>
                Looking to speak to someone? Get in touch with our Nairobi support team, who will be
                happy to answer any question about your account or your integration.
              </p>
              <ArrowLink to="/contact" className="mt-[24px]">
                Contact us
              </ArrowLink>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
