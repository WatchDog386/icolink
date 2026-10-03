import { createFileRoute } from "@tanstack/react-router";
import { Bell, Check, CreditCard, Landmark, ShieldCheck, Terminal } from "lucide-react";
import { useState } from "react";
import { PageHero } from "@/components/app/marketing/PageHero";
import {
  CtaBand,
  PrimaryLink,
  SecondaryLink,
  Section,
  SectionHeading,
  Stat,
  TextLink,
} from "@/components/app/marketing/ui";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_marketing/how-it-works")({
  head: () => ({
    meta: [
      { title: "How it works — TrioPay" },
      {
        name: "description",
        content:
          "Step through the payment lifecycle: Initialize, Checkout, Authorize, Notify, Settle. Every transition is validated and written to an immutable audit trail.",
      },
    ],
  }),
  component: HowItWorksPage,
});

const steps = [
  {
    n: "01",
    icon: Terminal,
    title: "Initialize",
    state: "PENDING",
    actor: "Your server",
    body: "You POST to /api/v1/payments with an amount in minor units, a currency, and an Idempotency-Key. TrioPay returns a checkout URL and a payment in PENDING state.",
    detail:
      "Retried requests with the same key return the original payment, never a second charge.",
    code: `POST /api/v1/payments
Idempotency-Key: ORDER-12345

{ "amount": 500000,
  "currency": "KES",
  "payment_method": "mpesa" }

→ 201 Created
→ { "status": "pending",
    "checkout_url": "..." }`,
  },
  {
    n: "02",
    icon: CreditCard,
    title: "Checkout",
    state: "PENDING",
    actor: "Your customer",
    body: "The customer lands on hosted checkout and picks M-Pesa, Airtel Money or card. Each rail gets a conversion-tuned flow: STK push, Airtel prompt, or a card form.",
    detail: "Prefer your own UI? Drive the same endpoints headlessly and skip hosted checkout.",
    code: `M-Pesa STK    92% success
Airtel Money  78% success
Card + 3DS    71% success

STK dispatched in 2.4s
Prompt shown on handset`,
  },
  {
    n: "03",
    icon: ShieldCheck,
    title: "Authorize",
    state: "PROCESSING",
    actor: "TrioPay",
    body: "We talk to the provider, Safaricom Daraja, Airtel Money or a card acquirer, and write every attempt, success or failure, to the audit trail as a balanced double entry.",
    detail: "Smart routing and automatic retries are what push STK success rates above 92%.",
    code: `Dr Clearing            5,000.00
Cr M-Pesa suspense     5,000.00
Dr Fees receivable        75.00
Cr Revenue – fees         75.00

balanced ✓   immutable ✓`,
  },
  {
    n: "04",
    icon: Bell,
    title: "Notify",
    state: "SUCCESS",
    actor: "Your endpoint",
    body: "A signed, timestamped webhook hits your endpoint the moment the payment resolves. You verify the signature and fulfil the order.",
    detail: "Every delivery and retry is logged, and replayable from the dashboard with one click.",
    code: `POST https://you.co.ke/hooks
X-TrioPay-Signature: sha256=…
X-TrioPay-Event: payment.success

→ your endpoint returns 200
→ delivery logged, attempt 1/5`,
  },
  {
    n: "05",
    icon: Landmark,
    title: "Settle",
    state: "SETTLED",
    actor: "TrioPay",
    body: "Successful payments are netted of fees, batched, and paid into your bank account or M-Pesa till on a T+1 schedule.",
    detail:
      "Every settlement itemises down to the transaction, so reconciliation is never guesswork.",
    code: `Settlement STL-20260921

Gross            1,482,000.00
Fees               −22,230.00
Net payout       1,459,770.00

→ paid to KCB ••4471`,
  },
] as const;

const stateTone: Record<string, string> = {
  PENDING: "bg-amber-50 text-amber-700",
  PROCESSING: "bg-sky-50 text-sky-700",
  SUCCESS: "bg-brand/10 text-brand-ink",
  SETTLED: "bg-brand/10 text-brand-ink",
};

function Stepper() {
  const [active, setActive] = useState(0);
  const step = steps[active]!;

  return (
    <div>
      {/* Rail of steps: the connecting line is a single background element the
          buttons sit on, so nothing can drift out of alignment. */}
      <div className="relative">
        <div className="absolute left-0 right-0 top-[22px] hidden h-px bg-gray-200 lg:block" />
        <div
          className="absolute left-0 top-[22px] hidden h-px bg-brand transition-all duration-500 lg:block"
          style={{ width: `${(active / (steps.length - 1)) * 100}%` }}
        />
        <ol className="relative grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {steps.map((s, i) => {
            const done = i <= active;
            return (
              <li key={s.n}>
                <button
                  onClick={() => setActive(i)}
                  aria-current={i === active ? "step" : undefined}
                  className="group flex w-full flex-col items-start text-left lg:items-center lg:text-center"
                >
                  <span
                    className={cn(
                      "grid size-11 place-items-center rounded-full border-2 transition-all duration-300",
                      done
                        ? "border-brand bg-brand text-white"
                        : "border-gray-200 bg-white text-gray-300 group-hover:border-gray-300",
                      i === active && "ring-4 ring-brand/15",
                    )}
                  >
                    {i < active ? (
                      <Check className="size-5" strokeWidth={3} />
                    ) : (
                      <s.icon className="size-5" />
                    )}
                  </span>
                  <span
                    className={cn(
                      "numeric mt-3 fs-11 font-bold uppercase tracking-[0.14em]",
                      i === active ? "text-brand-ink" : "text-gray-400",
                    )}
                  >
                    Step {s.n}
                  </span>
                  <span
                    className={cn(
                      "display-tight mt-0.5 text-base",
                      i === active ? "text-gray-900" : "text-gray-500",
                    )}
                  >
                    {s.title}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="mt-12 grid gap-8 overflow-hidden rounded-2xl bg-white shadow-soft ring-1 ring-gray-900/[0.06] lg:grid-cols-[1.05fr_1fr]">
        <div className="p-8 lg:p-10">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "numeric rounded-full px-2.5 py-1 fs-11 font-bold tracking-wide",
                stateTone[step.state],
              )}
            >
              {step.state}
            </span>
            <span className="fs-11 font-bold uppercase tracking-[0.14em] text-gray-400">
              {step.actor}
            </span>
          </div>
          <h3 className="display mt-4 text-2xl text-gray-900 sm:text-3xl">{step.title}</h3>
          <p className="mt-4 text-base leading-relaxed text-gray-600">{step.body}</p>
          <p className="mt-5 flex gap-2.5 text-sm leading-relaxed text-gray-500">
            <Check className="mt-0.5 size-4 shrink-0 text-brand-ink" strokeWidth={3} />
            {step.detail}
          </p>

          <div className="mt-8 flex gap-2">
            <button
              onClick={() => setActive((i) => Math.max(0, i - 1))}
              disabled={active === 0}
              className="rounded-full px-4 py-2 text-sm font-bold text-gray-600 ring-1 ring-gray-900/12 transition-colors hover:bg-gray-900/[0.04] disabled:opacity-40"
            >
              Previous
            </button>
            <button
              onClick={() => setActive((i) => Math.min(steps.length - 1, i + 1))}
              disabled={active === steps.length - 1}
              className="rounded-full bg-brand px-5 py-2 text-sm font-bold text-white transition-colors hover:bg-brand-hover disabled:opacity-40"
            >
              Next step
            </button>
          </div>
        </div>

        <div className="bg-ink-code p-8 lg:p-10">
          <p className="font-mono fs-11 uppercase tracking-[0.14em] text-white/35">
            What happens on the wire
          </p>
          <pre className="mt-5 overflow-x-auto font-mono text-[length:calc(12.5px*var(--type-scale,1))] leading-relaxed text-gray-300">
            {step.code}
          </pre>
        </div>
      </div>
    </div>
  );
}

function HowItWorksPage() {
  return (
    <>
      <PageHero
        eyebrow="How it works"
        title="Five states, and nothing"
        highlight="off the record"
        description="A payment can only move between states the machine allows, and every transition writes an immutable audit entry. Step through the whole lifecycle below."
      >
        <div className="mt-10 flex flex-wrap gap-3">
          <PrimaryLink to="/pay/$reference" params={{ reference: "ORDER-12345" }}>
            Try the live checkout
          </PrimaryLink>
          <SecondaryLink to="/developers">Read the docs</SecondaryLink>
        </div>
      </PageHero>

      <Section tone="mist">
        <Stepper />
      </Section>

      <Section tone="ink">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <SectionHeading
            dark
            eyebrow="Performance"
            title="Fast where it counts"
            lead="Latency matters most between the API call and the customer's phone buzzing. That is the number we optimise."
          />
          <div className="grid gap-10 sm:grid-cols-3">
            <Stat dark value="< 3s" label="Median STK dispatch" />
            <Stat dark value="T+1" label="Default settlement" />
            <Stat dark value="99.95%" label="Uptime target" />
          </div>
        </div>
      </Section>

      <Section>
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="display text-3xl text-gray-900 sm:text-4xl">
            A single POST and a webhook handler
          </h2>
          <p className="mt-5 text-base leading-relaxed text-gray-600">
            That is the whole integration. Retries, routing, the ledger and settlement batching all
            happen on our side of the wire.
          </p>
          <div className="mt-7 flex justify-center">
            <TextLink to="/integration">See integration options</TextLink>
          </div>
        </div>
      </Section>

      <CtaBand
        title="Try the live checkout"
        lead="See the full flow, Initialize through Settle, with a sandbox order."
        primary={{ to: "/register", label: "Create a free account" }}
        secondary={{ to: "/pricing", label: "See pricing" }}
      />
    </>
  );
}
