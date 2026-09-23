import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { CtaBand, Section } from "@/components/app/marketing/ui";
import { fxH2, fxH3 } from "@/components/app/marketing/fx";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_marketing/guides")({
  head: () => ({
    meta: [
      { title: "TrioPay Guides" },
      {
        name: "description",
        content:
          "Big ideas in payments, explained in plain English — how money actually moves in Kenya, what chargebacks cost you, and how to sell over WhatsApp.",
      },
    ],
  }),
  component: GuidesPage,
});

type Guide = {
  title: string;
  body: string;
  meta: string;
  cta: string;
  comingSoon?: boolean;
};

const guides: Guide[] = [
  {
    title: "How online payments actually work in Kenya",
    body: "Have you ever wondered how a payment really works? When a customer approves an STK prompt on their phone, how exactly does the money get from their M-Pesa wallet into your bank account? In this guide you will follow one KES 2,500 sale through every hop — the aggregator, the switch, the ledger, the settlement batch — in plain English. If you have ever thought “I wonder how this stuff works”, this one is for you.",
    meta: "Guide · 24 min read",
    cta: "Get the guide",
  },
  {
    title: "A merchant's guide to chargebacks and disputes",
    body: "Accepting payments online brings obvious benefits, but it also exposes your business to chargebacks — refund claims customers raise with their bank when they dispute a transaction. This guide breaks disputes down into simple terms, shows the evidence that actually wins them, and explains how TrioPay helps you manage claims and cut the losses you take to the process.",
    meta: "Guide · 18 min read",
    cta: "Get the guide",
  },
  {
    title: "The WhatsApp selling guide for Kenyan businesses",
    body: "WhatsApp is free, familiar and already on every phone in the country. You probably use it every day — but are you using it as a business tool? This in-depth guide shows you how to turn WhatsApp from a chat app into a real sales channel: catalogues, broadcast lists, payment links that close the sale in the thread, and the etiquette that keeps you out of the blocked list.",
    meta: "Guide · 32 min read",
    cta: "Get the guide",
  },
  {
    title: "Reconciling mobile money, cards and bank transfer in one ledger",
    body: "Three rails, three settlement rhythms, one set of books that has to agree with the bank at month end. This guide covers the reconciliation model we recommend, how to treat fees and reversals, and the exports your accountant will ask for.",
    meta: "Guide · 21 min read",
    cta: "Get the guide",
  },
  {
    title: "Going live: the pre-launch checklist",
    body: "Everything to verify before you swap your test keys for live ones — webhook signature verification, idempotency on every write, refund and dispute handling, settlement account details, and the monitoring you want in place on day one.",
    meta: "Checklist · 8 steps",
    cta: "Notify me",
    comingSoon: true,
  },
];

function GuidesPage() {
  return (
    <>
      <section className="bg-white">
        <div className="page-container pb-6 pt-16 lg:pt-20">
          <h1 className={cn(fxH2, "max-w-3xl text-fx-navy")}>TrioPay Guides</h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-fx-navy">
            Big ideas in payments, explained in plain English.
          </p>
        </div>
      </section>

      <Section innerClassName="pt-6 lg:pt-8">
        <div className="divide-y divide-gray-100 border-t border-gray-100">
          {guides.map((g) => (
            <article key={g.title} className="grid gap-8 py-12 lg:grid-cols-[1fr_auto]">
              <div className="max-w-2xl">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand-ink">
                  {g.meta}
                  {g.comingSoon ? (
                    <span className="ml-2 rounded-full bg-gray-900/[0.06] px-2 py-0.5 text-[10px] text-gray-500">
                      Coming soon
                    </span>
                  ) : null}
                </p>
                <h2 className={cn(fxH3, "mt-3 text-fx-navy")}>{g.title}</h2>
                <p className="mt-4 text-base leading-relaxed text-fx-navy">{g.body}</p>
              </div>
              <div className="lg:pt-14">
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 rounded-full bg-brand px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-hover"
                >
                  {g.cta} <ArrowRight className="size-4" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </Section>

      <CtaBand
        title="Start accepting payments in 30 minutes"
        lead="Sandbox access is instant and free. No card required."
        secondary={{ to: "/docs", label: "Read the docs" }}
      />
    </>
  );
}
