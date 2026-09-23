import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, type LegalSection } from "@/components/app/marketing/LegalPage";

export const Route = createFileRoute("/_marketing/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — TrioPay" },
      { name: "description", content: "How TrioPay collects, uses and protects personal data." },
    ],
  }),
  component: PrivacyPage,
});

const sections: LegalSection[] = [
  {
    id: "what-we-collect",
    title: "What we collect",
    body: [
      "Account information you provide when signing up: name, email, phone number and business details including registration documents and director identification.",
      "Transaction data needed to process payments, device and log data used for fraud prevention, and the content of support communications with our team.",
    ],
  },
  {
    id: "how-we-use-it",
    title: "How we use it",
    body: [
      "To process payments and payouts, verify your identity under Know Your Customer requirements, detect and prevent fraud, and provide support.",
      "To comply with legal and regulatory obligations under Kenyan law, including reporting duties owed to the Central Bank of Kenya.",
    ],
  },
  {
    id: "who-we-share-with",
    title: "Who we share it with",
    body: [
      "Payment providers such as Safaricom, Airtel Money and card acquirers, strictly as required to process a transaction you initiated.",
      "Regulators where legally required, and service providers bound by written confidentiality obligations. We do not sell personal data to anyone, for any purpose.",
    ],
  },
  {
    id: "retention",
    title: "How long we keep it",
    body: [
      "Transaction and KYC records are retained for at least seven years to meet financial record-keeping obligations.",
      "Other account data is retained for the life of your account plus a reasonable period after closure, then disposed of under a documented schedule.",
    ],
  },
  {
    id: "your-rights",
    title: "Your rights",
    body: [
      "Under the Data Protection Act, 2019, you may request access to, correction of, or deletion of your personal data, subject to our legal retention obligations.",
      "You may also object to certain processing and request a portable copy of the data you provided to us.",
    ],
  },
  {
    id: "security",
    title: "Security",
    body: [
      "We use encryption in transit and at rest, role-based access controls, and audit logging on all data access.",
      "Card data never touches our application servers — it is tokenised at the acquirer. See our compliance page for the full security program.",
    ],
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: [
      "We notify registered merchants by email of material changes to this policy at least 30 days before they take effect.",
      "The current version is always published here with its last-updated date.",
    ],
  },
];

function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy"
      highlight="Policy"
      description="What we collect, why we collect it, and what you can ask us to do with it."
      updated="1 September 2026"
      sections={sections}
      contactLabel="Contact our privacy team"
      contactEmail="privacy@triopay.io"
      related={{ to: "/terms", label: "Read the Terms of Service" }}
    />
  );
}
