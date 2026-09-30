import { createFileRoute, Link } from "@tanstack/react-router";
import { CreditCard, Landmark, Rocket, Search, Webhook } from "lucide-react";
import { useMemo, useState } from "react";
import { CtaBand, Panel, Section, TextLink } from "@/components/app/marketing/ui";
import { fxH3, heroTitle } from "@/components/app/marketing/fx";
import { cn } from "@/lib/utils";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export const Route = createFileRoute("/_marketing/help")({
  head: () => ({
    meta: [
      { title: "Quick help — TrioPay" },
      {
        name: "description",
        content:
          "Get quick answers about payments, payouts, webhooks and billing on TrioPay, or ask our support team.",
      },
      { property: "og:title", content: "Quick help — TrioPay" },
      {
        property: "og:description",
        content: "Answers to the questions merchants and customers ask us most.",
      },
    ],
  }),
  component: HelpPage,
});

const categories = [
  {
    id: "getting-started",
    icon: Rocket,
    title: "Getting started",
    blurb: "Opening an account, verification and going live.",
    items: [
      {
        q: "How do I create an account?",
        a: "Click Create free account, verify your email, and you land straight in a sandbox workspace — no approval wait, no card required.",
      },
      {
        q: "How long until I can accept real payments?",
        a: "Sandbox is instant. Going live requires a short KYC review (business registration, director ID) that usually completes within one business day.",
      },
      {
        q: "Can I test without a real phone number?",
        a: "Yes. The sandbox includes an STK push simulator that lets you accept, decline or time out a prompt without a real handset.",
      },
    ],
  },
  {
    id: "payments",
    icon: CreditCard,
    title: "Payments",
    blurb: "Checkout, failed prompts and refunds.",
    items: [
      {
        q: "Why did a customer's M-Pesa payment fail?",
        a: "Most failures are declined PINs, insufficient balance, or the customer closing the STK prompt. Check the payment's timeline in the dashboard for the exact provider response code.",
      },
      {
        q: "Can I refund part of a payment?",
        a: "Yes. Partial refunds are supported on cards and M-Pesa, and the remaining balance stays available to refund later.",
      },
    ],
  },
  {
    id: "debited",
    icon: Landmark,
    title: "Payouts & billing",
    blurb: "Fees, debits and settlement timing.",
    items: [
      {
        q: "Why was I debited?",
        a: "A debit on your TrioPay balance is almost always one of three things: a processing fee on a settled payment, a payout you initiated, or a refund issued to a customer. Every debit links back to the originating transaction under Reports → Ledger. If you are a customer rather than a merchant, use the “Why was I debited?” lookup to find the business that charged you.",
      },
      {
        q: "When do payouts to my bank land?",
        a: "Payouts initiated before 2pm EAT typically land the same business day. After 2pm they land the next business day.",
      },
    ],
  },
  {
    id: "api",
    icon: Webhook,
    title: "Webhooks & API",
    blurb: "Delivery, signatures and retries.",
    items: [
      {
        q: "My webhook endpoint isn't receiving events. Why?",
        a: "Check that your endpoint returns a 2xx status within 15 seconds, and that its status under Settings → Webhooks is Active rather than Disabled after repeated failures.",
      },
      {
        q: "How do I verify a webhook signature?",
        a: "Compute an HMAC-SHA256 of the raw request body using your endpoint's signing secret, then compare it to the X-TrioPay-Signature header with a constant-time comparison.",
      },
    ],
  },
];

const allQuestions = categories.flatMap((c) =>
  c.items.map((i) => ({ ...i, category: c.title, id: c.id })),
);

function HelpPage() {
  const [query, setQuery] = useState("");

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return allQuestions.filter((i) => `${i.q} ${i.a}`.toLowerCase().includes(q));
  }, [query]);

  return (
    <>
      {/* Pale-blue search hero, as on Paystack's help centre. */}
      <section className="bg-[#eaf6fc]">
        <div className="page-container py-16 text-center lg:py-20">
          <h1 className={cn(heroTitle, "mx-auto text-fx-navy")}>
            Get quick answers to your questions about TrioPay
          </h1>
          <div className="mx-auto mt-8 flex max-w-[560px] items-center gap-3 rounded-full bg-white px-5 py-4 shadow-soft">
            <Search className="size-4 shrink-0 text-gray-400" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search — e.g. why did an M-Pesa payment fail?"
              aria-label="Search help articles"
              className="w-full bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400"
            />
          </div>

          {query.trim() ? (
            <div className="mx-auto mt-6 max-w-[560px] rounded-2xl bg-white p-5 text-left shadow-soft">
              {matches.length === 0 ? (
                <p className="text-sm text-fx-navy">
                  Nothing matches “{query.trim()}”.{" "}
                  <Link to="/contact" className="font-bold text-brand-ink hover:underline">
                    Ask our support team
                  </Link>
                  .
                </p>
              ) : (
                <ul className="space-y-3">
                  {matches.slice(0, 5).map((m) => (
                    <li key={m.q}>
                      <a
                        href={`#${m.id}`}
                        className="block rounded-xl px-3 py-2 transition-colors hover:bg-mist"
                      >
                        <span className="block text-sm font-bold text-gray-900">{m.q}</span>
                        <span className="mt-0.5 block text-xs text-fx-navy/70">{m.category}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : null}
        </div>
      </section>

      {/* Category cards, then the answers themselves. */}
      <Section tone="white">
        <div className="grid gap-5 md:grid-cols-2">
          {categories.map((c) => (
            <a key={c.id} href={`#${c.id}`} className="block">
              <Panel hover className="h-full text-center">
                <span className="mx-auto grid size-12 place-items-center rounded-xl bg-mist text-ink">
                  <c.icon className="size-5" aria-hidden />
                </span>
                <h2 className={cn(fxH3, "mt-5 text-fx-navy")}>{c.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-fx-navy">{c.blurb}</p>
                <p className="mt-5 text-xs font-bold uppercase tracking-wider text-gray-400">
                  {c.items.length} answer{c.items.length === 1 ? "" : "s"}
                </p>
              </Panel>
            </a>
          ))}
        </div>
      </Section>

      <Section tone="mist">
        <div className="space-y-6">
          {categories.map((c) => (
            <Panel key={c.id} id={c.id} className="p-0">
              <div className="flex items-center gap-4 border-b border-gray-900/[0.06] p-7">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-mist text-ink">
                  <c.icon className="size-5" aria-hidden />
                </span>
                <div>
                  <h2 className={cn(fxH3, "text-fx-navy")}>{c.title}</h2>
                  <p className="text-sm text-fx-navy/70">{c.blurb}</p>
                </div>
              </div>
              <Accordion type="single" collapsible className="px-7 pb-2">
                {c.items.map((item, i) => (
                  <AccordionItem
                    key={item.q}
                    value={`${c.id}-${i}`}
                    className="border-gray-900/[0.06]"
                  >
                    <AccordionTrigger className="py-5 text-left text-[15px] font-bold text-gray-900 hover:no-underline">
                      {item.q}
                    </AccordionTrigger>
                    <AccordionContent className="pb-5 text-[15px] leading-relaxed text-fx-navy">
                      {item.a}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </Panel>
          ))}
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          <Panel className="flex flex-col">
            <h3 className={cn(fxH3, "text-fx-navy")}>Charged by TrioPay?</h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-fx-navy">
              If your statement or M-Pesa message reads TrioPay, find the business behind the
              charge.
            </p>
            <TextLink to="/lookup" className="mt-5">
              Why was I debited?
            </TextLink>
          </Panel>
          <Panel className="flex flex-col">
            <h3 className={cn(fxH3, "text-fx-navy")}>Still need answers?</h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-fx-navy">
              Our support team replies within one business day, Monday to Friday, 8:00–18:00 EAT.
            </p>
            <TextLink to="/contact" className="mt-5">
              Contact us
            </TextLink>
          </Panel>
        </div>
      </Section>

      <CtaBand
        title="Ready to get paid?"
        lead="Create a free account and start testing in the sandbox today."
        secondary={{ to: "/docs", label: "Read the docs" }}
      />
    </>
  );
}
