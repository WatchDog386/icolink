import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, type LegalSection } from "@/components/app/marketing/LegalPage";

export const Route = createFileRoute("/_marketing/aml")({
  head: () => ({
    meta: [
      { title: "Anti-Money Laundering Policy — TrioPay" },
      {
        name: "description",
        content:
          "How TrioPay prevents money laundering, terrorist financing and fraud, and what every business using TrioPay agrees to.",
      },
    ],
  }),
  component: AmlPage,
});

const sections: LegalSection[] = [
  {
    id: "purpose",
    title: "Purpose and scope",
    body: [
      "TrioPay will not be used to launder money, finance terrorism or the proliferation of weapons of mass destruction, evade sanctions or commit fraud. This policy explains the controls we apply to every business that uses TrioPay, and what you agree to when you accept it in your compliance application.",
      "It is built on the Proceeds of Crime and Anti-Money Laundering Act, 2009 and its regulations, the Prevention of Terrorism Act, 2012, and the Central Bank of Kenya’s requirements for payment service providers. Where the law sets a stricter standard than this policy, we follow the law.",
      "This policy forms part of our Terms of Service. A breach of it is a breach of those terms.",
    ],
  },
  {
    id: "kyc",
    title: "Knowing our customers",
    body: [
      "Before a business can accept live payments we verify it. For every business we confirm its identity, contacts, address, the nature of what it sells and its expected sales volumes, and that it settles to an account in its own name, or in its owner’s name for a starter business.",
      "We identify the people behind the business: the owner of a starter business or sole proprietorship, every partner, every director, every shareholder who owns 10% or more of a company, and the trustees of a non-profit. For each, we record their identity details and ID number, and ask whether they are politically exposed.",
      "For a registered business we also verify its registration documents, such as its certificate of registration or incorporation and, for a company, its CR-12. We may ask for proof of address, licences, bank statements or other documents at any time.",
      "A starter business is accepted for annual sales of up to KES 600,000. Above that, or where the risk calls for it, we will ask the business to register and complete the registered-business checks.",
    ],
  },
  {
    id: "edd",
    title: "Enhanced due diligence",
    body: [
      "We apply closer checks where the risk is higher: when an owner, director or controller is a politically exposed person or a close associate or relative of one; for businesses in higher-risk industries; for complex ownership structures; for unusually large volumes; and for links to high-risk countries.",
      "Enhanced checks may include confirming the source of funds or wealth, asking for further documents, approval by senior management before activation, and more frequent reviews. We may decline a business when we cannot reach a level of comfort with its risk.",
    ],
  },
  {
    id: "sanctions",
    title: "Sanctions",
    body: [
      "We screen businesses and the people behind them against the United Nations Security Council sanctions lists, persons designated in Kenya under the Prevention of Terrorism Act, 2012, and other lists our payment partners require us to observe.",
      "We will not serve, and will not process payments for or to, a sanctioned person or entity. Where the law requires us to freeze funds or report a match, we will do so without notice.",
    ],
  },
  {
    id: "prohibited",
    title: "Prohibited businesses",
    body: [
      "We do not serve businesses that deal in or facilitate: the proceeds of crime; illegal drugs, narcotics or drug paraphernalia; weapons, ammunition or explosives sold without the required licence; counterfeit, stolen or pirated goods; human trafficking or exploitation; content involving minors or non-consensual sexual content; pyramid, Ponzi or other get-rich-quick schemes; unlicensed gambling; unlicensed deposit-taking, lending, money transfer or investment services; shell businesses with no genuine trade; and anything else that is illegal in Kenya or where the goods are delivered.",
    ],
  },
  {
    id: "restricted",
    title: "Restricted businesses",
    body: [
      "Some businesses can use TrioPay only with the right licence and our prior approval. They include betting and gaming (licensed by the Betting Control and Licensing Board), pharmacies (registered with the Pharmacy and Poisons Board), lending and digital credit, money remittance and foreign exchange (licensed by the Central Bank of Kenya), investment schemes (licensed by the Capital Markets Authority), insurance (licensed by the Insurance Regulatory Authority), alcohol sales, charities and non-profit organisations, and virtual assets.",
      "You must upload your licence with your application, keep it current, and tell us immediately if it is suspended, withdrawn or not renewed.",
    ],
  },
  {
    id: "monitoring",
    title: "Ongoing monitoring",
    body: [
      "We monitor payments, refunds, transfers and payouts for activity that does not fit what we know about a business: sudden spikes, amounts out of line with its declared volumes, many failed or split payments, refunds to parties other than the payer, payouts to accounts that are not the business’s own, and transactions linked to high-risk persons or places.",
      "We review each business’s information periodically, more often for higher-risk businesses, and may ask you to confirm or update it.",
    ],
  },
  {
    id: "your-obligations",
    title: "What you agree to",
    body: [
      "Give us true and complete information, and keep it up to date, telling us of any change in owners, directors, address, payout account, licences or the nature of your business within 14 days.",
      "Use TrioPay only for your own genuine business, never to receive the proceeds of crime or to move money for anyone else, and never split or structure payments to avoid our limits or checks.",
      "Answer our questions and provide the documents we request within the time we set, normally 5 business days. Keep records of your sales and customers that would let you explain any payment we ask about.",
      "Tell us promptly if you suspect that your account is being used for fraud or financial crime.",
    ],
  },
  {
    id: "our-actions",
    title: "What we may do",
    body: [
      "When we have concerns, we may ask for information, delay or hold settlements and payouts, refuse or reverse payments, set limits on your account, suspend it or close it. Where the law requires, we will freeze funds and act on the instructions of the authorities.",
      "We will usually tell you why we have acted, but there are times when the law forbids us from doing so.",
    ],
  },
  {
    id: "reporting",
    title: "Reporting to the authorities",
    body: [
      "We report suspicious transactions and activity to the Financial Reporting Centre, and make any other reports the law requires, such as reports to the Central Bank of Kenya and responses to court orders and law enforcement requests.",
      "It is an offence to warn a person that a report has been made or an investigation is under way. We will therefore not tell you about a report, and you agree that we are not liable for reports made in good faith.",
    ],
  },
  {
    id: "records",
    title: "Record keeping",
    body: [
      "We keep identification and verification records, transaction records and records of our reviews and reports for at least seven years after the transaction or the end of our relationship with a business, or longer when a regulator or court requires it.",
    ],
  },
  {
    id: "governance",
    title: "Governance and training",
    body: [
      "This policy is overseen by TrioPay’s Money Laundering Reporting Officer, who receives internal reports of suspicion and decides what to report to the Financial Reporting Centre. Staff who onboard, review or support businesses are trained on it when they join and at least once a year.",
      "We review this policy at least once a year, and whenever the law or our risks change.",
      "To report suspected fraud or misuse of TrioPay, email fraud@triopay.io.",
    ],
  },
];

function AmlPage() {
  return (
    <LegalPage
      title="Anti-Money Laundering"
      highlight="Policy"
      description="How we keep TrioPay free of money laundering, terrorist financing and fraud, and what every business on TrioPay agrees to."
      updated="4 October 2026"
      sections={sections}
      contactLabel="Contact our compliance team"
      contactEmail="legal@triopay.io"
      related={{ to: "/terms", label: "Read the Terms of Service" }}
    />
  );
}
