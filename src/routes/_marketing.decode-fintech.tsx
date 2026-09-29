import { createFileRoute } from "@tanstack/react-router";
import { Check, Newspaper } from "lucide-react";
import { SubscribeForm } from "@/components/app/marketing/Newsletter";
import {
  ArrowLink,
  fxCardTitle,
  fxCopy,
  fxCopyDark,
  fxPad,
  fxPageH1,
  fxPageH2,
  fxPageH3,
  Triangle,
} from "@/components/app/marketing/fx";
import { HeroTabs } from "@/components/app/marketing/HeroTabs";
import { learnMenu, menuTiles } from "@/components/app/marketing/siteNav";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_marketing/decode-fintech")({
  head: () => ({
    meta: [
      { title: "Decode Fintech — TrioPay" },
      {
        name: "description",
        content:
          "A weekly email of curated news and original commentary on the who, what, when, why and how of African fintech, from the team at TrioPay.",
      },
    ],
  }),
  component: DecodeFintech,
});

/*
 * Laid out after forex.com's "Trading tools" page: a light hero with the
 * Learn menu as navy-outlined tiles and the copy (here the sign-up form)
 * beside an image, a navy band of two alternating media callouts (the trailer
 * and the podcast), a large image-left promo, a grey band that opens on a
 * centred title with two callouts and a row of shadowed cards (the recent
 * issues), and a bullet-list promo beside an image (the sign-up again).
 */

const issues: { n: number; title: string; date: string }[] = [
  { n: 142, title: "Inside the CBK's new payment services licence", date: "Sep 17" },
  { n: 141, title: "What the M-Pesa API price change means for aggregators", date: "Sep 10" },
  { n: 140, title: "Kenya's buy-now-pay-later lenders hit the credit ceiling", date: "Sep 03" },
  { n: 139, title: "Cross-border settlement is quietly getting cheaper", date: "Aug 27" },
  { n: 138, title: "Why every Nairobi fintech suddenly wants a banking partner", date: "Aug 20" },
  { n: 137, title: "The agent network wars are back on", date: "Aug 13" },
];

/** Issues have no pages of their own yet, so their links stay on this one. */
const ISSUE_HREF = "#";

const unsplash = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1400&q=72`;

/** The reference's uppercase link with a trailing triangle, down to the sign-up. */
function ToSubscribe({
  children,
  tone = "navy",
  className,
}: {
  children: string;
  tone?: "navy" | "white";
  className?: string;
}) {
  return (
    <a
      href="#subscribe"
      className={cn(
        "inline-flex items-center gap-[8px] text-[14px] font-medium uppercase tracking-[0.03em] transition-opacity hover:opacity-70",
        tone === "white" ? "text-white" : "text-fx-navy",
        className,
      )}
    >
      {children}
      <Triangle />
    </a>
  );
}

/** A still with a corner tab, standing in for the reference's embedded video. */
function MediaStill({ src, alt, tab }: { src: string; alt: string; tab: string }) {
  return (
    <div className="relative overflow-hidden rounded-[10px]">
      <img src={src} alt={alt} loading="lazy" className="aspect-[16/9] w-full object-cover" />
      <span className="absolute bottom-0 left-0 bg-white/85 px-[10px] py-[6px] text-[12px] text-fx-blue">
        {tab}
      </span>
    </div>
  );
}

function DecodeFintech() {
  return (
    <>
      {/* ── light hero: tiles, then the pitch and sign-up beside an image ── */}
      <section className="bg-[linear-gradient(100deg,#f9f9fc_0%,#eef2f9_55%,#dfe7f5_100%)]">
        <div className="page-container">
          <HeroTabs label="Learn" tabs={menuTiles(learnMenu, "/decode-fintech")} tone="light" />
          <div className="grid items-center gap-[40px] py-[50px] lg:grid-cols-2 lg:py-[70px]">
            <div>
              <p className="text-[13px] font-semibold uppercase tracking-[0.04em] text-fx-blue">
                Decode Fintech
              </p>
              <h1 className={cn(fxPageH1, "mt-[12px] text-fx-navy")}>
                Business news for leaders in African fintech
              </h1>
              <p className={cn(fxCopy, "mt-[20px] max-w-[560px]")}>
                A weekly email summary of curated news and original commentary about the who, what,
                when, why and how of what is happening in African fintech.
              </p>
              <SubscribeForm className="mt-[28px]" />
            </div>
            <img
              src={unsplash("1580519542036-c47de6196ba5")}
              alt="Bank notes from several countries"
              className="aspect-[4/3] w-full rounded-[10px] object-cover shadow-[0_0_10px_0_rgb(0_0_0/0.14)]"
            />
          </div>
        </div>
      </section>

      {/* ── navy band: the trailer, then the podcast reversed ── */}
      <section className="bg-fx-navy">
        <div className={cn("page-container space-y-[50px] lg:space-y-[20px]", fxPad)}>
          {/* Media left, copy right; on phones the copy leads. */}
          <div className="flex flex-col-reverse gap-[30px] lg:flex-row lg:items-center">
            <div className="lg:flex-1">
              <MediaStill
                src={unsplash("1559526324-4b87b5e36e44")}
                alt="A laptop on a desk"
                tab="Trailer · 2 min"
              />
            </div>
            <div className="lg:flex-1 lg:pl-[30px]">
              <h2 className={cn(fxPageH2, "text-white")}>Watch the trailer</h2>
              <p className={cn(fxCopyDark, "mt-[20px]")}>
                Two minutes on what the newsletter covers, who it is for, and why we started writing
                it in the first place.
              </p>
              <ToSubscribe tone="white" className="mt-[24px]">
                Subscribe for the full issue
              </ToSubscribe>
            </div>
          </div>

          {/* Copy left, media right; on phones the copy leads. */}
          <div className="flex flex-col-reverse gap-[30px] lg:flex-row-reverse lg:items-center">
            <div className="lg:flex-1">
              <MediaStill
                src={unsplash("1522202176988-66273c2fd55f")}
                alt="Colleagues talking at a laptop"
                tab="Podcast · every other Thursday"
              />
            </div>
            <div className="lg:flex-1 lg:pr-[30px]">
              <h2 className={cn(fxPageH2, "text-white")}>The podcast</h2>
              <p className={cn(fxCopyDark, "mt-[20px]")}>
                Every other Thursday we sit down with someone building in African fintech and ask
                the questions the press release leaves out.
              </p>
              <ToSubscribe tone="white" className="mt-[24px]">
                Get episodes by email
              </ToSubscribe>
            </div>
          </div>
        </div>
      </section>

      {/* ── large image-left promo ── */}
      <section className="bg-white">
        <div className="page-container py-[60px] lg:py-[90px]">
          <div className="flex flex-col items-center gap-[40px] lg:flex-row lg:gap-[50px]">
            <img
              src={unsplash("1556742049-0cfed4f6a45d")}
              alt="A customer paying at a shop counter"
              loading="lazy"
              className="aspect-[1153/823] w-full rounded-[10px] object-cover lg:w-[55%]"
            />
            <div className="lg:flex-1">
              <h2 className={cn(fxPageH3, "text-fx-navy")}>
                There are fascinating things happening at the intersection of code and money in
                Africa
              </h2>
              <div className={cn(fxCopy, "mt-[20px] space-y-[16px]")}>
                <p>
                  We see it at TrioPay because we move money for thousands of businesses across
                  Kenya, and every week we talk to the founders, bankers and regulators rebuilding
                  the financial plumbing of the continent.
                </p>
                <p>
                  Fintech in Africa is evolving quickly, and it is changing how business happens
                  here. Decode Fintech helps you keep up, with original commentary and curated news
                  — filtered for importance and relevance — in your inbox every Wednesday at 10am
                  EAT.
                </p>
              </div>
              <ToSubscribe className="mt-[24px]">Subscribe to stay ahead</ToSubscribe>
            </div>
          </div>
        </div>
      </section>

      {/* ── grey band: centred title, two callouts, then the issues as cards ── */}
      <section className="bg-fx-bg">
        <div className={cn("page-container", fxPad)}>
          <div className="mx-auto max-w-[990px] text-center">
            <h2 className={cn(fxPageH2, "text-fx-navy")}>Inside every issue</h2>
            <p className={cn(fxCopy, "mt-[16px]")}>
              Curated news, original commentary and the jobs and events worth your time, from a team
              that spends its week inside the problems it writes about.
            </p>
          </div>

          {/* Editor: portrait panel left, copy right; on phones the copy leads. */}
          <div className="mt-[20px] flex flex-col-reverse gap-[30px] py-[12px] lg:flex-row lg:items-center lg:py-[40px]">
            <div className="lg:flex-1">
              <div className="grid aspect-[16/10] place-items-center rounded-[10px] bg-fx-navy">
                <span className="grid size-[140px] place-items-center rounded-full bg-white/10 text-[44px] font-normal text-white ring-1 ring-white/25">
                  AW
                </span>
              </div>
            </div>
            <div className="lg:flex-1 lg:pl-[30px]">
              <h3 className={cn(fxPageH3, "text-fx-navy")}>Meet your editor</h3>
              <p className="mt-[16px] text-[16px] font-medium text-black">
                Amina Were, Product specialist, TrioPay
              </p>
              <p className={cn(fxCopy, "mt-[10px]")}>
                Amina is the link between TrioPay and some of our largest merchants, which means she
                spends her week inside the problems this newsletter writes about. When she is not on
                a call she is somewhere on Ngong Road on a bike.
              </p>
            </div>
          </div>

          {/* Jobs and events: copy left, image right; on phones the copy leads. */}
          <div className="flex flex-col-reverse gap-[30px] py-[12px] lg:flex-row-reverse lg:items-center lg:py-[40px]">
            <div className="lg:flex-1">
              <img
                src={unsplash("1454165804606-c3d57bc86b40")}
                alt="A team reviewing figures at a table"
                loading="lazy"
                className="aspect-[16/10] w-full rounded-[10px] object-cover"
              />
            </div>
            <div className="lg:flex-1 lg:pr-[30px]">
              <h3 className={cn(fxPageH3, "text-fx-navy")}>Jobs &amp; events</h3>
              <div className={cn(fxCopy, "mt-[16px] space-y-[12px]")}>
                <p>
                  Whatever your skillset — from software engineering to legal — there is a fintech
                  team out there that needs you. We will help you find that team.
                </p>
                <p>
                  We also curate the best events in African fintech: some of the best ways to get in
                  front of partners, clients and experts, and meet your community.
                </p>
              </div>
              <ArrowLink to="/careers" className="mt-[24px]">
                See open roles at TrioPay
              </ArrowLink>
            </div>
          </div>

          <h3 className={cn(fxCardTitle, "mt-[30px] text-fx-navy")}>Recent issues</h3>
          <div className="mt-[20px] grid gap-[20px] sm:grid-cols-2 lg:grid-cols-3">
            {issues.map((i) => (
              <article
                key={i.n}
                className="flex flex-col rounded-[10px] bg-white p-[30px] shadow-[0_0_10px_0_rgb(0_0_0/0.14)]"
              >
                <Newspaper className="size-[40px] text-fx-blue" strokeWidth={1.5} aria-hidden />
                <p className="numeric mt-[18px] text-[12px] uppercase tracking-[0.04em] text-black/60">
                  Issue {i.n} · {i.date}
                </p>
                <h4 className={cn(fxCardTitle, "mt-[6px] flex-1 text-fx-navy")}>{i.title}</h4>
                <a
                  href={ISSUE_HREF}
                  className="mt-[20px] inline-flex items-center gap-[8px] text-[14px] font-medium uppercase tracking-[0.03em] text-fx-navy transition-opacity hover:opacity-70"
                >
                  Read the issue
                  <Triangle />
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── bullet-list promo with the sign-up, beside an image ── */}
      <section id="subscribe" className="scroll-mt-[90px] bg-white">
        <div className="page-container py-[60px] lg:py-[90px]">
          <div className="flex flex-col items-center gap-[40px] lg:flex-row lg:gap-[50px]">
            <div className="w-full lg:flex-1">
              <h2 className={cn(fxPageH3, "text-fx-navy")}>
                Subscribe to stay ahead of what is coming next
              </h2>
              <p className={cn(fxCopy, "mt-[20px]")}>
                Free, weekly, and written for the people building African fintech.
              </p>
              <ul className="mt-[24px] space-y-[16px]">
                {[
                  "One email every Wednesday at 10am EAT",
                  "Curated news, filtered for importance and relevance",
                  "Original commentary from the TrioPay team",
                  "Jobs and events worth your time",
                ].map((b) => (
                  <li key={b} className={cn(fxCopy, "flex gap-[16px]")}>
                    <Check
                      className="mt-[1px] size-[22px] shrink-0 text-fx-green"
                      strokeWidth={3}
                      aria-hidden
                    />
                    {b}
                  </li>
                ))}
              </ul>
              <SubscribeForm className="mt-[30px]" />
            </div>
            <img
              src={unsplash("1512941937669-90a1b58e7e9c")}
              alt="A phone on a desk"
              loading="lazy"
              className="aspect-[3/4] w-full max-w-[420px] rounded-[10px] object-cover lg:w-[38%]"
            />
          </div>
        </div>
      </section>
    </>
  );
}
