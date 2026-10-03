import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, type LegalSection } from "@/components/app/marketing/LegalPage";

export const Route = createFileRoute("/_marketing/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Service — TrioPay" },
      {
        name: "description",
        content:
          "The agreement between your business and TrioPay for collecting payments, settlement, payouts and the TrioPay API.",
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
      "These Terms of Service are an agreement between TrioPay Technologies Ltd (“TrioPay”, “we”, “us”) and the business that opens a TrioPay account (“you”). They govern your use of the TrioPay dashboard, checkout, API and every other service we provide.",
      "Our Privacy Policy, Anti-Money Laundering Policy, Data Processing Agreement and the fees on our pricing page form part of this agreement. If they conflict, the Data Processing Agreement governs personal data, the Anti-Money Laundering Policy governs financial-crime controls, and these terms govern everything else.",
      "If you accept these terms on behalf of a business, you confirm that you are authorised to bind it. You accept them by ticking the declaration in your compliance application, or by using TrioPay to accept live payments.",
    ],
  },
  {
    id: "eligibility",
    title: "Who can use TrioPay",
    body: [
      "TrioPay is for businesses, not personal use. You must be a business registered in Kenya, or an individual of at least 18 years trading as a starter business, and you must be able to enter into a binding contract.",
      "Live payments are currently available to businesses operating in Kenya. We may extend them to other countries, and add terms specific to those countries when we do.",
      "We may decline any application, and we do not have to give a reason where the law, our payment partners or our risk policies prevent us from doing so.",
    ],
  },
  {
    id: "activation",
    title: "Opening and activating your account",
    body: [
      "A new account starts in test mode, where no real money moves. To accept live payments you must complete our compliance application: your business profile, contacts, the people who own or control the business, registration documents where they apply, and the account we settle to. We aim to review a complete application within 2 business days.",
      "Everything you tell us must be true, complete and current. If anything changes, such as your owners, directors, address, payout account or the nature of your business, you must update it in your dashboard or tell us within 14 days.",
      "We may ask for more information or documents at any time, including after activation, to verify you or to meet our legal obligations. We may limit or pause your account until we receive them.",
      "A starter business, one that is not yet registered, is intended for annual sales of up to KES 600,000. We may set volume or transaction limits on any account, and ask a starter business to register before raising them.",
    ],
  },
  {
    id: "security",
    title: "Your team, credentials and API keys",
    body: [
      "The owner of the account is responsible for everyone they invite and for every action taken with the account's logins and API keys. Give each team member only the role they need.",
      "Keep passwords and secret API keys confidential. Never place a secret key in a website, mobile app or public code repository. We strongly recommend turning on two-factor authentication for every team member.",
      "If you suspect a login or key has been compromised, rotate the key and tell us immediately at security@triopay.io. You are responsible for losses caused by use of your credentials before you tell us, unless the loss was caused by our own failure.",
    ],
  },
  {
    id: "services",
    title: "Our services",
    body: [
      "TrioPay lets you collect payments by M-Pesa, Airtel Money and card; create payment links, storefronts, subscription plans and in-store terminals; split payments to subaccounts; send transfers and payouts; issue refunds; manage disputes; and receive reports and webhooks. Some features may be marked as beta, and may change or be withdrawn.",
      "TrioPay is a payments service, not a bank. Money we hold for you while it awaits settlement is not a deposit, does not earn interest and is not covered by deposit insurance.",
      "We may update, improve or discontinue parts of the service. We will give you reasonable notice before removing a feature that you actively use, unless we must remove it sooner for legal, security or partner reasons.",
    ],
  },
  {
    id: "partners",
    title: "Payment partners",
    body: [
      "We process payments through licensed partners, including Safaricom (M-Pesa), Airtel Money, our card processing partner and the banks we use for settlement and payouts. Their rules, including the card schemes' rules, apply to the payments they carry, and we may need to change how we serve you to keep to them.",
      "A payment is only successful once the partner confirms it to us. We are not responsible for delays or failures caused by a partner's systems, but we will tell you about significant disruptions on our status page and help you trace affected payments.",
    ],
  },
  {
    id: "fees",
    title: "Fees",
    body: [
      "You pay the fees shown on our pricing page when the payment is made, or any different fees we have agreed with you in writing. Fees are charged on successful payments only, and are deducted from each payment before it is settled.",
      "Where our checkout lets you pass the fee to your customer, you are responsible for making sure that is lawful for your business and clearly shown to the customer before they pay.",
      "We will give you at least 30 days’ notice by email before we increase any fee you pay. You are responsible for your own taxes, including any tax due on the payments you receive.",
    ],
  },
  {
    id: "settlement",
    title: "Settlement",
    body: [
      "We settle your successful payments, less fees, refunds, reversals, chargebacks and transfers, to the primary payout account in your dashboard. By default we settle on the next business day (T+1); you may choose a daily, weekly or monthly schedule. Amounts below KES 1 are carried over to the next settlement.",
      "A registered business must settle to a bank account in its legal name. A starter business may settle to a bank account or M-Pesa number in the owner’s name.",
      "We may delay a settlement, hold funds or keep a reserve when we reasonably suspect fraud or another financial crime, when a payment is under review or dispute, when your chargeback or refund levels are high, when your compliance information is incomplete, or when a court order or regulator requires it. We will tell you why unless the law prevents us.",
      "If we settle an amount to you in error, you must return it, and we may recover it from your balance or future settlements.",
    ],
  },
  {
    id: "refunds-disputes",
    title: "Refunds, reversals and chargebacks",
    body: [
      "You can refund a payment from your dashboard or API. A refund is paid from your TrioPay balance, and if the balance is not enough we may deduct it from your next settlement.",
      "When a customer disputes a payment, or a partner reverses it, you are responsible for the disputed amount and any fees the partner charges. Send us the evidence we ask for within the time we give you. We will present it to the partner, but we cannot guarantee the outcome.",
      "We may recover any amount you owe us under these terms from your balance or settlements, or invoice you for it, payable within 14 days.",
    ],
  },
  {
    id: "customers",
    title: "Your responsibilities to your customers",
    body: [
      "You are responsible for the goods and services you sell, for describing them and their prices clearly, for delivering them, and for handling your customers’ complaints and refund requests. Show your business name and a support contact on your checkout and receipts.",
      "You must comply with the laws that apply to your business, including the Consumer Protection Act, 2012 and the Data Protection Act, 2019, and hold every licence your business needs.",
    ],
  },
  {
    id: "acceptable-use",
    title: "Prohibited and restricted businesses",
    body: [
      "You may not use TrioPay for anything illegal, or for any business listed as prohibited in our Anti-Money Laundering Policy. That includes the proceeds of crime, fraud, pyramid and Ponzi schemes, counterfeit goods, unlicensed financial services and unlicensed gambling.",
      "Some businesses need a licence before we can serve them, such as betting (BCLB), pharmacies (PPB) and lending. You must give us a copy of the licence and tell us immediately if it is suspended, withdrawn or not renewed.",
      "You may not resell TrioPay’s services, process payments for another business without our written agreement, or use the service to test stolen card or account details.",
    ],
  },
  {
    id: "data",
    title: "Data protection and confidentiality",
    body: [
      "Our Privacy Policy explains how we handle the personal data of you and your team. When we process your customers’ personal data to provide the service, our Data Processing Agreement applies, and you remain responsible for having a lawful basis to share it with us.",
      "Each of us will keep the other’s confidential information confidential, and use it only for this agreement, unless the law requires us to disclose it.",
    ],
  },
  {
    id: "ip",
    title: "Intellectual property",
    body: [
      "TrioPay owns the platform, its software, documentation and brand. We give you a limited, non-transferable right to use them while your account is open, only to run your business. You may not copy, modify, reverse-engineer or resell them.",
      "You let us show your business name and logo on your checkout, receipts and payment pages. We will only list you as a customer in our marketing with your permission.",
    ],
  },
  {
    id: "termination",
    title: "Suspension and closing your account",
    body: [
      "You may close your account at any time by emailing hello@triopay.io from the owner’s email address. We may close it with 30 days’ notice.",
      "We may suspend or close your account immediately if you break these terms, if we reasonably suspect fraud or another financial crime, if a payment partner or regulator requires it, or if your business becomes insolvent.",
      "When your account closes, we settle your remaining balance to your payout account after deducting what you owe. We may keep a reserve for as long as reasonably needed to cover refunds, chargebacks and other liabilities, normally no longer than 180 days. Sections that by their nature should survive closure, such as fees owed, chargebacks, liability and record keeping, continue to apply.",
    ],
  },
  {
    id: "liability",
    title: "Warranties and liability",
    body: [
      "We provide TrioPay with reasonable skill and care, but on an “as available” basis: we do not promise that it will always be uninterrupted or error-free.",
      "Neither of us is liable for indirect or consequential loss, or for lost profits, revenue or goodwill. Our total liability to you for all claims in any 12 months is limited to the fees you paid us in the 3 months before the event giving rise to the claim.",
      "These limits do not apply to settling money we owe you, to fraud, or to anything else that cannot be limited under Kenyan law.",
    ],
  },
  {
    id: "indemnity",
    title: "Indemnity",
    body: [
      "You will compensate us for losses, fines and reasonable costs we incur because of your breach of these terms, your products or services, your dealings with your customers, or a fine a payment partner charges us because of your conduct.",
    ],
  },
  {
    id: "changes",
    title: "Changes to these terms",
    body: [
      "We may change these terms. We will email the account owner at least 30 days before a material change takes effect, unless we must make it sooner for legal or security reasons. If you do not agree, you may close your account before the change takes effect. If you keep using TrioPay after that, the change applies to you.",
    ],
  },
  {
    id: "governing-law",
    title: "Notices, governing law and disputes",
    body: [
      "We send notices to the account owner’s email address. Send notices to us at legal@triopay.io.",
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
      description="The agreement between your business and TrioPay Technologies Ltd."
      updated="4 October 2026"
      sections={sections}
      contactLabel="Contact our legal team"
      contactEmail="legal@triopay.io"
      related={{ to: "/privacy", label: "Read the Privacy Policy" }}
    />
  );
}
