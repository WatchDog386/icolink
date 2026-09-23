import { createFileRoute } from "@tanstack/react-router";
import { Activity, Blocks, BookOpen, GitBranch, KeyRound, Repeat, Webhook } from "lucide-react";
import { PageHero } from "@/components/app/marketing/PageHero";
import { fxH3 } from "@/components/app/marketing/fx";
import { cn } from "@/lib/utils";
import {
  CheckItem,
  CtaBand,
  IconTile,
  Panel,
  PrimaryLink,
  SecondaryLink,
  Section,
  SectionHeading,
  TextLink,
  WindowFrame,
} from "@/components/app/marketing/ui";

export const Route = createFileRoute("/_marketing/developers")({
  head: () => ({
    meta: [
      { title: "Developers — TrioPay" },
      {
        name: "description",
        content:
          "Versioned REST API, sandbox keys, signed webhooks and idempotency-first design. Merchant-scoped data, no cross-tenant access, ever.",
      },
    ],
  }),
  component: DevelopersPage,
});

const pillars = [
  {
    icon: KeyRound,
    title: "Sandbox that behaves",
    body: "pk_test / sk_test keys that never move real money, plus an STK push simulator so you can test without a real phone.",
  },
  {
    icon: Repeat,
    title: "Idempotency by default",
    body: "Every mutating endpoint requires an Idempotency-Key. Retries return the original resource — never a duplicate charge.",
  },
  {
    icon: Webhook,
    title: "Signed, replayable webhooks",
    body: "HMAC-signed payloads, exponential-backoff retries, and one-click replay of any delivery from the dashboard.",
  },
];

const resources = [
  ["Payments", "POST /v1/payments"],
  ["Payouts", "POST /v1/payouts"],
  ["Refunds", "POST /v1/refunds"],
  ["Customers", "GET /v1/customers"],
  ["Payment links", "POST /v1/payment_links"],
  ["Subscriptions", "POST /v1/subscriptions"],
  ["Webhooks", "GET /v1/webhook_endpoints"],
  ["Settlements", "GET /v1/settlements"],
  ["FX rates", "GET /v1/fx_rates"],
];

const REQUEST = `curl https://api.triopay.io/api/v1/payments \\
  -H "Authorization: Bearer $TRIOPAY_SECRET" \\
  -H "Idempotency-Key: ORDER-12345" \\
  -d '{
    "amount": 500000,
    "currency": "KES",
    "reference": "ORDER-12345",
    "payment_method": "mpesa"
  }'`;

const RESPONSE = `{
  "status": true,
  "message": "Payment initialized",
  "data": {
    "payment_id": "pay_01JX9K2M",
    "reference": "ORDER-12345",
    "status": "pending",
    "checkout_url": "https://pay.triopay.io/ORDER-12345"
  },
  "request_id": "req_7f21c9a"
}`;

function DevelopersPage() {
  return (
    <>
      <PageHero
        dark
        eyebrow="Developers"
        title="Built for developers, trusted by"
        highlight="finance teams"
        description="Predictable REST, typed SDKs, and a sandbox that behaves like production — from weekend projects to products serving hundreds of thousands."
        media={
          <WindowFrame label="POST /api/v1/payments">
            <pre className="overflow-x-auto p-6 font-mono text-[13px] leading-relaxed text-gray-200">
              {REQUEST}
            </pre>
            <div className="flex items-center justify-between border-t border-white/[0.07] px-6 py-3.5">
              <span className="font-mono text-xs text-white/40">201 Created · 284ms</span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/15 px-2.5 py-1 text-xs font-bold text-brand-soft">
                <span className="size-1.5 rounded-full bg-brand-soft" /> Sandbox
              </span>
            </div>
          </WindowFrame>
        }
      >
        <div className="mt-10 flex flex-wrap gap-3">
          <PrimaryLink to="/register">Get sandbox keys</PrimaryLink>
          <SecondaryLink to="/docs" dark>
            Read the docs
          </SecondaryLink>
        </div>
      </PageHero>

      <Section tone="mist">
        <SectionHeading
          eyebrow="Design principles"
          title="An API that assumes things go wrong"
          lead="Networks drop, phones time out, customers double-tap. The API is built around those facts rather than the happy path."
        />
        <div className="mt-14 grid gap-5 sm:grid-cols-3">
          {pillars.map((p) => (
            <Panel key={p.title} hover>
              <IconTile icon={p.icon} solid />
              <h3 className={cn(fxH3, "mt-5 text-fx-navy")}>{p.title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-fx-navy">{p.body}</p>
            </Panel>
          ))}
        </div>
      </Section>

      <Section>
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <SectionHeading
              eyebrow="Response envelope"
              title="Every response looks the same"
              lead="Same envelope on success and failure, with a request_id you can quote to support."
            />
            <ul className="mt-9 space-y-4 text-base">
              <CheckItem>Consistent envelope with a request_id on every call</CheckItem>
              <CheckItem>Merchant-scoped data — no cross-tenant access, ever</CheckItem>
              <CheckItem>Cursor pagination on every list endpoint</CheckItem>
              <CheckItem>OpenAPI spec for generating a client in any language</CheckItem>
            </ul>
          </div>
          <WindowFrame label="200 OK">
            <pre className="overflow-x-auto p-6 font-mono text-[13px] leading-relaxed text-gray-200">
              {RESPONSE}
            </pre>
          </WindowFrame>
        </div>
      </Section>

      <Section tone="mist">
        <SectionHeading
          eyebrow="API surface"
          title="Core resources"
          lead="Nine resource families cover collection, disbursement, recurring billing and reconciliation."
        />
        <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {resources.map(([name, endpoint]) => (
            <div
              key={name}
              className="group flex items-center justify-between rounded-xl bg-white px-5 py-4 shadow-soft ring-1 ring-gray-900/[0.06] transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-float"
            >
              <span className="text-sm font-bold text-gray-900">{name}</span>
              <span className="font-mono text-xs text-gray-400 transition-colors group-hover:text-brand-ink">
                {endpoint}
              </span>
            </div>
          ))}
        </div>
      </Section>

      <Section tone="ink" decorated>
        <SectionHeading
          dark
          eyebrow="Keep going"
          title="Everything else you'll need"
          align="center"
        />
        <div className="mx-auto mt-12 grid max-w-6xl gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              to: "/docs",
              icon: BookOpen,
              label: "Documentation",
              body: "Guides, quickstarts and the full API reference.",
            },
            {
              to: "/integration",
              icon: Blocks,
              label: "Integration",
              body: "Checkout, popup, plugins and official SDKs.",
            },
            {
              to: "/status",
              icon: Activity,
              label: "API status",
              body: "Live uptime and incident history.",
            },
            {
              to: "/changelog",
              icon: GitBranch,
              label: "Changelog",
              body: "What shipped, and when.",
            },
          ].map((l) => (
            <Panel key={l.label} dark className="flex flex-col">
              <IconTile icon={l.icon} dark />
              <h3 className={cn(fxH3, "mt-5 text-white")}>{l.label}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-white/60">{l.body}</p>
              <div className="mt-5">
                <TextLink to={l.to} dark>
                  Open
                </TextLink>
              </div>
            </Panel>
          ))}
        </div>
      </Section>

      <CtaBand
        title="Ship your first payment today"
        lead="Sandbox keys are instant, and they never move real money."
        primary={{ to: "/register", label: "Get sandbox keys" }}
        secondary={{ to: "/how-it-works", label: "See the lifecycle" }}
      />
    </>
  );
}
