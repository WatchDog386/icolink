import { createFileRoute } from "@tanstack/react-router";
import { Compass, Scale, Wrench } from "lucide-react";
import { PageHero } from "@/components/app/marketing/PageHero";
import {
  CtaBand,
  IconTile,
  Panel,
  PrimaryLink,
  SecondaryLink,
  Section,
  SectionHeading,
  Stat,
} from "@/components/app/marketing/ui";

export const Route = createFileRoute("/_marketing/about")({
  head: () => ({
    meta: [
      { title: "About — TrioPay" },
      {
        name: "description",
        content: "TrioPay is building the payments infrastructure Kenyan businesses actually need.",
      },
    ],
  }),
  component: AboutPage,
});

const values = [
  {
    icon: Scale,
    title: "Correct beats clever",
    body: "In payments, a clever abstraction that loses a shilling is worse than boring code that never does. We optimise for provable correctness.",
  },
  {
    icon: Compass,
    title: "Built for here",
    body: "Kenya isn't a localisation checkbox. M-Pesa is the primary rail, not an afterthought bolted onto a card processor.",
  },
  {
    icon: Wrench,
    title: "Own the hard part",
    body: "Retries, reconciliation, settlement batching, dispute handling — we take those on so our merchants never have to build them twice.",
  },
];

const milestones = [
  {
    year: "2023",
    title: "Founded in Nairobi",
    body: "Started by engineers who'd shipped M-Pesa integrations at three different companies and were tired of rebuilding the same reconciliation logic every time.",
  },
  {
    year: "2024",
    title: "First 100 merchants",
    body: "Launched M-Pesa and card acceptance behind one API, with a sandbox that behaves like production from day one.",
  },
  {
    year: "2025",
    title: "Airtel Money and payouts",
    body: "Added Airtel Money, B2C payouts, and the double-entry ledger that now backs every balance on the platform.",
  },
  {
    year: "2026",
    title: "2,400+ businesses live",
    body: "Multi-currency wallets, subscriptions, payment links and storefronts shipped — now processing KES 48B a year.",
  },
];

function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About TrioPay"
        title="Payments infrastructure Kenyan businesses"
        highlight="actually need"
        description="We started TrioPay because getting paid in Kenya meant stitching together three providers, a spreadsheet, and a lot of hope. So we built the thing we wished existed."
      >
        <div className="mt-10 flex flex-wrap gap-3">
          <PrimaryLink to="/careers">View open roles</PrimaryLink>
          <SecondaryLink to="/contact">Get in touch</SecondaryLink>
        </div>
      </PageHero>

      <Section tone="ink" decorated>
        <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <SectionHeading
            dark
            eyebrow="Our mission"
            title="Make getting paid as easy as taking cash"
            lead="With a ledger businesses can audit, settlement they can predict, and support that answers the phone."
          />
          <div className="grid gap-10 sm:grid-cols-3">
            <Stat dark value="2023" label="founded in Nairobi" />
            <Stat dark value="2,400+" label="businesses served" />
            <Stat dark value="KES 48B" label="processed yearly" />
          </div>
        </div>
      </Section>

      <Section tone="mist">
        <SectionHeading
          eyebrow="How we work"
          title="Three things we believe"
          lead="Small team, deep on payments. These beliefs decide what we build and what we refuse to."
        />
        <div className="mt-14 grid gap-5 sm:grid-cols-3">
          {values.map((v) => (
            <Panel key={v.title} hover>
              <IconTile icon={v.icon} solid />
              <h3 className="display-tight mt-5 text-lg text-gray-900">{v.title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-gray-600">{v.body}</p>
            </Panel>
          ))}
        </div>
      </Section>

      <Section>
        <SectionHeading eyebrow="Timeline" title="How we got here" />
        <ol className="mt-14 space-y-10">
          {milestones.map((m, i) => (
            <li key={m.year} className="relative grid gap-5 sm:grid-cols-[130px_1fr] sm:gap-10">
              {i < milestones.length - 1 ? (
                <span
                  className="absolute left-[7px] top-8 hidden h-[calc(100%+2.5rem)] w-px bg-brand/20 sm:block"
                  aria-hidden
                />
              ) : null}
              <div className="flex items-center gap-4">
                <span className="hidden size-[15px] shrink-0 rounded-full border-[3px] border-brand bg-white sm:block" />
                <p className="numeric display text-2xl text-gray-900">{m.year}</p>
              </div>
              <div className="sm:pt-0.5">
                <h3 className="display-tight text-lg text-gray-900">{m.title}</h3>
                <p className="mt-2 max-w-2xl text-base leading-relaxed text-gray-600">{m.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <CtaBand
        title="Want to build this with us?"
        lead="We're hiring across engineering, compliance and support."
        primary={{ to: "/careers", label: "View open roles" }}
        secondary={{ to: "/customers", label: "Read customer stories" }}
        note="careers@triopay.io"
      />
    </>
  );
}
