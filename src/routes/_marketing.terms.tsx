import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, type LegalSection } from "@/components/app/marketing/LegalPage";

export const Route = createFileRoute("/_marketing/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Service — TrioPay" },
      { name: "description", content: "The terms governing use of TrioPay's payments platform." },
    ],
  }),
  component: TermsPage,
});

const sections: LegalSection[] = [
  {
    id: "acceptance",
    title: "Acceptance of terms",
    body: [
      "By creating a TrioPay account or using our API, you agree to these terms and to our Privacy Policy.",
      "If you are accepting on behalf of a business, you confirm you have authority to bind that business to this agreement.",
    ],
  },
  {
    id: "your-account",
    title: "Your account",
    body: [
      "You are responsible for keeping your API keys and account credentials confidential, and for all activity that occurs under your account.",
      "Live access requires successful completion of our KYC process. We may request additional documentation at any time.",
    ],
  },
  {
    id: "fees",
    title: "Fees",
    body: [
      "Fees are charged per successful transaction at the rates published on our pricing page, and deducted automatically before settlement.",
      "We will give at least 30 days' notice by email of any change to your rates.",
    ],
  },
  {
    id: "settlement",
    title: "Settlement",
    body: [
      "Settlement follows the schedule shown in your dashboard, typically T+1 for successful transactions.",
      "We may withhold or delay settlement where we reasonably suspect fraud, an elevated chargeback risk, or a breach of these terms.",
    ],
  },
  {
    id: "acceptable-use",
    title: "Acceptable use",
    body: [
      "You may not use TrioPay to process payments for prohibited goods or services, including unlicensed gambling, counterfeit goods, or illegal substances.",
      "You may not use the platform in any way that violates applicable law or the rules of our payment partners.",
    ],
  },
  {
    id: "disputes",
    title: "Disputes and refunds",
    body: [
      "You are responsible for resolving disputes with your customers.",
      "TrioPay provides tooling to respond to card disputes and issue refunds, but does not guarantee any particular dispute outcome.",
    ],
  },
  {
    id: "liability",
    title: "Liability",
    body: [
      "TrioPay is provided on an 'as available' basis.",
      "To the extent permitted by Kenyan law, our aggregate liability for any claim is limited to the fees you paid us in the three months preceding the claim.",
    ],
  },
  {
    id: "termination",
    title: "Termination",
    body: [
      "Either party may terminate this agreement with 30 days' written notice.",
      "We may suspend or terminate your account immediately for suspected fraud, illegal activity, or material breach of these terms.",
    ],
  },
  {
    id: "governing-law",
    title: "Governing law",
    body: [
      "These terms are governed by the laws of Kenya.",
      "Any dispute not resolved informally will be subject to the exclusive jurisdiction of the courts of Kenya.",
    ],
  },
];

function TermsPage() {
  return (
    <LegalPage
      title="Terms of"
      highlight="Service"
      description="The agreement between your business and TrioPay Technologies Ltd."
      updated="1 September 2026"
      sections={sections}
      contactLabel="Contact our legal team"
      contactEmail="legal@triopay.io"
      related={{ to: "/privacy", label: "Read the Privacy Policy" }}
    />
  );
}
