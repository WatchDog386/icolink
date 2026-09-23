import { createFileRoute } from "@tanstack/react-router";
import { Check, Gauge, ShieldCheck, Wallet, X, Zap } from "lucide-react";
import { PageHero } from "@/components/app/marketing/PageHero";
import {
  CheckItem,
  CtaBand,
  Eyebrow,
  IconTile,
  Panel,
  PrimaryLink,
  SecondaryLink,
  Section,
  SectionHeading,
  Stat,
} from "@/components/app/marketing/ui";

export const Route = createFileRoute("/_marketing/why")({
  head: () => ({
    meta: [
      { title: "Why TrioPay — Payments infrastructure for Kenya" },
      {
        name: "description",
        content:
          "See why 2,400+ Kenyan businesses trust TrioPay: routing that lifts M-Pesa success rates, a ledger you can audit, and support that answers.",
      },
    ],
  }),
  component: WhyPage,
});

const pillars = [
  {
    icon: Zap,
    title: "The highest success rates on the market",
    body: "Smart provider routing and automatic retries push M-Pesa STK success above 92% — well ahead of a single-provider integration.",
    wide: true,
  },
  {
    icon: Wallet,
    title: "Money you can prove",
    body: "Every shilling posts as a balanced double-entry to an immutable ledger. No balance is ever a SUM over a transactions table.",
  },
  {
    icon: ShieldCheck,
    title: "Compliance from day one",
    body: "Segregated settlement accounts, audit logs on every mutation, and a program built around the CBK's PSP guidelines.",
  },
  {
    icon: Gauge,
    title: "Support that answers",
    body: "A dedicated integration engineer above KES 1M/month, and a help desk that replies inside one business day for everyone else.",
  },
];

const comparison: { label: string; triopay: string; wrapper: string }[] = [
  {
    label: "Settlement",
    triopay: "T+1, itemised to the shilling",
    wrapper: "Batched, opaque fee deductions",
  },
  {
    label: "Ledger",
    triopay: "Immutable double-entry journal",
    wrapper: "Derived balances that drift",
  },
  {
    label: "Retries",
    triopay: "Idempotency-Key on every mutation",
    wrapper: "Manual dedupe on your side",
  },
  {
    label: "Webhooks",
    triopay: "Signed, retried, replayable",
    wrapper: "Fire-and-forget, no replay",
  },
  {
    label: "Support",
    triopay: "Named engineer for scaled merchants",
    wrapper: "Shared ticket queue",
  },
];

const rails: [string, number, string][] = [
  ["M-Pesa STK", 92, "#00b87a"],
  ["Airtel Money", 78, "#0aa5c2"],
  ["Card", 71, "#94a3b8"],
];

function SuccessCard() {
  return (
    <Panel className="p-8">
      <div className="flex items-start justify-between">
        <div>
          <Eyebrow>Live success rates</Eyebrow>
          <p className="mt-4 text-sm text-gray-500">Rolling 30-day average, all merchants</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-3 py-1 text-xs font-bold text-brand-ink">
          <span className="relative flex size-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-75" />
            <span className="relative inline-flex size-1.5 rounded-full bg-brand" />
          </span>
          Live
        </span>
      </div>
      <div className="mt-8 space-y-6">
        {rails.map(([label, value, color]) => (
          <div key={label}>
            <div className="mb-2 flex items-baseline justify-between">
              <span className="text-sm font-bold text-gray-900">{label}</span>
              <span className="numeric display text-2xl text-gray-900">{value}%</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-gray-100">
              <div
                className="h-full rounded-full"
                style={{ width: `${value}%`, background: color }}
              />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-8 border-t border-gray-100 pt-6">
        <p className="text-sm leading-relaxed text-gray-600">
          Merchants switching from a direct Daraja integration typically see failed checkouts drop
          by two thirds in the first month.
        </p>
      </div>
    </Panel>
  );
}

function WhyPage() {
  return (
    <>
      <PageHero
        eyebrow="Why TrioPay"
        title="Payments infrastructure that doesn't"
        highlight="fight you"
        description="Over 2,400 Kenyan businesses run their M-Pesa, Airtel Money and card collections on TrioPay. Here's what that actually buys you."
        media={<SuccessCard />}
      >
        <div className="mt-10 flex flex-wrap gap-3">
          <PrimaryLink to="/register">Create a free account</PrimaryLink>
          <SecondaryLink to="/customers">See customer stories</SecondaryLink>
        </div>
      </PageHero>

      <Section tone="mist">
        <SectionHeading
          eyebrow="Built different"
          title="Four things we refuse to compromise on"
          lead="Payments is a correctness problem before it's a features problem. These are the places we spend our engineering time."
        />
        <div className="mt-14 grid gap-5 lg:grid-cols-3">
          {pillars.map((p) => (
            <Panel key={p.title} hover className={p.wide ? "lg:col-span-3" : ""}>
              <div className={p.wide ? "flex flex-col gap-6 sm:flex-row sm:items-center" : ""}>
                <IconTile icon={p.icon} solid={p.wide} />
                <div className={p.wide ? "flex-1" : "mt-5"}>
                  <h3
                    className={
                      p.wide
                        ? "display-tight text-2xl text-gray-900 sm:text-3xl"
                        : "display-tight text-lg text-gray-900"
                    }
                  >
                    {p.title}
                  </h3>
                  <p className={cnLead(p.wide)}>{p.body}</p>
                </div>
              </div>
            </Panel>
          ))}
        </div>
      </Section>

      <Section>
        <SectionHeading
          eyebrow="Comparison"
          title="TrioPay vs. a generic payment wrapper"
          lead="Plenty of tools sit in front of M-Pesa. Few treat your ledger, your webhooks and your retries as first-class problems."
        />
        <div className="mt-12 overflow-hidden rounded-2xl bg-white shadow-soft ring-1 ring-gray-900/[0.06]">
          <div className="hidden grid-cols-[1.1fr_1.4fr_1.2fr] gap-4 bg-mist px-7 py-4 text-[11px] font-bold uppercase tracking-[0.12em] text-gray-400 sm:grid">
            <span>Capability</span>
            <span className="text-brand-ink">TrioPay</span>
            <span>Generic wrapper</span>
          </div>
          <div className="divide-y divide-gray-100">
            {comparison.map((row) => (
              <div
                key={row.label}
                className="grid gap-3 px-7 py-5 sm:grid-cols-[1.1fr_1.4fr_1.2fr] sm:gap-4 sm:py-6"
              >
                <p className="text-sm font-bold text-gray-900">{row.label}</p>
                <p className="flex gap-2.5 text-sm text-gray-700">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-brand/12 text-brand-ink">
                    <Check className="size-3" strokeWidth={3.5} />
                  </span>
                  {row.triopay}
                </p>
                <p className="flex gap-2.5 text-sm text-gray-400">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-gray-100 text-gray-400">
                    <X className="size-3" strokeWidth={3.5} />
                  </span>
                  {row.wrapper}
                </p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section tone="ink" decorated>
        <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:items-center">
          <SectionHeading
            dark
            eyebrow="By the numbers"
            title="Scale that's already been tested"
            lead="Every figure here is measured from production traffic, not a pitch deck."
          />
          <div className="grid gap-10 sm:grid-cols-3">
            <Stat dark value="2,400+" label="businesses live on TrioPay" />
            <Stat dark value="KES 48B" label="processed in the last 12 months" />
            <Stat dark value="99.95%" label="measured payment success rate" />
          </div>
        </div>
      </Section>

      <Section tone="mist">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <SectionHeading
              eyebrow="Switching"
              title="Moving over takes an afternoon, not a quarter"
              lead="Run TrioPay alongside your current provider, shift traffic when the numbers convince you."
            />
          </div>
          <ul className="space-y-4 text-base">
            <CheckItem>Keep your existing provider live while you test in parallel</CheckItem>
            <CheckItem>Import historical customers and payment references</CheckItem>
            <CheckItem>Sandbox mirrors production behaviour, including failure modes</CheckItem>
            <CheckItem>An integration engineer joins your Slack for the first two weeks</CheckItem>
          </ul>
        </div>
      </Section>

      <CtaBand
        title="See it for yourself"
        lead="Sandbox access is free and doesn't require a card."
        secondary={{ to: "/contact", label: "Talk to sales" }}
      />
    </>
  );
}

function cnLead(wide?: boolean) {
  return wide
    ? "mt-3 max-w-2xl text-base leading-relaxed text-gray-600 sm:text-lg"
    : "mt-3 text-sm leading-relaxed text-gray-600";
}
