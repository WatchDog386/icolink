import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  ArrowLink,
  fxCardTitle,
  fxCopy,
  fxCopyDark,
  fxPageH1,
  fxPageH2,
  fxPageH3,
} from "@/components/app/marketing/fx";
import { HeroTabs } from "@/components/app/marketing/HeroTabs";
import { developerMenu, menuTiles } from "@/components/app/marketing/siteNav";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_marketing/status")({
  head: () => ({
    meta: [
      { title: "API status — TrioPay" },
      {
        name: "description",
        content: "Live uptime and incident history for the TrioPay API and dashboard.",
      },
    ],
  }),
  component: StatusPage,
});

/*
 * Laid out after forex.com's "Service updates" page: a short centred navy
 * hero with the Developers menu as tiles, a "Status Center" striped table
 * (plus the incident history in the same table style), an FAQ whose answers
 * each ask "was this helpful?", a navy band of popular topics, a grey
 * "How can we help?" callout straddling the navy and the white, and a navy
 * row of three teasers.
 */

const services = [
  { name: "Payments API", uptime: "99.98%", dips: [] as number[] },
  { name: "Hosted checkout", uptime: "99.97%", dips: [44] },
  { name: "Webhooks delivery", uptime: "99.95%", dips: [27, 61] },
  { name: "M-Pesa STK gateway", uptime: "99.92%", dips: [12, 27, 73] },
  { name: "Airtel Money gateway", uptime: "99.96%", dips: [58] },
  { name: "Card processing", uptime: "99.99%", dips: [] },
  { name: "Merchant dashboard", uptime: "99.99%", dips: [] },
];

const incidents = [
  {
    date: "12 Aug 2026",
    title: "Elevated STK dispatch latency",
    body: "A regional carrier issue slowed STK push dispatch for roughly 40 minutes. No payments were lost — affected requests queued and completed automatically once the carrier recovered.",
    duration: "41 minutes",
  },
  {
    date: "03 Jun 2026",
    title: "Webhook delivery delays",
    body: "A queue backlog delayed webhook delivery by up to 6 minutes for some merchants. All events were eventually delivered and no data was lost.",
    duration: "22 minutes",
  },
];

const faqs = [
  {
    q: "What happens to my payments during an incident?",
    a: "Affected requests queue and complete automatically once the provider recovers. During the August STK latency incident above, no payments were lost.",
  },
  {
    q: "Will a customer be charged twice if I retry during an outage?",
    a: "No. Every mutating endpoint takes an Idempotency-Key, so a retry returns the original payment instead of creating a new one.",
  },
  {
    q: "Do delayed webhooks catch up?",
    a: "Yes. Webhooks are retried with exponential backoff until your server acknowledges them, and you can replay any delivery from the dashboard.",
  },
  {
    q: "How do I report a problem I think is on your side?",
    a: "Contact support with the request_id from the API response. Our team replies inside one business day, and faster for anything blocking payments.",
  },
  {
    q: "Where do I find what changed, rather than what broke?",
    a: "Every release is written up in the changelog, and breaking changes are announced by email 90 days ahead.",
  },
];

const unsplash = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1400&q=72`;

/** The reference's striped table cells: grey hairlines, every other row tinted. */
const th =
  "border-b-2 border-[#b1b8ba] px-[12px] py-[12px] text-left text-[14px] font-semibold text-fx-navy";
const td = "border-t border-[#b1b8ba] px-[12px] py-[14px] align-top";

/* ───────────────────────────────────────────────────────────────── hero */

function Hero() {
  return (
    <section className="bg-fx-navy">
      <div className="page-container">
        <HeroTabs label="Developers" tabs={menuTiles(developerMenu, "/status")} centered />
        <div className="mx-auto max-w-[950px] pb-[50px] pt-[40px] text-center lg:pb-[70px] lg:pt-[50px]">
          <h1 className={cn(fxPageH1, "text-white")}>Service status</h1>
          <p className="mx-auto mt-[20px] max-w-[640px] text-[18px] leading-[1.4] text-white">
            Get the latest status of our payments, payouts, dashboard and more.
          </p>
          <p className="mt-[24px] inline-flex items-center gap-[10px] rounded-full bg-white/10 px-[18px] py-[10px] text-[14px] font-medium text-white">
            <span className="relative flex size-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-75 motion-reduce:animate-none" />
              <span className="relative inline-flex size-2 rounded-full bg-brand" />
            </span>
            All systems operational · updated just now
          </p>
        </div>
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────── status center: the tables */

/** Ninety daily bars, dimmed and shortened on the days a service degraded. */
function UptimeBars({ dips }: { dips: number[] }) {
  return (
    <div className="flex h-[22px] items-end gap-[1px]" aria-hidden>
      {Array.from({ length: 90 }, (_, i) => (
        <span
          key={i}
          className={cn(
            "flex-1 rounded-[1px]",
            dips.includes(i) ? "h-[60%] bg-amber-400" : "h-full bg-fx-green/80",
          )}
        />
      ))}
    </div>
  );
}

function StatusCenter() {
  return (
    <section className="bg-white">
      <div className="page-container py-[50px] lg:py-[70px]">
        <h2 className={cn(fxPageH2, "text-fx-navy")}>Status center</h2>
        <p className={cn(fxCopy, "mt-[12px]")}>
          99.97% uptime across all services in the last 90 days · 2 incidents · 31 minutes mean time
          to resolution.
        </p>

        <div className="mt-[24px] overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse">
            <caption className="sr-only">Current status of each TrioPay service</caption>
            <thead>
              <tr>
                <th scope="col" className={cn(th, "w-[30%]")}>
                  Services
                </th>
                <th scope="col" className={th}>
                  Status
                </th>
                <th scope="col" className={cn(th, "w-[34%]")}>
                  Last 90 days
                </th>
              </tr>
            </thead>
            <tbody>
              {services.map((s, i) => (
                <tr key={s.name} className={i % 2 === 0 ? "bg-black/[0.05]" : undefined}>
                  <th
                    scope="row"
                    className={cn(td, "text-left text-[16px] font-medium text-fx-navy")}
                  >
                    {s.name}
                  </th>
                  <td className={cn(td, "text-[16px] leading-[22px] text-black")}>
                    <span className="inline-flex items-center gap-[8px]">
                      <span className="size-[9px] rounded-full bg-fx-green" aria-hidden />
                      Operating normally
                    </span>
                  </td>
                  <td className={td}>
                    <div className="flex items-center gap-[12px]">
                      <div className="hidden flex-1 md:block">
                        <UptimeBars dips={s.dips} />
                      </div>
                      <span className="numeric text-[14px] font-medium text-fx-navy">
                        {s.uptime}
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h3 className={cn(fxPageH3, "mt-[50px] text-fx-navy")}>Past incidents</h3>
        <p className={cn(fxCopy, "mt-[10px]")}>
          Every incident gets a public write-up, including what broke and what we changed
          afterwards.
        </p>
        <div className="mt-[20px] overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse">
            <caption className="sr-only">Incidents in the last 90 days</caption>
            <thead>
              <tr>
                <th scope="col" className={cn(th, "w-[130px]")}>
                  Date
                </th>
                <th scope="col" className={th}>
                  Incident
                </th>
                <th scope="col" className={cn(th, "w-[140px]")}>
                  Duration
                </th>
              </tr>
            </thead>
            <tbody>
              {incidents.map((inc, i) => (
                <tr key={inc.title} className={i % 2 === 0 ? "bg-black/[0.05]" : undefined}>
                  <td className={cn(td, "numeric whitespace-nowrap text-[14px] text-black")}>
                    {inc.date}
                  </td>
                  <td className={td}>
                    <p className="text-[16px] font-medium text-fx-navy">{inc.title}</p>
                    <p className="mt-[6px] text-[15px] leading-[22px] text-black">{inc.body}</p>
                  </td>
                  <td className={cn(td, "text-[14px] text-black")}>
                    {inc.duration}
                    <span className="mt-[6px] block font-medium text-fx-green">Resolved</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────────────────── FAQ, with "was this helpful?" */

function Helpful() {
  const [vote, setVote] = useState<"yes" | "no" | null>(null);
  if (vote) {
    return (
      <p className="mt-[16px] text-[14px] text-fx-green" role="status">
        Thank you for your feedback!
      </p>
    );
  }
  const btn =
    "rounded-full border-2 border-fx-navy px-[16px] py-[4px] text-[13px] font-medium text-fx-navy transition-colors hover:bg-fx-navy hover:text-white";
  return (
    <div className="mt-[16px] flex items-center gap-[10px] text-[14px] text-black/70">
      Was this answer helpful?
      <button type="button" onClick={() => setVote("yes")} className={btn}>
        Yes
      </button>
      <button type="button" onClick={() => setVote("no")} className={btn}>
        No
      </button>
    </div>
  );
}

function Faq() {
  return (
    <section className="bg-white">
      <div className="page-container pb-[70px] lg:pb-[90px]">
        <h2 className={cn(fxPageH2, "text-fx-navy")}>Frequently asked questions</h2>
        <Accordion type="single" collapsible className="mt-[24px] border-t border-[#b1b8ba]">
          {faqs.map((f, i) => (
            <AccordionItem key={f.q} value={`faq-${i}`} className="border-[#b1b8ba]">
              <AccordionTrigger className="py-[20px] text-left text-[20px] font-medium leading-[26px] text-fx-navy hover:no-underline">
                {f.q}
              </AccordionTrigger>
              <AccordionContent className="pb-[24px]">
                <p className={fxCopy}>{f.a}</p>
                <Helpful />
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}

/* ─────────────────────────────── popular topics, the navy band */

const topics: { label: string; to: string }[] = [
  { label: "STK push", to: "/docs" },
  { label: "Webhooks", to: "/docs" },
  { label: "Idempotency", to: "/docs/api" },
  { label: "Settlement", to: "/how-it-works" },
  { label: "Refunds", to: "/help" },
  { label: "Payouts", to: "/help" },
  { label: "Changelog", to: "/changelog" },
];

function Topics() {
  return (
    <section className="bg-fx-navy">
      <div className="page-container pb-[160px] pt-[50px] lg:pb-[190px] lg:pt-[60px]">
        <div className="grid gap-[40px] lg:grid-cols-2 lg:gap-[60px]">
          <div>
            <p className="text-[20px] leading-[26px] text-white">Popular topics</p>
            <div className="mt-[16px] flex flex-wrap gap-[10px]">
              {topics.map((t) => (
                <Link
                  key={t.label}
                  to={t.to}
                  className="rounded-full border border-white/40 px-[16px] py-[7px] text-[14px] text-white transition-colors hover:bg-white hover:text-fx-navy"
                >
                  {t.label}
                </Link>
              ))}
            </div>
          </div>
          <div>
            <p className="text-[20px] leading-[26px] text-white">Developer resources</p>
            <p className={cn(fxCopyDark, "mt-[10px]")}>
              Not sure whether it&apos;s you or us? The docs cover every error code, and the API
              reference lists what each endpoint returns when something goes wrong.
            </p>
            <div className="mt-[16px] flex flex-wrap gap-x-[24px] gap-y-[10px]">
              <ArrowLink to="/docs" tone="white">
                Documentation
              </ArrowLink>
              <ArrowLink to="/docs/api" tone="white">
                API reference
              </ArrowLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ──────────────────────── "how can we help?", straddling navy and white */

function HowCanWeHelp() {
  return (
    <div className="relative">
      <div className="absolute inset-x-0 top-0 h-1/2 bg-fx-navy" aria-hidden />
      <div className="page-container relative -mt-[110px] lg:-mt-[130px]">
        <div className="rounded-[10px] bg-fx-bg px-[20px] py-[30px] shadow-[0_0_10px_0_rgb(0_0_0/0.14)] sm:px-[40px] lg:px-[60px] lg:py-[50px]">
          {/* Copy left, image right; on phones the copy leads. */}
          <div className="flex flex-col-reverse gap-[30px] lg:flex-row-reverse lg:items-center">
            <div className="lg:flex-1">
              <img
                src={unsplash("1522202176988-66273c2fd55f")}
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

/* ─────────────────────────── three teasers, the closing navy band */

const resilience = [
  {
    title: "Retry without fear",
    body: "Send an Idempotency-Key with every write, and a retry during an incident returns the original payment instead of a new one.",
    to: "/video-tutorials",
    label: "Watch the idempotency tutorial",
  },
  {
    title: "Catch up on webhooks",
    body: "Verify signatures, return a 2xx fast and process asynchronously, so a slow day on our side never costs you an event.",
    to: "/docs",
    label: "Read about webhooks",
  },
  {
    title: "Know the payment lifecycle",
    body: "A payment can only move between the states the machine allows, so you always know what a delayed payment will do next.",
    to: "/how-it-works",
    label: "See the lifecycle",
  },
];

function Resilience() {
  return (
    <section className="bg-fx-navy">
      <div className="page-container py-[60px] lg:py-[80px]">
        <h2 className={cn(fxPageH2, "text-center text-white")}>
          Tools to help you build for bad days
        </h2>
        <div className="mt-[40px] grid gap-[40px] md:grid-cols-3 md:gap-[30px]">
          {resilience.map((r) => (
            <div key={r.title} className="flex flex-col">
              <h3 className={cn(fxCardTitle, "text-white")}>{r.title}</h3>
              <p className={cn(fxCopyDark, "mt-[10px] flex-1")}>{r.body}</p>
              <ArrowLink to={r.to} tone="white" className="mt-[20px]">
                {r.label}
              </ArrowLink>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function StatusPage() {
  return (
    <>
      <Hero />
      <StatusCenter />
      <Faq />
      <Topics />
      <HowCanWeHelp />
      <div className="h-[60px] bg-white lg:h-[80px]" aria-hidden />
      <Resilience />
    </>
  );
}
