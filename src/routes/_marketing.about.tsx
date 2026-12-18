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
      { title: "About ICOLINK Technologies Limited" },
      {
        name: "description",
        content:
          "ICOLINK Technologies Limited provides internet solutions for homes, businesses and communities.",
      },
    ],
  }),
  component: AboutPage,
});

const values = [
  {
    icon: Scale,
    title: "Reliable connectivity",
    body: "ICOLINK provides internet solutions for homes, businesses and communities, with reliable connectivity at the centre.",
  },
  {
    icon: Compass,
    title: "Affordable options",
    body: "Internet packages are listed by service area so customers can explore the plans available to them.",
  },
  {
    icon: Wrench,
    title: "Support when you need it",
    body: "Contact our team about internet packages, service availability, installation or CCTV services.",
  },
];

const milestones = [
  {
    year: "01",
    title: "Home internet",
    body: "Internet packages for households, entertainment, learning and everyday online activities.",
  },
  {
    year: "02",
    title: "Business internet",
    body: "Connectivity solutions for businesses that depend on reliable internet access.",
  },
  {
    year: "03",
    title: "Internet installation",
    body: "Contact ICOLINK to ask about installation and service availability in your area.",
  },
  {
    year: "04",
    title: "CCTV installation",
    body: "CCTV installation solutions for homes and businesses.",
  },
];

function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About ICOLINK"
        title="Internet for homes, businesses and"
        highlight="communities"
        description="ICOLINK Technologies Limited provides fast, reliable and affordable internet solutions, with customer support for everyday connectivity."
      >
        <div className="mt-10 flex flex-wrap gap-3">
          <PrimaryLink to="/pricing">View internet packages</PrimaryLink>
          <SecondaryLink to="/contact">Contact ICOLINK</SecondaryLink>
        </div>
      </PageHero>

      <Section tone="ink" decorated>
        <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <SectionHeading
            dark
            eyebrow="Our focus"
            title="Connecting homes, businesses and communities"
            lead="Reliable internet, affordable packages and customer support for everyday connectivity."
          />
          <div className="grid gap-10 sm:grid-cols-3">
            <Stat dark value="5" label="internet and support services" />
            <Stat dark value="4" label="listed service areas" />
            <Stat dark value="8–35" label="Mbps package options" />
          </div>
        </div>
      </Section>

      <Section tone="mist">
        <SectionHeading
          eyebrow="Our services"
          title="Connectivity for everyday needs"
          lead="Explore home internet, business internet, installation, customer support and CCTV installation."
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
        <SectionHeading eyebrow="Services" title="Ways ICOLINK can help" />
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
        title="Looking for internet in your area?"
        lead="Ask about service availability, monthly packages and installation."
        primary={{ to: "/pricing", label: "View internet packages" }}
        secondary={{ to: "/contact", label: "Contact our team" }}
        note="0703 126 213"
      />
    </>
  );
}
