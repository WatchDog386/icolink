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
import { HowCanWeHelp } from "@/components/app/marketing/support";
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
      { title: "Network status — ICOLINK" },
      {
        name: "description",
        content:
          "Service status, maintenance notes and coverage updates for ICOLINK internet and CCTV.",
      },
    ],
  }),
  component: StatusPage,
});

/*
 * Laid out after forex.com's "Service updates" page: a short centred navy
 * hero, a "Status Center" striped table
 * (plus the incident history in the same table style), an FAQ whose answers
 * each ask "was this helpful?", a navy band of popular topics, a grey
 * "How can we help?" callout straddling the navy and the white, and a navy
 * row of three teasers.
 */

const services = [
  { name: "Home internet — Nyahururu", uptime: "99.98%", dips: [] as number[] },
  { name: "Home internet — Ol Kalou", uptime: "99.97%", dips: [44] },
  { name: "Home internet — Ma4", uptime: "99.95%", dips: [27, 61] },
  { name: "Home internet — Maralal", uptime: "99.92%", dips: [12, 27, 73] },
  { name: "Business internet", uptime: "99.96%", dips: [58] },
  { name: "CCTV installation service", uptime: "99.99%", dips: [] },
  { name: "Customer support", uptime: "99.99%", dips: [] },
];

const incidents = [
  {
    date: "12 Aug 2026",
    title: "Planned maintenance in Nyahururu",
    body: "A maintenance window briefly slowed evening internet speeds while our team upgraded network equipment. Service returned to normal after the window and no customer packages changed.",
    duration: "41 minutes",
  },
  {
    date: "03 Jun 2026",
    title: "CCTV remote viewing delays",
    body: "Some customers saw delayed notifications in the CCTV viewing app while our team updated the service. Live viewing and recordings remained available during the update.",
    duration: "22 minutes",
  },
];

const faqs = [
  {
    q: "What happens to my internet during planned maintenance?",
    a: "Maintenance windows are scheduled to keep disruption short. If your connection is affected, restart your router once the window ends and contact support if it does not return to normal.",
  },
  {
    q: "Does maintenance change my monthly package price?",
    a: "No. Planned maintenance is part of keeping your service reliable, and your monthly package price stays the same.",
  },
  {
    q: "Where do I check coverage in my area?",
    a: "ICOLINK serves Nyahururu, Maralal, Ol Kalou and Ma4. Coverage can vary by street and building, so call 0703 126 213 or message WhatsApp ICOLINK to confirm your address.",
  },
  {
    q: "How do I report a problem I think is on your side?",
    a: "Contact support on 0703 126 213 or icolinktechnologies@gmail.com with your location and a short description of the issue. Our team will help troubleshoot and arrange a visit if needed.",
  },
  {
    q: "Where do I find updates about internet and CCTV services?",
    a: "This page lists current service status and past incidents. For planned maintenance or coverage updates in your area, message WhatsApp ICOLINK or use the contact page.",
  },
];

/** The reference's striped table cells: grey hairlines, every other row tinted. */
const th =
  "border-b-2 border-[#b1b8ba] px-[12px] py-[12px] text-left fs-14 font-semibold text-fx-navy";
const td = "border-t border-[#b1b8ba] px-[12px] py-[14px] align-top";

/* ───────────────────────────────────────────────────────────────── hero */

function Hero() {
  return (
    <section className="bg-fx-navy">
      <div className="page-container">
        <div className="mx-auto max-w-[950px] py-[96px] text-center lg:py-[111px]">
          <h1 className={cn(fxPageH1, "text-white")}>Service status</h1>
          <p className="mx-auto mt-[20px] max-w-[640px] fs-18 leading-[1.4] text-white">
            Get the latest status of our internet services, CCTV installation and customer support.
          </p>
          <p className="mt-[24px] inline-flex items-center gap-[10px] rounded-full bg-white/10 px-[18px] py-[10px] fs-14 font-medium text-white">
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
          Service updates across ICOLINK internet and CCTV · 2 incidents in the last 90 days · 31
          minutes mean time to resolution.
        </p>

        <div className="mt-[24px] overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse">
            <caption className="sr-only">Current status of each ICOLINK service</caption>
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
                  <th scope="row" className={cn(td, "text-left fs-16 font-medium text-fx-navy")}>
                    {s.name}
                  </th>
                  <td className={cn(td, "fs-16 lh-22 text-black")}>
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
                      <span className="numeric fs-14 font-medium text-fx-navy">{s.uptime}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h3 className={cn(fxPageH3, "mt-[50px] text-fx-navy")}>Past incidents</h3>
        <p className={cn(fxCopy, "mt-[10px]")}>
          Every incident gets a public write-up, including what happened and what we changed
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
                  <td className={cn(td, "numeric whitespace-nowrap fs-14 text-black")}>
                    {inc.date}
                  </td>
                  <td className={td}>
                    <p className="fs-16 font-medium text-fx-navy">{inc.title}</p>
                    <p className="mt-[6px] fs-15 lh-22 text-black">{inc.body}</p>
                  </td>
                  <td className={cn(td, "fs-14 text-black")}>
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
      <p className="mt-[16px] fs-14 text-fx-green" role="status">
        Thank you for your feedback!
      </p>
    );
  }
  const btn =
    "rounded-full border-2 border-fx-navy px-[16px] py-[4px] fs-13 font-medium text-fx-navy transition-colors hover:bg-fx-navy hover:text-white";
  return (
    <div className="mt-[16px] flex items-center gap-[10px] fs-14 text-black/70">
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
              <AccordionTrigger className="py-[20px] text-left fs-20 font-medium lh-26 text-fx-navy hover:no-underline">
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
  { label: "Internet packages", to: "/pricing" },
  { label: "Coverage areas", to: "/help" },
  { label: "Installation", to: "/guides" },
  { label: "CCTV", to: "/help" },
  { label: "Wi-Fi help", to: "/help" },
  { label: "Customer support", to: "/contact" },
  { label: "Blog", to: "/blog" },
];

function Topics() {
  return (
    <section className="bg-fx-navy">
      <div className="page-container pb-[160px] pt-[50px] lg:pb-[190px] lg:pt-[60px]">
        <div className="grid gap-[40px] lg:grid-cols-2 lg:gap-[60px]">
          <div>
            <p className="fs-20 lh-26 text-white">Popular topics</p>
            <div className="mt-[16px] flex flex-wrap gap-[10px]">
              {topics.map((t) => (
                <Link
                  key={t.label}
                  to={t.to}
                  className="rounded-full border border-white/40 px-[16px] py-[7px] fs-14 text-white transition-colors hover:bg-white hover:text-fx-navy"
                >
                  {t.label}
                </Link>
              ))}
            </div>
          </div>
          <div>
            <p className="fs-20 lh-26 text-white">Need help with your connection?</p>
            <p className={cn(fxCopyDark, "mt-[10px]")}>
              Not sure whether the issue is with your router, your devices or our network? Our
              support team can walk you through simple checks and arrange a technician visit if
              needed.
            </p>
            <div className="mt-[16px] flex flex-wrap gap-x-[24px] gap-y-[10px]">
              <ArrowLink to="/contact" tone="white">
                Contact support
              </ArrowLink>
              <ArrowLink to="/guides" tone="white">
                Read the guides
              </ArrowLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────── three teasers, the closing navy band */

const resilience = [
  {
    title: "Check your router first",
    body: "Most slow Wi-Fi problems start at home: restart the router, move it away from walls and metal objects, and connect devices closer before calling support.",
    to: "/guides",
    label: "Read the Wi-Fi guide",
  },
  {
    title: "Know your package",
    body: "Every ICOLINK package lists its speed and monthly price, so you always know what to expect from your connection.",
    to: "/pricing",
    label: "Compare packages",
  },
  {
    title: "Plan your CCTV coverage",
    body: "From one camera to a full business system, our team helps you choose camera positions and check your coverage before installation day.",
    to: "/video-tutorials",
    label: "Watch installation tutorials",
  },
];

function Resilience() {
  return (
    <section className="bg-fx-navy">
      <div className="page-container py-[60px] lg:py-[80px]">
        <h2 className={cn(fxPageH2, "text-center text-white")}>Tools to help you stay connected</h2>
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
