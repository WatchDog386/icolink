import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";
import { PageHero } from "@/components/app/marketing/PageHero";
import { fxH3 } from "@/components/app/marketing/fx";
import { cn } from "@/lib/utils";
import {
  CtaBand,
  Panel,
  Section,
  SectionHeading,
  Stat,
  TextLink,
} from "@/components/app/marketing/ui";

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

function UptimeBars({ dips }: { dips: number[] }) {
  const bars = Array.from({ length: 90 }, (_, i) => dips.includes(i));
  return (
    <div className="mt-4 flex h-9 items-end gap-[2px]">
      {bars.map((isDip, i) => (
        <span
          key={i}
          title={isDip ? "Degraded" : "Operational"}
          className={`flex-1 rounded-[2px] transition-all duration-150 hover:opacity-70 ${
            isDip ? "h-[60%] bg-amber-400" : "h-full bg-brand/85"
          }`}
        />
      ))}
    </div>
  );
}

function StatusPage() {
  return (
    <>
      <PageHero
        eyebrow="Status"
        title="All systems"
        highlight="operational"
        description="Real-time and historical uptime for every TrioPay service, updated continuously."
      >
        <div className="mt-10 inline-flex items-center gap-2.5 rounded-full bg-brand/10 px-5 py-3 text-sm font-bold text-brand-ink">
          <span className="relative flex size-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-75" />
            <span className="relative inline-flex size-2 rounded-full bg-brand" />
          </span>
          All systems operational · updated just now
        </div>
      </PageHero>

      <Section tone="ink" decorated innerClassName="py-12 lg:py-16">
        <div className="grid gap-10 sm:grid-cols-3">
          <Stat dark value="99.97%" label="90-day uptime, all services" />
          <Stat dark value="2" label="incidents in the last 90 days" />
          <Stat dark value="31 min" label="mean time to resolution" />
        </div>
      </Section>

      <Section tone="mist">
        <SectionHeading eyebrow="Services" title="Last 90 days" />
        <div className="mt-12 space-y-4">
          {services.map((s) => (
            <Panel key={s.name} className="p-6">
              <div className="flex items-center justify-between gap-4">
                <span className="inline-flex items-center gap-2.5 text-sm font-bold text-gray-900">
                  <CheckCircle2 className="size-4 text-brand" />
                  {s.name}
                </span>
                <span className="numeric text-sm font-bold text-brand-ink">{s.uptime}</span>
              </div>
              <UptimeBars dips={s.dips} />
              <div className="mt-2.5 flex justify-between text-[11px] font-medium text-gray-400">
                <span>90 days ago</span>
                <span>Today</span>
              </div>
            </Panel>
          ))}
        </div>
      </Section>

      <Section>
        <SectionHeading
          eyebrow="History"
          title="Past incidents"
          lead="Every incident gets a public write-up, including what broke and what we changed afterwards."
        />
        <div className="mt-12 space-y-4">
          {incidents.map((inc) => (
            <Panel key={inc.title}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className={cn(fxH3, "text-fx-navy")}>{inc.title}</h3>
                  <p className="mt-1 text-xs font-medium text-gray-400">
                    {inc.date} · {inc.duration}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-3 py-1 text-xs font-bold text-brand-ink">
                  <CheckCircle2 className="size-3.5" /> Resolved
                </span>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-fx-navy">{inc.body}</p>
            </Panel>
          ))}
        </div>
        <p className="mt-10 text-sm text-fx-navy/70">
          Looking for what shipped instead of what broke?{" "}
          <TextLink to="/changelog">Read the changelog</TextLink>
        </p>
      </Section>

      <CtaBand
        title="Build on infrastructure that stays up."
        lead="Every incident above is public, post-mortemed and fed back into the platform."
        secondary={{ to: "/developers", label: "See the API" }}
      />
    </>
  );
}
