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
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_marketing/decode-fintech")({
  head: () => ({
    meta: [
      { title: "ICOLINK Explains — ICOLINK" },
      {
        name: "description",
        content:
          "Plain-English explainers on internet speeds, home Wi-Fi, CCTV and staying connected in Kenya, from the team at ICOLINK Technologies.",
      },
    ],
  }),
  component: IcolinkExplains,
});

/*
 * Laid out after forex.com's "Trading tools" page: a light hero with the copy
 * (here the sign-up form) beside an image, a navy band of two alternating media callouts (the intro
 * and the podcast), a large image-left promo, a grey band that opens on a
 * centred title with two callouts and a row of shadowed cards (the recent
 * issues), and a bullet-list promo beside an image (the sign-up again).
 */

const issues: { n: number; title: string; date: string }[] = [
  { n: 142, title: "How much internet speed does a Kenyan home really need?", date: "Sep 17" },
  { n: 141, title: "Router placement: the easiest Wi-Fi upgrade", date: "Sep 10" },
  { n: 140, title: "What to look for in a home CCTV system", date: "Sep 03" },
  { n: 139, title: "Planning internet for a small business", date: "Aug 27" },
  { n: 138, title: "Why the rainy season can affect some connections", date: "Aug 20" },
  { n: 137, title: "Getting connected in Nyahururu, Maralal, Ol Kalou and Ma4", date: "Aug 13" },
];

/** Issues have no pages of their own yet, so their links stay on this one. */
const ISSUE_HREF = "#";

const unsplash = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1400&q=72`;

/** The reference's uppercase link with an ending triangle, down to the sign-up. */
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
        "inline-flex items-center gap-[8px] fs-14 font-medium uppercase tracking-[0.03em] transition-opacity hover:opacity-70",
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
      <span className="absolute bottom-0 left-0 bg-white/85 px-[10px] py-[6px] fs-12 text-fx-blue">
        {tab}
      </span>
    </div>
  );
}

function IcolinkExplains() {
  return (
    <>
      {/* ── light hero: the pitch and sign-up beside an image ── */}
      <section className="bg-[linear-gradient(100deg,#f9f9fc_0%,#eef2f9_55%,#dfe7f5_100%)]">
        <div className="page-container">
          <div className="grid items-center gap-[40px] py-[110px] lg:grid-cols-2 lg:py-[121px]">
            <div>
              <p className="fs-13 font-semibold uppercase tracking-[0.04em] text-fx-blue">
                ICOLINK Explains
              </p>
              <h1 className={cn(fxPageH1, "mt-[12px] text-fx-navy")}>
                Internet and CCTV explainers for Kenyan homes and businesses
              </h1>
              <p className={cn(fxCopy, "mt-[20px] max-w-[560px]")}>
                A weekly email with plain-English explainers on internet speeds, home Wi-Fi, CCTV
                and staying connected across Kenya.
              </p>
              <SubscribeForm className="mt-[28px]" />
            </div>
            <img
              src={unsplash("1580519542036-c47de6196ba5")}
              alt="A router and laptop on a desk"
              className="aspect-[4/3] w-full rounded-[10px] object-cover shadow-[0_0_10px_0_rgb(0_0_0/0.14)]"
            />
          </div>
        </div>
      </section>

      {/* ── navy band: the intro, then the podcast reversed ── */}
      <section className="bg-fx-navy">
        <div className={cn("page-container space-y-[50px] lg:space-y-[20px]", fxPad)}>
          {/* Media left, copy right; on phones the copy leads. */}
          <div className="flex flex-col-reverse gap-[30px] lg:flex-row lg:items-center">
            <div className="lg:flex-1">
              <MediaStill
                src={unsplash("1559526324-4b87b5e36e44")}
                alt="A laptop on a desk"
                tab="Intro · 2 min"
              />
            </div>
            <div className="lg:flex-1 lg:pl-[30px]">
              <h2 className={cn(fxPageH2, "text-white")}>Watch the quick intro</h2>
              <p className={cn(fxCopyDark, "mt-[20px]")}>
                Two minutes on what these explainers cover, who they are for, and how ICOLINK helps
                homes, businesses and communities get connected.
              </p>
              <ToSubscribe tone="white" className="mt-[24px]">
                Get every explainer by email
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
                Every other Thursday we talk about connectivity in Kenya: choosing speeds, improving
                Wi-Fi, installing CCTV and keeping communities online.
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
              alt="A technician setting up a router in a home"
              loading="lazy"
              className="aspect-[1153/823] w-full rounded-[10px] object-cover lg:w-[55%]"
            />
            <div className="lg:flex-1">
              <h2 className={cn(fxPageH3, "text-fx-navy")}>
                There is a lot to know about staying connected in Kenya
              </h2>
              <div className={cn(fxCopy, "mt-[20px] space-y-[16px]")}>
                <p>
                  We see it every day at ICOLINK because we install internet and CCTV for homes,
                  businesses and communities across Nyahururu, Maralal, Ol Kalou and Ma4.
                </p>
                <p>
                  From choosing the right speed to placing a router or planning CCTV cameras, our
                  explainers break down the practical details in plain English — so you can make
                  confident choices for your home or business. Delivered to your inbox every
                  Wednesday at 10am EAT.
                </p>
              </div>
              <ToSubscribe className="mt-[24px]">Subscribe to stay connected</ToSubscribe>
            </div>
          </div>
        </div>
      </section>

      {/* ── grey band: centred title, two callouts, then the issues as cards ── */}
      <section className="bg-fx-bg">
        <div className={cn("page-container", fxPad)}>
          <div className="mx-auto max-w-[990px] text-center">
            <h2 className={cn(fxPageH2, "text-fx-navy")}>Inside every explainer</h2>
            <p className={cn(fxCopy, "mt-[16px]")}>
              Practical articles, clear comparisons and answers to the questions customers ask us
              most, from a team that installs internet and CCTV every day.
            </p>
          </div>

          {/* Editor: portrait panel left, copy right; on phones the copy leads. */}
          <div className="mt-[20px] flex flex-col-reverse gap-[30px] py-[12px] lg:flex-row lg:items-center lg:py-[40px]">
            <div className="lg:flex-1">
              <div className="grid aspect-[16/10] place-items-center rounded-[10px] bg-fx-navy">
                <span className="grid size-[140px] place-items-center rounded-full bg-white/10 fs-44 font-normal text-white ring-1 ring-white/25">
                  IC
                </span>
              </div>
            </div>
            <div className="lg:flex-1 lg:pl-[30px]">
              <h3 className={cn(fxPageH3, "text-fx-navy")}>Written by the ICOLINK team</h3>
              <p className="mt-[16px] fs-16 font-medium text-black">
                Installation and support team, ICOLINK Technologies
              </p>
              <p className={cn(fxCopy, "mt-[10px]")}>
                Our explainers come from the people who install and support internet and CCTV every
                day, so they reflect what we see at homes, businesses and community sites across our
                service areas.
              </p>
            </div>
          </div>

          {/* Jobs and events: copy left, image right; on phones the copy leads. */}
          <div className="flex flex-col-reverse gap-[30px] py-[12px] lg:flex-row-reverse lg:items-center lg:py-[40px]">
            <div className="lg:flex-1">
              <img
                src={unsplash("1454165804606-c3d57bc86b40")}
                alt="A team reviewing plans at a table"
                loading="lazy"
                className="aspect-[16/10] w-full rounded-[10px] object-cover"
              />
            </div>
            <div className="lg:flex-1 lg:pr-[30px]">
              <h3 className={cn(fxPageH3, "text-fx-navy")}>Coverage and installation</h3>
              <div className={cn(fxCopy, "mt-[16px] space-y-[12px]")}>
                <p>
                  ICOLINK serves Nyahururu, Maralal, Ol Kalou and Ma4. Coverage can vary by street
                  and building, so our team confirms availability before arranging your installation
                  visit.
                </p>
                <p>
                  We install home and business internet as well as CCTV for homes, businesses and
                  community sites. Get in touch with your location and we will help you choose the
                  right setup.
                </p>
              </div>
              <ArrowLink to="/contact" className="mt-[24px]">
                Book an installation
              </ArrowLink>
            </div>
          </div>

          <h3 className={cn(fxCardTitle, "mt-[30px] text-fx-navy")}>Recent explainers</h3>
          <div className="mt-[20px] grid gap-[20px] sm:grid-cols-2 lg:grid-cols-3">
            {issues.map((i) => (
              <article
                key={i.n}
                className="flex flex-col rounded-[10px] bg-white p-[30px] shadow-[0_0_10px_0_rgb(0_0_0/0.14)]"
              >
                <Newspaper className="size-[40px] text-fx-blue" strokeWidth={1.5} aria-hidden />
                <p className="numeric mt-[18px] fs-12 uppercase tracking-[0.04em] text-black/60">
                  Explainer {i.n} · {i.date}
                </p>
                <h4 className={cn(fxCardTitle, "mt-[6px] flex-1 text-fx-navy")}>{i.title}</h4>
                <a
                  href={ISSUE_HREF}
                  className="mt-[20px] inline-flex items-center gap-[8px] fs-14 font-medium uppercase tracking-[0.03em] text-fx-navy transition-opacity hover:opacity-70"
                >
                  Read the explainer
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
              <h2 className={cn(fxPageH3, "text-fx-navy")}>Subscribe to stay connected</h2>
              <p className={cn(fxCopy, "mt-[20px]")}>
                Free, weekly, and written for homes, businesses and communities across Kenya.
              </p>
              <ul className="mt-[24px] space-y-[16px]">
                {[
                  "One email every Wednesday at 10am EAT",
                  "Practical tips for faster Wi-Fi and better coverage",
                  "Plain-English guides to internet packages and CCTV",
                  "Updates on service areas and local connectivity",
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
              alt="A phone connected to a home network"
              loading="lazy"
              className="aspect-[3/4] w-full max-w-[420px] rounded-[10px] object-cover lg:w-[38%]"
            />
          </div>
        </div>
      </section>
    </>
  );
}
