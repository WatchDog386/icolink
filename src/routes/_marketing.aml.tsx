import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, type LegalSection } from "@/components/app/marketing/LegalPage";

export const Route = createFileRoute("/_marketing/aml")({
  head: () => ({
    meta: [
      { title: "Acceptable Use & Customer Protection — ICOLINK" },
      {
        name: "description",
        content:
          "How ICOLINK keeps its network safe and fair, and what every customer agrees to when using our internet and CCTV services.",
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
      "ICOLINK is committed to a network that is safe, reliable and fair for homes, businesses and communities. This policy explains the standards we apply to every customer, and what you agree to when you subscribe to our internet or CCTV services.",
      "It is built on the Kenya Information and Communications Act, the Data Protection Act, 2019 and the laws that protect consumers in Kenya. Where the law sets a stricter standard than this policy, we follow the law.",
      "This policy forms part of our Terms of Service. A breach of it is a breach of those terms.",
    ],
  },
  {
    id: "who-we-serve",
    title: "Knowing our customers",
    body: [
      "Before we install a service, we confirm basic details: who you are, how to reach you, the address or location where the service will be installed, and the package you have chosen.",
      "For a business or organisation, we may also confirm the site contact, the person authorised to request the service, and any access or safety requirements for our field team.",
      "We only ask for the information we need to install, operate and support your service safely.",
    ],
  },
  {
    id: "site-checks",
    title: "Additional checks for some sites",
    body: [
      "Some installations need a closer look before we can proceed: sites with difficult access, shared buildings, unusual equipment needs, or locations where coverage or safety is uncertain.",
      "Additional checks may include a site visit, confirming that equipment can be installed safely, and agreeing access arrangements with you. We may decline an installation where we cannot serve the site safely or to the standard we promise.",
    ],
  },
  {
    id: "network-safety",
    title: "Network safety",
    body: [
      "You may not use ICOLINK for anything illegal, harmful or abusive. This includes fraud, harassment, distributing malware, infringing copyright, and interfering with our network or another customer's service.",
      "You may not attempt to access, damage or disrupt our equipment, network or systems, or use the service in a way that puts other customers at risk.",
      "We may investigate suspected misuse and take reasonable action, including suspending the service, where our network or other customers are affected.",
    ],
  },
  {
    id: "prohibited-uses",
    title: "Prohibited uses",
    body: [
      "ICOLINK may not be used to deal in or facilitate: illegal activity; harmful or unlawful content; weapons or explosives sold without the required licence; counterfeit, stolen or pirated goods; human trafficking or exploitation; content involving minors or non-consensual sexual content; pyramid or other get-rich-quick schemes; or anything else that is illegal in Kenya.",
      "You may not use the service to send spam, spread malware, or carry out attacks on other systems.",
    ],
  },
  {
    id: "approval",
    title: "Uses that need our approval",
    body: [
      "Some uses can put extra load on the network or affect other customers, and need our written approval first. These include reselling the service, running public servers, and hosting services for people outside your household or business.",
      "We will explain any conditions that apply before we approve such a use, and we may withdraw approval if the use affects the network or other customers.",
    ],
  },
  {
    id: "monitoring",
    title: "Keeping the network healthy",
    body: [
      "We monitor our network and equipment for faults, capacity problems and activity that does not fit normal use: sudden spikes, unusual traffic patterns, or behaviour that suggests misuse.",
      "We review this information to keep the service reliable and secure. We do not monitor the content of your communications for our own purposes.",
    ],
  },
  {
    id: "your-obligations",
    title: "What you agree to",
    body: [
      "Give us true and complete information, and keep it up to date, telling us of any change in your contact details, installation address, package or equipment within 14 days.",
      "Use ICOLINK only for lawful purposes, keep your Wi-Fi and account details secure, and make sure everyone who uses your connection follows this policy.",
      "Answer our questions and provide the information we reasonably request to install or support your service within the time we set, normally 5 business days.",
      "Tell us promptly if you suspect that your connection or account is being used for unlawful activity.",
    ],
  },
  {
    id: "our-actions",
    title: "What we may do",
    body: [
      "When we have concerns, we may ask for information, investigate, set limits on your account, suspend it or end it. Where the law requires, we will act on the instructions of the authorities.",
      "We will usually tell you why we have acted, but there are times when the law forbids us from doing so.",
    ],
  },
  {
    id: "reporting-abuse",
    title: "Reporting abuse",
    body: [
      "If we become aware of unlawful activity on the network, we may report it to the relevant authorities, including the Communications Authority of Kenya and law enforcement, as the law requires.",
      "It is an offence to warn a person that a report has been made or an investigation is under way. We will therefore not tell you about a report, and you agree that we are not liable for reports made in good faith.",
    ],
  },
  {
    id: "records",
    title: "Record keeping",
    body: [
      "We keep service, installation and support records for as long as your account is open and for the period required by law or needed to resolve a dispute afterwards.",
      "When we no longer need a record, we delete or anonymise it.",
    ],
  },
  {
    id: "governance",
    title: "Customer protection and complaints",
    body: [
      "This policy is overseen by the ICOLINK team responsible for service quality and customer protection. Staff who install, support or review services are trained on it when they join and at least once a year.",
      "If you have a concern about how you have been treated or how your service is provided, contact us first and we will try to resolve it fairly and promptly. We review this policy at least once a year, and whenever the law or our risks change.",
      "To report suspected misuse of ICOLINK, email icolinktechnologies@gmail.com or call 0703 126 213.",
    ],
  },
];

function AmlPage() {
  return (
    <LegalPage
      title="Acceptable use &"
      highlight="customer protection"
      description="How we keep the ICOLINK network safe and fair, and what every customer agrees to."
      updated="4 October 2026"
      sections={sections}
      contactLabel="Contact ICOLINK"
      contactEmail="icolinktechnologies@gmail.com"
      related={{ to: "/terms", label: "Read the Terms of Service" }}
    />
  );
}
