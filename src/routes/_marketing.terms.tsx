import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, type LegalSection } from "@/components/app/marketing/LegalPage";

export const Route = createFileRoute("/_marketing/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Service — ICOLINK" },
      {
        name: "description",
        content:
          "The agreement between you and ICOLINK Technologies Limited for internet, installation and CCTV services in Kenya.",
      },
    ],
  }),
  component: TermsPage,
});

const sections: LegalSection[] = [
  {
    id: "about",
    title: "About these terms",
    body: [
      "These Terms of Service are an agreement between ICOLINK Technologies Ltd (“ICOLINK”, “we”, “us”) and the customer who subscribes to our services (“you”). They govern your use of our internet connectivity, installation, customer support and CCTV installation services.",
      "Our Privacy Policy, Acceptable Use and Customer Protection Policy, Data Processing Agreement and the prices on our packages page form part of this agreement. If they conflict, the Data Processing Agreement governs personal data, the Acceptable Use and Customer Protection Policy governs safe and fair use, and these terms govern everything else.",
      "If you accept these terms on behalf of a household or business, you confirm that you are authorised to bind it. You accept them by subscribing to a package, signing an installation form, or using our services.",
    ],
  },
  {
    id: "eligibility",
    title: "Who can use ICOLINK",
    body: [
      "ICOLINK serves homes, businesses and communities in the areas we cover. You must be at least 18 years old, or a business or organisation able to enter into a binding contract.",
      "Our services are available in Nyahururu, Maralal, Ol Kalou and Ma4. Coverage within each area can vary by address, so we confirm availability before installation.",
      "We may decline an installation where coverage is not available, where the site is unsafe to serve, or where we cannot meet the standards we promise.",
    ],
  },
  {
    id: "activation",
    title: "Installation and activation",
    body: [
      "To get connected, contact us to confirm availability at your address. We will discuss the right package, arrange a site visit where needed, and schedule installation with our field team.",
      "Everything you tell us must be true, complete and current. If your contact details, installation address, package or equipment change, please tell us within 14 days so we can update your account.",
      "Installation may require access to your premises and may involve equipment such as a router, antenna, cabling or camera. We will explain any equipment, access or site requirements before the work begins.",
      "Service activation depends on a successful installation and a working connection at your location. We will confirm when your service is active.",
    ],
  },
  {
    id: "security",
    title: "Your equipment, credentials and account",
    body: [
      "You are responsible for the equipment we install at your premises, for keeping it in good condition, and for any loss or damage caused by misuse, neglect or unauthorised changes.",
      "Keep your Wi-Fi password and account details confidential. Do not share your connection with people outside your household or business, and do not allow anyone to use it for unlawful activity.",
      "If you suspect that your connection, router or account has been compromised, change your password and tell us immediately at icolinktechnologies@gmail.com or on 0703 126 213. You are responsible for use of your connection before you tell us, unless the loss was caused by our own failure.",
    ],
  },
  {
    id: "services",
    title: "Our services",
    body: [
      "ICOLINK provides home internet, business internet, internet installation, customer support and CCTV installation. Internet packages are offered at the speeds and monthly prices listed for your service area.",
      "Advertised speeds are the maximum available on your package. Actual speeds can vary with distance, equipment, network conditions, the number of connected devices and how you use the connection.",
      "We may update, improve or change parts of the service. We will give you reasonable notice before removing a feature that you actively use, unless we must act sooner for legal, safety or network reasons.",
    ],
  },
  {
    id: "partners",
    title: "Network and service partners",
    body: [
      "We deliver connectivity using upstream network providers, equipment suppliers and installation contractors. Their technical standards apply to the parts of the service they provide, and we may need to change how we serve you to keep to them.",
      "A connection is only active once it is installed and confirmed working at your premises. We are not responsible for delays caused by a partner's systems or by events outside our reasonable control, but we will keep you informed about significant disruptions and help resolve faults.",
    ],
  },
  {
    id: "fees",
    title: "Fees",
    body: [
      "You pay the monthly fee for the package you choose, as listed on our packages page or as agreed with you in writing. Fees are payable in advance for each month of service.",
      "Where installation or equipment carries a separate charge, we will tell you the amount before the work begins.",
      "We will give you at least 30 days' notice by email or phone before we increase any recurring fee you pay. You are responsible for your own taxes and for any charges that apply to your use of the service.",
    ],
  },
  {
    id: "billing",
    title: "Billing and account balance",
    body: [
      "We bill your monthly package in advance. If an invoice is overdue, we may send reminders and, after a reasonable period, suspend the service until the account is brought up to date.",
      "If we suspend your service over an unpaid account, we may charge a reconnection fee where this has been explained to you in advance. We will restore service once the outstanding amount is paid.",
      "If we bill you an amount in error, you must tell us and we will correct it. Any amount we owe you may be credited to your account or returned to you.",
    ],
  },
  {
    id: "faults-credits",
    title: "Faults, service credits and changes",
    body: [
      "If your connection stops working, contact our support team and we will investigate. We aim to respond within one business day, Monday to Friday, 8:00–18:00 EAT.",
      "Where a fault is caused by our network or equipment and lasts longer than a reasonable period, we may offer a service credit. Credits are applied to your account and are not a substitute for your right to end the service where we cannot restore it.",
      "You can ask to change your package at any time. Changes take effect from your next billing cycle unless we agree otherwise.",
    ],
  },
  {
    id: "customers",
    title: "Your responsibilities",
    body: [
      "You are responsible for how your connection is used, for keeping your devices secure, and for making sure everyone who uses your connection follows this agreement and our Acceptable Use and Customer Protection Policy.",
      "You must comply with the laws that apply to you, including the Kenya Information and Communications Act and the Data Protection Act, 2019, and hold every licence your activities need.",
      "You may not resell or share our service with others for profit without our written agreement.",
    ],
  },
  {
    id: "acceptable-use",
    title: "Acceptable use",
    body: [
      "You may not use ICOLINK for anything illegal, harmful or abusive. This includes fraud, harassment, distributing malware, infringing copyright, interfering with our network or another customer's service, and sending spam.",
      "You may not attempt to access, damage or disrupt our equipment, network or systems, or use the service in a way that puts other customers at risk.",
      "We may investigate suspected misuse and take reasonable action, including suspending the service, where our network or other customers are affected.",
    ],
  },
  {
    id: "data",
    title: "Data protection and confidentiality",
    body: [
      "Our Privacy Policy explains how we handle your personal data and the data we need to install and support your connection. Where we process personal data on your behalf, our Data Processing Agreement applies.",
      "Each of us will keep the other's confidential information confidential, and use it only for this agreement, unless the law requires us to disclose it.",
    ],
  },
  {
    id: "ip",
    title: "Intellectual property",
    body: [
      "ICOLINK owns its brand, website, documentation and the equipment it supplies, unless we agree otherwise in writing. We give you a limited, non-transferable right to use our services while your account is open, only for your own household or business.",
      "You may not copy, modify, reverse-engineer or resell our equipment, software or services. We will only list you as a customer in our marketing with your permission.",
    ],
  },
  {
    id: "termination",
    title: "Suspension and ending the service",
    body: [
      "You may end your service at any time by contacting us at icolinktechnologies@gmail.com or on 0703 126 213. We may end it with 30 days' notice.",
      "We may suspend or end your service immediately if you break these terms, if we reasonably suspect unlawful use, if a network partner or regulator requires it, or if your account remains unpaid after reminders.",
      "When your service ends, we may collect any equipment we supplied and you must return it in reasonable condition. Amounts owed for service already provided remain payable.",
    ],
  },
  {
    id: "liability",
    title: "Warranties and liability",
    body: [
      "We provide ICOLINK with reasonable skill and care, but on an “as available” basis: we do not promise that the service will always be uninterrupted or error-free.",
      "Neither of us is liable for indirect or consequential loss, or for lost profits, revenue or goodwill. Our total liability to you for all claims in any 12 months is limited to the fees you paid us in the 3 months before the event giving rise to the claim.",
      "These limits do not apply to fraud, death or personal injury caused by negligence, or to anything else that cannot be limited under Kenyan law.",
    ],
  },
  {
    id: "indemnity",
    title: "Indemnity",
    body: [
      "You will compensate us for losses, fines and reasonable costs we incur because of your breach of these terms, your unlawful use of the service, or your dealings with other people who use your connection.",
    ],
  },
  {
    id: "changes",
    title: "Changes to these terms",
    body: [
      "We may change these terms. We will contact the account holder at least 30 days before a material change takes effect, unless we must make it sooner for legal, safety or network reasons. If you do not agree, you may end your service before the change takes effect. If you keep using ICOLINK after that, the change applies to you.",
    ],
  },
  {
    id: "governing-law",
    title: "Notices, governing law and disputes",
    body: [
      "We send notices to the contact details on your account. Send notices to us at icolinktechnologies@gmail.com or on 0703 126 213.",
      "These terms are governed by the laws of Kenya. If a dispute arises, we will first try to resolve it in good faith within 30 days. If we cannot, the courts of Kenya have exclusive jurisdiction.",
      "Neither of us is responsible for delays caused by events outside our reasonable control. You may not transfer this agreement without our written consent. If any part of these terms cannot be enforced, the rest still applies, and not enforcing a right is not a waiver of it.",
    ],
  },
];

function TermsPage() {
  return (
    <LegalPage
      title="Terms of"
      highlight="Service"
      description="The agreement between you and ICOLINK Technologies Ltd."
      updated="4 October 2026"
      sections={sections}
      contactLabel="Contact ICOLINK"
      contactEmail="icolinktechnologies@gmail.com"
      related={{ to: "/privacy", label: "Read the Privacy Policy" }}
    />
  );
}
