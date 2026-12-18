import { createFileRoute } from "@tanstack/react-router";
import { Check, Headphones, MapPin, Wifi, Wrench } from "lucide-react";
import { PackagesSection } from "@/components/app/marketing/PackagesSection";
import { fxH3, heroLead, heroTitle } from "@/components/app/marketing/fx";
import {
  CtaBand,
  PrimaryLink,
  SecondaryLink,
  Section,
  SectionHeading,
} from "@/components/app/marketing/ui";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_marketing/pricing")({
  head: () => ({
    meta: [
      { title: "Internet packages and pricing — ICOLINK" },
      {
        name: "description",
        content:
          "Internet packages for Nyahururu, Maralal, Ol Kalou and Ma4. Monthly plans from KSh 1,500, with installation, customer support and CCTV installation.",
      },
    ],
  }),
  component: PricingPage,
});

const services = [
  {
    icon: Wifi,
    title: "Home internet",
    body: "Monthly packages for streaming, learning, working and everyday browsing at home.",
  },
  {
    icon: Wrench,
    title: "Business internet",
    body: "Reliable connectivity for businesses that depend on being online throughout the day.",
  },
  {
    icon: Headphones,
    title: "CCTV installation",
    body: "Camera installation for homes and businesses, arranged through our local team.",
  },
];

const areas = [
  { name: "Nyahururu", detail: "8 to 30 Mbps packages", from: "KSh 1,500" },
  { name: "Ol Kalou", detail: "8 to 30 Mbps packages", from: "KSh 1,500" },
  { name: "Ma4", detail: "8 to 30 Mbps packages", from: "KSh 1,500" },
  { name: "Maralal", detail: "12 to 35 Mbps packages", from: "KSh 2,000" },
];

const included = [
  "Monthly internet package",
  "Installation arranged by our team",
  "Support by phone, email and WhatsApp",
  "Home and business options",
  "CCTV installation available",
  "Service across four areas",
];

const faqs: [string, string][] = [
  [
    "How do I sign up for internet?",
    "Choose a package and contact us on 0703 126 213 or through the contact form. We confirm availability for your location and arrange installation.",
  ],
  [
    "How much do packages cost?",
    "In Nyahururu, Ol Kalou and Ma4, monthly packages run from KSh 1,500 to KSh 3,500. In Maralal they run from KSh 2,000 to KSh 4,000.",
  ],
  [
    "Which areas do you serve?",
    "We provide internet and CCTV services in Nyahururu, Maralal, Ol Kalou and Ma4.",
  ],
  [
    "What speeds are available?",
    "Speeds range from 8 Mbps to 30 Mbps in Nyahururu, Ol Kalou and Ma4, and from 12 Mbps to 35 Mbps in Maralal.",
  ],
  [
    "Do you install CCTV?",
    "Yes. We install CCTV for homes and businesses. Contact us to discuss what you need for your property.",
  ],
  [
    "Is installation included?",
    "Contact us with your location and we will confirm the installation details and availability for your area.",
  ],
  [
    "Do you offer business internet?",
    "Yes. We provide internet for businesses as well as homes. Tell us what your business needs and we will help you choose a package.",
  ],
  [
    "How do I get support?",
    "Reach our team by phone on 0703 126 213, by email at icolinktechnologies@gmail.com, or on WhatsApp at ICOLINK.",
  ],
];

function PricingPage() {
  return (
    <>
      <section className="bg-white">
        <div className="page-container pb-4 pt-16 lg:pt-20">
          <h1 className={cn(heroTitle, "text-fx-navy")}>Simple, fair internet pricing</h1>
          <p className={cn(heroLead, "text-fx-navy/70")}>
            Fast, reliable and affordable internet for homes, businesses and communities. Choose a
            monthly package for your area and contact us to confirm availability and installation.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <PrimaryLink to="/contact">Request installation</PrimaryLink>
            <SecondaryLink to="/customers">See who we serve</SecondaryLink>
          </div>
        </div>
      </section>

      <PackagesSection />

      <Section>
        <SectionHeading
          eyebrow="Every package"
          title="What comes with your connection"
          lead="Internet for the way you live and work, with installation and local support from the ICOLINK team."
        />
        <div className="mt-12 grid gap-5 sm:grid-cols-3">
          {services.map((s) => (
            <div key={s.title} className="rounded-2xl bg-mist p-8">
              <span className="grid size-12 place-items-center rounded-xl bg-brand text-white">
                <s.icon className="size-5" />
              </span>
              <h3 className="display-tight mt-5 text-lg text-gray-900">{s.title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-gray-600">{s.body}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section id="coverage" tone="mist">
        <SectionHeading
          eyebrow="Coverage"
          title="Where we provide internet"
          lead="Packages differ by service area, so the speed and price available to you depend on where you are."
        />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {areas.map((a) => (
            <div key={a.name} className="rounded-2xl bg-white p-7 ring-1 ring-gray-900/[0.06]">
              <span className="grid size-10 place-items-center rounded-xl bg-brand/10 text-brand-ink">
                <MapPin className="size-5" />
              </span>
              <h3 className="display-tight mt-5 text-lg text-gray-900">{a.name}</h3>
              <p className="mt-1.5 text-sm text-gray-500">{a.detail}</p>
              <p className="numeric mt-4 text-sm font-bold text-gray-900">From {a.from}/month</p>
            </div>
          ))}
        </div>
        <p className="mt-6 text-sm text-gray-500">
          Not sure what is available where you are? Call 0703 126 213 and we will confirm coverage
          for your location.
        </p>
      </Section>

      <Section id="installation">
        <SectionHeading
          eyebrow="Installation and support"
          title="Getting connected is simple"
          lead="Tell us where you are and what you need. We confirm availability, help you choose a package and arrange installation."
          action={<PrimaryLink to="/contact">Request installation</PrimaryLink>}
        />
        <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {included.map((i) => (
            <div key={i} className="flex items-center gap-3 rounded-xl bg-mist px-4 py-3.5">
              <span className="grid size-5 shrink-0 place-items-center rounded-full bg-brand/12 text-brand-ink">
                <Check className="size-3" strokeWidth={3.5} />
              </span>
              <span className="text-sm font-semibold text-gray-900">{i}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section id="faq" tone="mist">
        <div className="grid gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <div className="lg:sticky lg:top-28">
            <SectionHeading
              eyebrow="Common questions"
              title="The things people ask before getting connected"
              lead="Still stuck? Our team is happy to help with packages, coverage and installation."
            />
            <div className="mt-8">
              <SecondaryLink to="/help">Visit the help centre</SecondaryLink>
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

      <CtaBand
        title="Get connected with ICOLINK"
        lead="Tell us your area and the package you are interested in, and we will confirm availability and arrange installation."
        primary={{ to: "/contact", label: "Request installation" }}
        secondary={{ to: "/help", label: "Get support" }}
        note="0703 126 213 · icolinktechnologies@gmail.com"
      />
    </>
  );
}
