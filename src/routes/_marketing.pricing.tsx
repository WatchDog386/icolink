import { createFileRoute } from "@tanstack/react-router";
import { Check, Info, Minus } from "lucide-react";
import { useMemo, useState } from "react";
import { fxH2, fxH3 } from "@/components/app/marketing/fx";
import {
  CheckItem,
  CtaBand,
  Eyebrow,
  PrimaryLink,
  SecondaryLink,
  Section,
  SectionHeading,
} from "@/components/app/marketing/ui";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_marketing/pricing")({
  head: () => ({
    meta: [
      { title: "Pricing — TrioPay" },
      {
        name: "description",
        content:
          "One transparent rate per rail: M-Pesa and Airtel Money at 1.5%, local cards at 2.9%, international at 3.8%. Fees capped. No setup fees, no monthly minimums.",
      },
    ],
  }),
  component: PricingPage,
});

/** Percentage taken per successful transaction, and the ceiling it stops at. */
const RAILS = [
  { id: "mpesa", label: "M-Pesa", rate: 0.015, cap: 300_00, blurb: "STK push" },
  { id: "airtel", label: "Airtel Money", rate: 0.015, cap: 300_00, blurb: "Airtel prompt" },
  { id: "card", label: "Local card", rate: 0.029, cap: 500_00, blurb: "Visa & Mastercard" },
  { id: "intl", label: "International", rate: 0.038, cap: null, blurb: "Cross-border" },
] as const;

type RailId = (typeof RAILS)[number]["id"];

/** Amounts are held in cents so the arithmetic never touches a float. */
const PRESETS = [500_00, 2_500_00, 5_000_00, 25_000_00];

function kes(cents: number, withDecimals = true) {
  return (cents / 100).toLocaleString("en-KE", {
    minimumFractionDigits: withDecimals ? 2 : 0,
    maximumFractionDigits: withDecimals ? 2 : 0,
  });
}

function feeFor(amountCents: number, rail: (typeof RAILS)[number]) {
  const raw = Math.round(amountCents * rail.rate);
  return rail.cap !== null ? Math.min(raw, rail.cap) : raw;
}

function Calculator() {
  const [amount, setAmount] = useState(5_000_00);
  const [railId, setRailId] = useState<RailId>("mpesa");
  const [raw, setRaw] = useState("5000");

  const rail = RAILS.find((r) => r.id === railId) ?? RAILS[0];
  const fee = useMemo(() => feeFor(amount, rail), [amount, rail]);
  const net = amount - fee;
  const effective = amount > 0 ? (fee / amount) * 100 : 0;
  const capped = rail.cap !== null && Math.round(amount * rail.rate) > rail.cap;

  const commit = (text: string) => {
    setRaw(text);
    const digits = Number(text.replace(/[^0-9.]/g, ""));
    if (Number.isFinite(digits)) setAmount(Math.max(0, Math.round(digits * 100)));
  };

  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-float ring-1 ring-gray-900/[0.08]">
      <div className="border-b border-gray-100 px-7 py-5">
        <Eyebrow>Fee calculator</Eyebrow>
        <p className="mt-3 text-sm text-gray-500">
          Enter a sale and see exactly what lands in your account.
        </p>
      </div>

      <div className="grid gap-8 p-7 sm:grid-cols-[1fr_auto] sm:items-start">
        <div>
          <label
            htmlFor="amount"
            className="text-xs font-bold uppercase tracking-[0.12em] text-gray-400"
          >
            Transaction amount
          </label>
          <div className="mt-2 flex items-center gap-2 rounded-xl bg-mist px-4 ring-1 ring-gray-900/[0.06] focus-within:bg-white focus-within:ring-2 focus-within:ring-brand">
            <span className="text-sm font-bold text-gray-400">KES</span>
            <input
              id="amount"
              inputMode="decimal"
              value={raw}
              onChange={(e) => commit(e.target.value)}
              className="numeric w-full bg-transparent py-3.5 text-lg font-bold text-gray-900 outline-none"
            />
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button
                key={p}
                onClick={() => {
                  setAmount(p);
                  setRaw(String(p / 100));
                }}
                className={cn(
                  "numeric rounded-full px-3 py-1.5 text-xs font-bold transition-colors",
                  amount === p
                    ? "bg-brand text-white"
                    : "bg-gray-900/[0.04] text-gray-600 hover:bg-gray-900/[0.08]",
                )}
              >
                {kes(p, false)}
              </button>
            ))}
          </div>

          <p className="mt-6 text-xs font-bold uppercase tracking-[0.12em] text-gray-400">
            Payment rail
          </p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {RAILS.map((r) => (
              <button
                key={r.id}
                onClick={() => setRailId(r.id)}
                className={cn(
                  "rounded-xl px-3 py-2.5 text-left text-sm font-bold transition-all",
                  railId === r.id
                    ? "bg-ink text-white"
                    : "bg-mist text-gray-700 ring-1 ring-gray-900/[0.06] hover:bg-gray-900/[0.04]",
                )}
              >
                {r.label}
                <span
                  className={cn(
                    "numeric mt-0.5 block text-xs font-medium",
                    railId === r.id ? "text-white/55" : "text-gray-400",
                  )}
                >
                  {(r.rate * 100).toFixed(1)}%
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="sm:w-56">
          <dl className="space-y-3">
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-sm text-gray-500">Customer pays</dt>
              <dd className="numeric text-sm font-bold text-gray-900">{kes(amount)}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="flex items-center gap-1 text-sm text-gray-500">
                <Minus className="size-3" /> Fee
              </dt>
              <dd className="numeric text-sm font-bold text-gray-900">{kes(fee)}</dd>
            </div>
            <div className="border-t border-gray-100 pt-3">
              <dt className="text-xs font-bold uppercase tracking-[0.12em] text-gray-400">
                You receive
              </dt>
              <dd className="numeric display mt-1 text-3xl text-brand-ink">{kes(net)}</dd>
            </div>
          </dl>
          <p className="numeric mt-4 rounded-lg bg-mist px-3 py-2 text-xs text-gray-500">
            Effective rate {effective.toFixed(2)}%
          </p>
          {capped ? (
            <p className="mt-2 flex gap-1.5 text-xs leading-relaxed text-brand-ink">
              <Info className="mt-0.5 size-3 shrink-0" />
              Fee capped at KES {kes(rail.cap ?? 0, false)} on this rail.
            </p>
          ) : null}
        </div>
      </div>

      <div className="border-t border-gray-100 bg-mist px-7 py-4">
        <p className="text-xs text-gray-500">
          Settles T+1, net of fees. No setup fee, no monthly minimum, nothing charged on failed
          payments.
        </p>
      </div>
    </div>
  );
}

/** Same sale priced across every rail, so the trade-off is visible at a glance. */
function RailComparison() {
  const [amount, setAmount] = useState(5_000_00);
  const cheapest = Math.min(...RAILS.map((r) => feeFor(amount, r)));

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-sm font-semibold text-gray-500">Compare a sale of</span>
        {PRESETS.map((p) => (
          <button
            key={p}
            onClick={() => setAmount(p)}
            className={cn(
              "numeric rounded-full px-4 py-2 text-sm font-bold transition-colors",
              amount === p
                ? "bg-ink text-white"
                : "bg-white text-gray-600 ring-1 ring-gray-900/[0.08] hover:bg-gray-900/[0.04]",
            )}
          >
            KES {kes(p, false)}
          </button>
        ))}
      </div>

      <div className="mt-8 overflow-hidden rounded-2xl bg-white shadow-soft ring-1 ring-gray-900/[0.06]">
        <div className="hidden grid-cols-[1.2fr_0.8fr_1fr_1fr_1.4fr] gap-4 bg-mist px-7 py-4 text-[11px] font-bold uppercase tracking-[0.12em] text-gray-400 sm:grid">
          <span>Rail</span>
          <span>Rate</span>
          <span>Fee</span>
          <span>You receive</span>
          <span>Share of the sale</span>
        </div>
        <div className="divide-y divide-gray-100">
          {RAILS.map((r) => {
            const fee = feeFor(amount, r);
            const pct = amount > 0 ? (fee / amount) * 100 : 0;
            const best = fee === cheapest;
            return (
              <div
                key={r.id}
                className="grid gap-2 px-7 py-5 sm:grid-cols-[1.2fr_0.8fr_1fr_1fr_1.4fr] sm:items-center sm:gap-4"
              >
                <div>
                  <p className="text-sm font-bold text-gray-900">
                    {r.label}
                    {best ? (
                      <span className="ml-2 rounded-full bg-brand/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand-ink">
                        Lowest
                      </span>
                    ) : null}
                  </p>
                  <p className="mt-0.5 text-xs text-gray-400">{r.blurb}</p>
                </div>
                <p className="numeric text-sm text-gray-500">{(r.rate * 100).toFixed(1)}%</p>
                <p className="numeric text-sm font-bold text-gray-900">{kes(fee)}</p>
                <p className="numeric text-sm font-bold text-brand-ink">{kes(amount - fee)}</p>
                <div className="flex items-center gap-3">
                  <div className="h-1.5 w-full max-w-[140px] overflow-hidden rounded-full bg-gray-100">
                    <div
                      className={cn("h-full rounded-full", best ? "bg-brand" : "bg-gray-300")}
                      style={{ width: `${Math.min(100, pct * 12)}%` }}
                    />
                  </div>
                  <span className="numeric text-xs text-gray-400">{pct.toFixed(2)}%</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

const included = [
  "No setup fees",
  "No monthly minimums",
  "T+1 settlement by default",
  "Unlimited sandbox usage",
  "Webhooks and delivery logs",
  "Standard support at every volume",
  "Multi-user dashboard access",
  "Reconciliation exports",
];

const faqs: [string, string][] = [
  [
    "How long does it take to get my money?",
    "Settlement is T+1 by default. A payment that clears on Monday lands in your bank account or M-Pesa wallet on Tuesday.",
  ],
  [
    "How much does it cost to integrate TrioPay?",
    "Nothing. Integration is free, sandbox is free and unlimited, and there is no setup or maintenance fee.",
  ],
  [
    "When are fees charged?",
    "Deducted automatically from each successful transaction before settlement. You never get an invoice.",
  ],
  [
    "Do failed payments cost anything?",
    "No. You are only ever charged on successful transactions.",
  ],
  [
    "Are fees capped?",
    "On M-Pesa and Airtel Money the fee stops at KES 300, and on local cards at KES 500. Large transactions get cheap fast.",
  ],
  [
    "Can I get settled in USD?",
    "Yes. You can charge international cards in KES or USD and settle into a Kenya-based USD account.",
  ],
  [
    "Do you offer volume discounts?",
    "Yes. Merchants processing large volumes get a reduced per-rail rate — talk to sales for a concession.",
  ],
  [
    "What about refunds?",
    "Refunding returns the full amount to the customer. The original processing fee is not returned.",
  ],
];

/** Headline rate per family of rails, as the reference presents them. */
const rateCards: { label: string; rate: string; lines: string[] }[] = [
  {
    label: "For M-Pesa and Airtel Money",
    rate: "1.5%",
    lines: ["No upfront or monthly fees.", "The fee stops at KES 300 per transaction."],
  },
  {
    label: "For card transactions",
    rate: "2.9%",
    lines: [
      "2.9% per local card, 3.8% per international card.",
      "Charge international cards in KES or USD, and settle in either.",
    ],
  },
];

/** Flat payout fees, banded by amount. Separate from the percentage a
    collection costs — these are what it costs to move money back out. */
const payoutFees: { title: string; rows: [string, string][] }[] = [
  {
    title: "Payouts to an M-Pesa wallet",
    rows: [
      ["KES 1 – 1,500", "KES 20"],
      ["KES 1,501 – 20,000", "KES 40"],
      ["Above KES 20,000", "KES 60"],
    ],
  },
  {
    title: "Payouts to a Paybill or Till",
    rows: [
      ["KES 1 – 1,500", "KES 40"],
      ["KES 1,501 – 10,000", "KES 80"],
      ["KES 10,001 – 40,000", "KES 140"],
      ["KES 40,001 – 999,999", "KES 180"],
      ["KES 1,000,000 and above", "KES 350"],
    ],
  },
  {
    title: "Payouts to a bank account",
    rows: [
      ["KES 1 – 10,000", "KES 80"],
      ["KES 10,001 – 50,000", "KES 120"],
      ["KES 50,001 – 999,999", "KES 140"],
      ["KES 1,000,000 and above", "KES 350"],
    ],
  },
];

function PricingPage() {
  return (
    <>
      {/* Rate first, the way the reference opens: the headline number is the
          page's whole argument, so nothing competes with it above the fold. */}
      <section className="bg-white">
        <div className="page-container pb-4 pt-16 lg:pt-20">
          <h1 className={cn(fxH2, "max-w-3xl text-fx-navy")}>Simple, fair pricing</h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-fx-navy">
            TrioPay only makes money when you do. No setup fee, no monthly minimum, and nothing at
            all on a failed payment.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <PrimaryLink to="/register">Create a free account</PrimaryLink>
            <SecondaryLink to="/contact">Talk to sales</SecondaryLink>
          </div>
        </div>
      </section>

      <Section innerClassName="pt-10 lg:pt-14">
        <div className="grid gap-5 lg:grid-cols-2">
          {rateCards.map((c) => (
            <div key={c.label} className="rounded-2xl bg-mist p-8 sm:p-10">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand-ink">
                {c.label}
              </p>
              <p className="numeric mt-5 text-6xl font-semibold tracking-tight text-gray-900">
                {c.rate}
              </p>
              <ul className="mt-6 space-y-2.5">
                {c.lines.map((l) => (
                  <li key={l} className="flex gap-2.5 text-sm leading-relaxed text-fx-navy">
                    <Check className="mt-0.5 size-4 shrink-0 text-brand" strokeWidth={3} />
                    {l}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      <Section id="payouts" tone="mist">
        <SectionHeading
          eyebrow="Payout fees"
          title="What it costs to move money out"
          lead="Collections are a percentage. Payouts are a flat fee banded by amount, so a large payout never costs a percentage of itself."
        />
        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {payoutFees.map((t) => (
            <div key={t.title} className="overflow-hidden rounded-2xl bg-white">
              <p className="border-b border-gray-100 px-6 py-4 text-sm font-bold text-gray-900">
                {t.title}
              </p>
              <dl className="divide-y divide-gray-100">
                {t.rows.map(([band, fee]) => (
                  <div key={band} className="flex items-center justify-between gap-4 px-6 py-3.5">
                    <dt className="text-sm text-fx-navy">{band}</dt>
                    <dd className="numeric shrink-0 text-sm font-bold text-gray-900">{fee}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </Section>

      <Section id="calculator">
        <SectionHeading
          eyebrow="Do the math"
          title="See exactly what a sale costs"
          lead="Enter an amount and pick a rail. The calculator shows the fee, the cap where one applies, and what actually lands in your account."
        />
        <div className="mt-12 grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
          <Calculator />
          <ul className="space-y-4 text-base lg:pt-4">
            <CheckItem>Volume discounts available</CheckItem>
            <CheckItem>No hidden fees or charges</CheckItem>
            <CheckItem>Zero integration fee</CheckItem>
            <CheckItem>Zero maintenance fee</CheckItem>
          </ul>
        </div>
      </Section>

      <Section id="kenya" tone="mist">
        <SectionHeading
          eyebrow="Side by side"
          title="What each rail costs on the same sale"
          lead="Mobile money is cheapest on almost every basket size. Cards earn their premium on reach, not price."
        />
        <div className="mt-14">
          <RailComparison />
        </div>
      </Section>

      <Section id="faq">
        <div className="grid gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <div className="lg:sticky lg:top-28">
            <SectionHeading
              eyebrow="Common questions"
              title="The things people ask before signing up"
              lead="Still stuck? The help desk answers in a few hours, and sales will take a call whenever you want one."
            />
            <div className="mt-8">
              <SecondaryLink to="/help">Check out the help desk</SecondaryLink>
            </div>
          </div>
          <dl className="divide-y divide-gray-100 border-t border-gray-100">
            {faqs.map(([q, a]) => (
              <div key={q} className="py-5">
                <dt className={cn(fxH3, "text-fx-navy")}>{q}</dt>
                <dd className="mt-1.5 text-sm leading-relaxed text-fx-navy">{a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Section>

      <Section tone="mist">
        <SectionHeading
          eyebrow="Always included"
          title="What do you get for this price?"
          lead="TrioPay is a complete payments stack at every scale. We do not gate reconciliation, webhooks or support behind a higher tier — there is only one tier."
        />
        <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {included.map((i) => (
            <div key={i} className="flex items-center gap-3 rounded-xl bg-white px-4 py-3.5">
              <span className="grid size-5 shrink-0 place-items-center rounded-full bg-brand/12 text-brand-ink">
                <Check className="size-3" strokeWidth={3.5} />
              </span>
              <span className="text-sm font-semibold text-gray-900">{i}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section tone="ink">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <SectionHeading
            dark
            eyebrow="Enterprise"
            title="Processing more than KES 5M a month?"
            lead="Volume pricing, a named account manager and priority support are available for scaled merchants."
          />
          <div>
            <ul className="space-y-4 text-base">
              <CheckItem dark>Custom per-rail rates based on your monthly volume</CheckItem>
              <CheckItem dark>Same-day or custom settlement schedules</CheckItem>
              <CheckItem dark>Named account manager and priority incident routing</CheckItem>
              <CheckItem dark>Dedicated integration engineer for migration</CheckItem>
            </ul>
            <div className="mt-9">
              <PrimaryLink to="/contact">Get a custom rate</PrimaryLink>
            </div>
          </div>
        </div>
      </Section>

      <CtaBand
        title="Start free in sandbox"
        lead="No card required. Go live whenever you are ready."
        secondary={{ to: "/integration", label: "See integration options" }}
      />
    </>
  );
}
