import { createFileRoute } from "@tanstack/react-router";
import { FileCheck, Fingerprint, Lock, ShieldCheck, Siren, Users } from "lucide-react";
import { PageHero } from "@/components/app/marketing/PageHero";
import {
  CtaBand,
  IconTile,
  Panel,
  PrimaryLink,
  SecondaryLink,
  Section,
  SectionHeading,
} from "@/components/app/marketing/ui";

export const Route = createFileRoute("/_marketing/compliance")({
  head: () => ({
    meta: [
      { title: "Service standards & compliance — ICOLINK" },
      {
        name: "description",
        content:
          "How ICOLINK protects customer data, installs reliable connections and serves homes, businesses and communities in Kenya.",
      },
    ],
  }),
  component: CompliancePage,
});

const pillars = [
  {
    icon: ShieldCheck,
    title: "Reliable connectivity",
    body: "We plan capacity and monitor our network so that homes and businesses stay connected, and we respond quickly when a fault appears.",
  },
  {
    icon: Lock,
    title: "Data protection",
    body: "TLS 1.2+ in transit, AES-256 at rest, private storage for installation documents, and access limited to the staff who need it.",
  },
  {
    icon: Users,
    title: "Fair, clear pricing",
    body: "Monthly package prices are listed by service area, with no hidden extras. Any installation or equipment charge is explained before work begins.",
  },
  {
    icon: FileCheck,
    title: "Installation quality",
    body: "Our field technicians install, test and confirm every connection before activation, and explain the equipment and how to get support.",
  },
  {
    icon: Fingerprint,
    title: "Access control",
    body: "Role-based permissions for our team, secure account access, and customer records kept separate with no cross-account read path.",
  },
  {
    icon: Siren,
    title: "Fault monitoring",
    body: "We watch for network and equipment problems so we can act early, and we keep customers informed about significant disruptions.",
  },
];

const prose = [
  {
    title: "Service standards",
    body: "ICOLINK designs its internet and CCTV services around the needs of homes, businesses and communities in Nyahururu, Maralal, Ol Kalou and Ma4. We confirm coverage before installation and aim to respond to support requests within one business day.",
  },
  {
    title: "Data protection",
    body: "We handle personal data under the Data Protection Act, 2019. Installation documents, contact details and site information are kept in private storage and used only to provide and support your service.",
  },
  {
    title: "Equipment and installation",
    body: "We install and test the equipment needed to deliver your service. We explain any site requirements, equipment and access needs before work begins, and we help you understand how to keep your connection secure.",
  },
  {
    title: "Incident response",
    body: "Network and security incidents follow a documented response plan: contain, assess, notify. Affected customers are told directly, and material incidents are shared with a clear explanation of what happened and what we did.",
  },
];

function CompliancePage() {
  return (
    <>
      <PageHero
        dark
        eyebrow="Service & security"
        title="Built to keep you"
        highlight="connected"
        description="Reliable internet and CCTV carry a high standard. Here's how ICOLINK meets it."
      >
        <div className="mt-10 flex flex-wrap gap-3">
          <PrimaryLink to="/contact">Talk to our team</PrimaryLink>
          <SecondaryLink to="/privacy" dark>
            Read the privacy policy
          </SecondaryLink>
        </div>
      </PageHero>

      <Section tone="mist">
        <SectionHeading
          eyebrow="Commitments"
          title="Six commitments that never bend"
          lead="These aren't roadmap items. Each one is part of how we serve homes, businesses and communities today."
        />
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {pillars.map((p) => (
            <Panel key={p.title} hover>
              <IconTile icon={p.icon} solid />
              <h3 className="display-tight mt-5 text-base text-gray-900">{p.title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-gray-600">{p.body}</p>
            </Panel>
          ))}
        </div>
      </Section>

      <Section>
        <div className="grid gap-14 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
          <div className="lg:sticky lg:top-28">
            <SectionHeading
              eyebrow="Detail"
              title="How we work"
              lead="The long-form version, for anyone who wants to know what to expect."
            />
          </div>
          <div className="space-y-10">
            {prose.map((p) => (
              <div key={p.title} className="border-l-2 border-brand/25 pl-6">
                <h3 className="display-tight text-lg text-gray-900">{p.title}</h3>
                <p className="mt-3 text-base leading-relaxed text-gray-600">{p.body}</p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <CtaBand
        title="Have a question about our service?"
        lead="Ask about coverage, installation or how we protect your data."
        primary={{ to: "/contact", label: "Contact ICOLINK" }}
        secondary={{ to: "/terms", label: "Read the terms" }}
        note="icolinktechnologies@gmail.com"
      />
    </>
  );
}
