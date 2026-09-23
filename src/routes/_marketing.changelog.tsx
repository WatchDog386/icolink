import { createFileRoute } from "@tanstack/react-router";
import { PageHero } from "@/components/app/marketing/PageHero";
import { CtaBand, Panel, Section } from "@/components/app/marketing/ui";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_marketing/changelog")({
  head: () => ({
    meta: [
      { title: "Changelog — TrioPay" },
      { name: "description", content: "What shipped on TrioPay, and when." },
    ],
  }),
  component: ChangelogPage,
});

const entries = [
  {
    date: "September 2026",
    tag: "New",
    title: "Payment links and storefronts",
    body: "Sell without writing code: generate a shareable payment link, or spin up a lightweight storefront for a single product or a full catalogue.",
    bullets: [
      "Shareable links with expiry and usage caps",
      "Hosted storefronts with your branding",
      "Inventory tracking on catalogue items",
    ],
  },
  {
    date: "July 2026",
    tag: "Improved",
    title: "Webhook replay from the dashboard",
    body: "Every webhook delivery attempt is now logged with its response code, and any delivery can be replayed with one click.",
    bullets: [
      "Full delivery log per endpoint",
      "One-click replay of any event",
      "Automatic disable after repeated failures",
    ],
  },
  {
    date: "May 2026",
    tag: "New",
    title: "Multi-currency wallets and FX",
    body: "Hold balances in KES, USD, EUR, GBP and more, with mid-market FX rates for conversions between them.",
    bullets: [
      "Seven settlement currencies",
      "Mid-market rates with transparent margin",
      "Hold and convert on your schedule",
    ],
  },
  {
    date: "March 2026",
    tag: "New",
    title: "Subscriptions and billing plans",
    body: "Recurring billing on M-Pesa, Airtel Money and cards, with dunning and automatic retries on failed renewals.",
    bullets: [
      "Fixed and usage-based plans",
      "Smart dunning on failed renewals",
      "Customer-facing billing portal",
    ],
  },
  {
    date: "January 2026",
    tag: "Improved",
    title: "Idempotency-Key enforced everywhere",
    body: "Requests without an Idempotency-Key are now rejected on all write endpoints, closing the last gap for accidental double charges.",
    bullets: [
      "Required on every mutating endpoint",
      "24-hour key retention window",
      "Clear 400 response when omitted",
    ],
  },
  {
    date: "November 2025",
    tag: "New",
    title: "Disputes and chargeback tooling",
    body: "Respond to card disputes, upload evidence, and track outcomes directly from the dashboard.",
    bullets: [
      "Evidence upload with deadline tracking",
      "Automatic dispute webhooks",
      "Win-rate reporting",
    ],
  },
];

const tagStyle: Record<string, string> = {
  New: "bg-brand/10 text-brand-ink",
  Improved: "bg-sky-50 text-sky-700",
  Fixed: "bg-amber-50 text-amber-700",
};

function ChangelogPage() {
  return (
    <>
      <PageHero
        eyebrow="Changelog"
        title="What shipped, and"
        highlight="when"
        description="A running log of new features and improvements across the TrioPay platform. Breaking changes are announced 90 days ahead by email."
      />

      <Section tone="mist">
        <ol className="space-y-6">
          {entries.map((e, i) => (
            <li key={e.title} className="relative grid gap-5 lg:grid-cols-[170px_1fr] lg:gap-10">
              {i < entries.length - 1 ? (
                <span
                  className="absolute left-[7px] top-6 hidden h-[calc(100%+1.5rem)] w-px bg-brand/20 lg:block"
                  aria-hidden
                />
              ) : null}
              <div className="flex items-center gap-4 lg:pt-6">
                <span className="hidden size-[15px] shrink-0 rounded-full border-[3px] border-brand bg-white lg:block" />
                <p className="text-sm font-bold text-gray-400">{e.date}</p>
              </div>
              <Panel hover>
                <span
                  className={cn(
                    "inline-flex rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em]",
                    tagStyle[e.tag],
                  )}
                >
                  {e.tag}
                </span>
                <h2 className="display-tight mt-4 text-xl text-gray-900">{e.title}</h2>
                <p className="mt-2.5 text-base leading-relaxed text-gray-600">{e.body}</p>
                <ul className="mt-5 grid gap-2 border-t border-gray-100 pt-5 sm:grid-cols-3">
                  {e.bullets.map((b) => (
                    <li key={b} className="text-sm text-gray-500">
                      {b}
                    </li>
                  ))}
                </ul>
              </Panel>
            </li>
          ))}
        </ol>
      </Section>

      <CtaBand
        title="Build on the latest"
        lead="Sandbox always runs the current release, so you can try new features before they hit your integration."
        primary={{ to: "/register", label: "Create a free account" }}
        secondary={{ to: "/docs", label: "Read the docs" }}
      />
    </>
  );
}
