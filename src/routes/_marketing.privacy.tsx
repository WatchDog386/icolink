import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, type LegalSection } from "@/components/app/marketing/LegalPage";

export const Route = createFileRoute("/_marketing/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — ICOLINK" },
      {
        name: "description",
        content:
          "How ICOLINK collects, uses, shares and protects personal data for internet and CCTV services, and the rights you have under Kenya's Data Protection Act, 2019.",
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
      "ICOLINK Technologies Ltd (“ICOLINK”, “we”) provides internet connectivity, installation, customer support and CCTV installation to homes, businesses and communities in Kenya. This policy explains how we handle personal data under the Data Protection Act, 2019 and its regulations.",
      "It covers people who subscribe to our services, the people who live or work at a connected premises, people who contact us about a package or installation, and visitors to our website.",
      "For the data we need to run our own business, such as confirming service availability, installing equipment, supporting your connection and keeping service records, we are the data controller.",
    ],
  },
  {
    id: "what-we-collect",
    title: "What we collect",
    body: [
      "Contact details: your name, email address, phone number and password (which we store only as a secure hash), your role on a business account, and your two-factor authentication settings where you use them.",
      "Service and installation details: the address or location where the service will be installed, the package you choose, site access notes, equipment supplied, installation dates and service history.",
      "Connection data: the status of your connection, equipment identifiers, signal and performance readings, fault reports, and technical logs needed to operate and secure the network.",
      "Billing details: the package and monthly fee, invoices, credits, invoice status and the contact details we use to reach you about your account.",
      "Support data: the content of messages you send our support team, call notes, and the records we keep to resolve faults and complaints.",
      "CCTV installation data: the site details, equipment and configuration needed to install and support a CCTV system, and any maintenance notes you share with us.",
      "Technical and usage data: the IP address and browser details recorded against actions in your account, server logs, and how you use our website.",
    ],
  },
  {
    id: "sources",
    title: "Where it comes from",
    body: [
      "Most of it comes from you, when you enquire, subscribe, arrange an installation or contact support. Some comes from our field technicians, equipment and network systems, and from the people who use a connection at your premises.",
      "We may confirm the information you give us, such as an installation address or contact number, so that we can provide the service safely and reliably.",
    ],
  },
  {
    id: "how-we-use-it",
    title: "Why we use it",
    body: [
      "To provide the service you signed up for: confirming availability, installing and activating your connection, supplying equipment, supporting faults, delivering CCTV installation, and keeping you informed. The legal basis is performing our contract with you.",
      "To meet our legal obligations: keeping service and tax records, responding to lawful requests from regulators, courts and law enforcement, and meeting communications and data protection rules.",
      "For our legitimate interests: keeping the network secure, preventing misuse, planning capacity, improving our services, and defending legal claims. We weigh these interests against your rights before relying on them.",
      "With your consent: for example to send you marketing messages. You can withdraw consent at any time, and that does not affect processing we did before.",
    ],
  },
  {
    id: "who-we-share-with",
    title: "Who we share it with",
    body: [
      "Network and service partners, including upstream providers, equipment suppliers and installation contractors, only as needed to install, operate and support your service.",
      "Service providers who host our systems, deliver our emails and help us run the business, under written contracts that require them to protect the data and use it only on our instructions.",
      "Regulators and authorities, such as the Communications Authority of Kenya, the Office of the Data Protection Commissioner, the courts and law enforcement, when the law requires it.",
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
      "We keep service, installation and billing records for as long as your account is open and for the period required by law or needed to resolve a dispute afterwards.",
      "We keep other account data for as long as your account is open and for a reasonable period after it closes, normally no longer than two years unless we need it to resolve a dispute. Short-lived technical data is deleted much sooner; for example, expired login tokens are cleared within two days.",
      "When we no longer need data, we delete or anonymise it.",
    ],
  },
  {
    id: "security",
    title: "How we protect it",
    body: [
      "We use encrypted connections (HTTPS), hashed passwords, optional two-factor authentication, role-based access for team members, and an audit log of actions taken in each account.",
      "Uploaded documents, ID copies and site details are kept in private storage that is never publicly accessible. They are only shown to the account holder and to the ICOLINK staff who need them.",
      "No system is completely secure. If a breach affects your personal data and is likely to put you at risk, we will tell you and the Data Protection Commissioner as the law requires.",
    ],
  },
  {
    id: "your-rights",
    title: "Your rights",
    body: [
      "Under the Data Protection Act, 2019 you have the right to be told how your data is used; to see the data we hold about you; to have it corrected; to have it deleted; to object to or restrict certain processing; to ask for a copy in a portable format; and to withdraw consent you have given.",
      "Some rights are limited by law. For example, we cannot delete service or tax records that the law requires us to keep. If we cannot meet a request, we will explain why.",
      "To use a right, email icolinktechnologies@gmail.com or call 0703 126 213. We may need to confirm your identity first, and we will respond within the time the law sets. You can also complain to the Office of the Data Protection Commissioner (odpc.go.ke).",
    ],
  },
  {
    id: "cookies",
    title: "Cookies and browser storage",
    body: [
      "We do not use advertising or analytics cookies. Our website stores your login session, display preferences and similar settings in your browser so that it works; the site remembers small choices, such as the service area you picked.",
      "Some pages load fonts, flags and images from third-party services, such as Google Fonts and image libraries. Those services receive your IP address in order to send the file to your browser.",
    ],
  },
  {
    id: "automated",
    title: "Automated checks",
    body: [
      "We use automated checks to flag unusual network activity and possible misuse. A flag leads to review by our team; we do not make decisions that significantly affect you based solely on automated processing.",
    ],
  },
  {
    id: "children",
    title: "Children",
    body: [
      "ICOLINK is a service for households and businesses. Account holders must be at least 18, and we do not knowingly collect data from children for our own purposes.",
    ],
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: [
      "We will contact account holders about material changes at least 30 days before they take effect. The current version is always published here with the date it was last updated.",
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
      contactLabel="Contact ICOLINK"
      contactEmail="icolinktechnologies@gmail.com"
      related={{ to: "/data-processing", label: "Read the Data Processing Agreement" }}
    />
  );
}
