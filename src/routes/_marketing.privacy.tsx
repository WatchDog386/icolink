import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, type LegalSection } from "@/components/app/marketing/LegalPage";

export const Route = createFileRoute("/_marketing/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — TrioPay" },
      {
        name: "description",
        content:
          "How TrioPay collects, uses, shares and protects personal data, and the rights you have under Kenya's Data Protection Act, 2019.",
      },
    ],
  }),
  component: PrivacyPage,
});

const sections: LegalSection[] = [
  {
    id: "who-we-are",
    title: "Who we are and what this covers",
    body: [
      "TrioPay Technologies Ltd (“TrioPay”, “we”) provides payment services to businesses in Kenya. This policy explains how we handle personal data under the Data Protection Act, 2019 and its regulations.",
      "It covers the people who own, run and work for the businesses that use TrioPay; the people who pay those businesses through TrioPay; and visitors to our website.",
      "For the data we need to run our own business, such as verifying merchants, preventing fraud and keeping financial records, we are the data controller. When we process a merchant’s customer data only to deliver the merchant’s payments, we act as the merchant’s data processor under our Data Processing Agreement, and the merchant’s own privacy notice also applies.",
    ],
  },
  {
    id: "what-we-collect",
    title: "What we collect",
    body: [
      "Account details: your name, email address, phone number and password (which we store only as a secure hash), your role on the team, and your two-factor authentication settings.",
      "Business verification: the business’s names, registration details, tax and VAT numbers, addresses, contacts and website; and for each owner, partner, director, shareholder or trustee, their name, date of birth, nationality, ID type and number, KRA PIN, residential address, phone, email, ownership share, whether they are politically exposed, and copies of their ID and the business’s registration documents.",
      "Payout details: the bank account or M-Pesa number we settle to, and the name on it, and the details of anyone you send transfers to.",
      "Payment data: for each payment, the amount, currency, method, status, reference and time, and the payer’s phone number or email. Card numbers are entered with our card processing partner and are not stored by TrioPay.",
      "Technical and usage data: the IP address and browser details recorded against actions in your account’s audit log, server logs, and the content of messages you send our support team.",
    ],
  },
  {
    id: "sources",
    title: "Where it comes from",
    body: [
      "Most of it comes from you, when you sign up, complete your compliance application or use the dashboard and API. Payment data also comes from the people paying you and from our payment partners, who confirm each payment’s outcome to us.",
      "We may check the information you give us against official registers and sanctions and politically-exposed-person lists, as part of verifying your business.",
    ],
  },
  {
    id: "how-we-use-it",
    title: "Why we use it",
    body: [
      "To provide the service you signed up for: opening your account, processing payments, settlements, refunds and payouts, sending receipts and webhooks, and supporting you. The legal basis is performing our contract with you.",
      "To meet our legal obligations: verifying who you are and who owns the business, monitoring for money laundering, terrorist financing and fraud, keeping financial records, and responding to lawful requests from regulators, courts and law enforcement.",
      "For our legitimate interests: keeping the platform secure, preventing fraud and misuse, improving our products, and defending legal claims. We weigh these interests against your rights before relying on them.",
      "With your consent: for example to send you marketing emails. You can withdraw consent at any time, and that does not affect processing we did before.",
    ],
  },
  {
    id: "who-we-share-with",
    title: "Who we share it with",
    body: [
      "Payment partners, including Safaricom (M-Pesa), Airtel Money, our card processing partner and our settlement banks, only as needed to carry out the payments, refunds and payouts you request.",
      "Service providers who host our systems, deliver our emails and help us run the business, under written contracts that require them to protect the data and use it only on our instructions.",
      "Regulators and authorities, such as the Central Bank of Kenya, the Financial Reporting Centre, the Kenya Revenue Authority and the Office of the Data Protection Commissioner, the courts and law enforcement, when the law requires it.",
      "Our professional advisers, and a buyer or successor if all or part of our business is sold or reorganised, under confidentiality. We never sell personal data.",
    ],
  },
  {
    id: "transfers",
    title: "Transfers outside Kenya",
    body: [
      "Some of our service providers may store or process data outside Kenya. When that happens we transfer it only with the safeguards the Data Protection Act, 2019 requires, such as contracts that protect the data to the standard Kenyan law sets, or to countries with adequate data protection.",
    ],
  },
  {
    id: "retention",
    title: "How long we keep it",
    body: [
      "We keep verification (KYC) records and payment and settlement records for at least seven years after the transaction or the end of our relationship, as anti-money laundering and financial record-keeping laws require.",
      "We keep other account data for as long as your account is open and for a reasonable period after it closes, normally no longer than two years unless we need it to resolve a dispute. Short-lived technical data is deleted much sooner; for example, expired login tokens are cleared within two days.",
      "When we no longer need data, we delete or anonymise it.",
    ],
  },
  {
    id: "security",
    title: "How we protect it",
    body: [
      "We use encrypted connections (HTTPS), hashed passwords, optional two-factor authentication, role-based access for team members, separate test and live environments, and an audit log of actions taken in each account.",
      "Uploaded documents and ID copies are kept in private storage that is never publicly accessible. They are only shown to the account owner and to the TrioPay staff who review applications.",
      "No system is completely secure. If a breach affects your personal data and is likely to put you at risk, we will tell you and the Data Protection Commissioner as the law requires.",
    ],
  },
  {
    id: "your-rights",
    title: "Your rights",
    body: [
      "Under the Data Protection Act, 2019 you have the right to be told how your data is used; to see the data we hold about you; to have it corrected; to have it deleted; to object to or restrict certain processing; to ask for a copy in a portable format; and to withdraw consent you have given.",
      "Some rights are limited by law. For example, we cannot delete verification or payment records that anti-money laundering law requires us to keep. If we cannot meet a request, we will explain why.",
      "To use a right, email privacy@triopay.io. We may need to confirm your identity first, and we will respond within the time the law sets. If you are a merchant’s customer, you may be directed to the merchant, who decides how your data is used for their sales. You can also complain to the Office of the Data Protection Commissioner (odpc.go.ke).",
    ],
  },
  {
    id: "cookies",
    title: "Cookies and browser storage",
    body: [
      "We do not use advertising or analytics cookies. Our dashboard stores your login session, display preferences and similar settings in your browser so that it works; the website remembers small choices, such as the country you picked.",
      "Some pages load fonts, flags and images from third-party services, such as Google Fonts and image libraries. Those services receive your IP address in order to send the file to your browser.",
    ],
  },
  {
    id: "automated",
    title: "Automated checks",
    body: [
      "We use automated checks to flag payments and applications that may involve fraud or financial crime. A flag leads to review by our team; we do not make decisions that significantly affect you based solely on automated processing.",
    ],
  },
  {
    id: "children",
    title: "Children",
    body: [
      "TrioPay is a service for businesses. Owners, directors and team members must be at least 18, and we do not knowingly collect data from children for our own purposes.",
    ],
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: [
      "We will email registered merchants about material changes at least 30 days before they take effect. The current version is always published here with the date it was last updated.",
    ],
  },
];

function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy"
      highlight="Policy"
      description="What we collect, why we collect it, who we share it with, and what you can ask us to do with it."
      updated="4 October 2026"
      sections={sections}
      contactLabel="Contact our privacy team"
      contactEmail="privacy@triopay.io"
      related={{ to: "/data-processing", label: "Read the Data Processing Agreement" }}
    />
  );
}
