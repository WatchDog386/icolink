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
      { title: "Compliance — TrioPay" },
      {
        name: "description",
        content:
          "How TrioPay protects customer funds, secures data, and operates within the CBK's payment service provider guidelines.",
      },
    ],
  }),
  component: CompliancePage,
});

const pillars = [
  {
    icon: ShieldCheck,
    title: "Segregated customer funds",
    body: "Merchant balances sit in ring-fenced settlement accounts, entirely separate from TrioPay's operating capital. Funds owed to merchants are never used to fund company operations.",
  },
  {
    icon: Lock,
    title: "Data protection",
    body: "TLS 1.2+ in transit, AES-256 at rest, and card data that never touches our application servers — it's tokenised at the acquirer instead.",
  },
  {
    icon: Users,
    title: "Know Your Customer",
    body: "Every merchant completes business verification — registration documents, director ID, proof of address — before moving to live payments.",
  },
  {
    icon: FileCheck,
    title: "Auditability",
    body: "Every state change writes an immutable audit entry attributable to a user or API key: payments, refunds, settings, key rotation.",
  },
  {
    icon: Fingerprint,
    title: "Access control",
    body: "Role-based permissions per team member, scoped API keys, and merchant-isolated data with no cross-tenant read path.",
  },
  {
    icon: Siren,
    title: "Fraud monitoring",
    body: "Velocity spikes, device anomalies and blocklist matches are scored before funds move. Flagged transactions are held for manual review.",
  },
];

const prose = [
  {
    title: "Regulatory framework",
    body: "TrioPay operates around the Central Bank of Kenya's payment service provider framework and the Data Protection Act, 2019. Merchant onboarding, transaction monitoring and record retention are all designed against those requirements.",
  },
  {
    title: "Card data handling",
    body: "Card transactions route through PCI DSS-compliant acquiring partners. TrioPay never stores full card numbers, and hosted checkout fields are served directly from the acquirer's tokenisation domain so raw card data bypasses our infrastructure entirely.",
  },
  {
    title: "Record retention",
    body: "Transaction and KYC records are retained for a minimum of seven years to meet financial record-keeping obligations, then disposed of under a documented schedule.",
  },
  {
    title: "Incident response",
    body: "Security incidents follow a documented response plan: contain, assess, notify. Affected merchants are notified directly, and material incidents are published to the status page with a post-incident write-up.",
  },
];

function CompliancePage() {
  return (
    <>
      <PageHero
        dark
        eyebrow="Security & compliance"
        title="Built to hold"
        highlight="real money"
        description="Payments infrastructure carries a higher bar than most software. Here's how TrioPay meets it."
      >
        <div className="mt-10 flex flex-wrap gap-3">
          <PrimaryLink to="/contact">Request documentation</PrimaryLink>
          <SecondaryLink to="/privacy" dark>
            Read the privacy policy
          </SecondaryLink>
        </div>
      </PageHero>

      <Section tone="mist">
        <SectionHeading
          eyebrow="Controls"
          title="Six controls that never bend"
          lead="These aren't roadmap items. Each one is enforced in the platform today, and audited internally each quarter."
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
              title="Regulatory posture"
              lead="The long-form version, for the security questionnaire in your inbox."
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
        title="Have a security question?"
        lead="Report a vulnerability or request our latest compliance documentation."
        primary={{ to: "/contact", label: "Contact security team" }}
        secondary={{ to: "/terms", label: "Read the terms" }}
        note="security@triopay.io"
      />
    </>
  );
}
