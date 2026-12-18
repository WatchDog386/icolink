import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, type LegalSection } from "@/components/app/marketing/LegalPage";

export const Route = createFileRoute("/_marketing/data-processing")({
  head: () => ({
    meta: [
      { title: "Data Processing Agreement — ICOLINK" },
      {
        name: "description",
        content:
          "How ICOLINK processes personal data on your behalf to provide internet, installation and CCTV services under Kenya's Data Protection Act, 2019.",
      },
    ],
  }),
  component: DataProcessingPage,
});

const sections: LegalSection[] = [
  {
    id: "scope",
    title: "Parties and scope",
    body: [
      "This Data Processing Agreement is between the business or organisation that uses ICOLINK (“you”, the data controller) and ICOLINK Technologies Ltd (“ICOLINK”, “we”, the data processor). It forms part of our Terms of Service and applies whenever we process personal data on your behalf to provide our services (“Customer Personal Data”).",
      "It is made under the Data Protection Act, 2019 and the Data Protection (General) Regulations, 2021. Words such as personal data, processing, data subject and personal data breach have the meanings those laws give them.",
      "If this agreement conflicts with the Terms of Service on the processing of Customer Personal Data, this agreement prevails.",
    ],
  },
  {
    id: "details",
    title: "What we process for you",
    body: [
      "Subject and purpose: installing and supporting your internet connection, managing the equipment we supply, delivering CCTV installation, responding to faults and providing customer support.",
      "Data subjects: your staff and team members, the people who live or work at a connected premises, your guests or visitors where relevant, and the people who contact us about your service.",
      "Types of data: names, phone numbers and email addresses; installation addresses and site access notes; equipment identifiers and connection logs; support messages; and the configuration details needed for a CCTV system.",
      "Duration: for as long as you use ICOLINK, and afterwards for the period described in “Deletion and return”.",
      "You should not send us sensitive personal data, such as health information, unless it is genuinely needed for the service. Our service is not designed for it.",
    ],
  },
  {
    id: "instructions",
    title: "Processing on your instructions",
    body: [
      "We process Customer Personal Data only on your documented instructions. Those are this agreement, the Terms of Service, and the settings and requests you make through your account or with our support team.",
      "If the law requires us to process it in another way, we will tell you first unless the law forbids it. If we believe an instruction breaks data protection law, we will tell you.",
    ],
  },
  {
    id: "controller",
    title: "Where ICOLINK is a controller",
    body: [
      "Some processing we do for our own legal obligations and legitimate interests, not on your behalf: confirming service availability, operating and securing the network, keeping service and tax records, and meeting communications rules. For that processing we are an independent controller and our Privacy Policy applies.",
      "Upstream network providers, equipment suppliers and installation contractors receive the data they need to deliver and support your service under their own terms and as independent controllers.",
    ],
  },
  {
    id: "people",
    title: "Confidentiality",
    body: [
      "Everyone at ICOLINK who can access Customer Personal Data is bound by a duty of confidentiality, and has access only to the extent their role needs.",
    ],
  },
  {
    id: "security",
    title: "Security measures",
    body: [
      "We maintain technical and organisational measures appropriate to the risk, including: encrypted connections (HTTPS); hashed passwords and optional two-factor authentication; role-based access for your team and for our staff; strict separation between accounts; an audit log of actions taken in each account; private storage for uploaded documents; and monitoring for misuse.",
      "We review these measures regularly and may update them, provided the overall level of protection does not decrease.",
    ],
  },
  {
    id: "subprocessors",
    title: "Sub-processors",
    body: [
      "You authorise us to use sub-processors, the providers we engage to process Customer Personal Data on our behalf, such as our cloud hosting, email delivery, installation and equipment partners. Their names and locations are available on request from icolinktechnologies@gmail.com.",
      "We bind each sub-processor by written contract to data protection obligations no less protective than this agreement, and we remain responsible to you for their performance.",
      "We will give you at least 30 days' notice before adding or replacing a sub-processor. If you object on reasonable data protection grounds, we will work with you to find a solution; if we cannot, you may end your service before the change takes effect.",
    ],
  },
  {
    id: "transfers",
    title: "Transfers outside Kenya",
    body: [
      "We transfer Customer Personal Data outside Kenya only with the safeguards the Data Protection Act, 2019 requires, such as written contracts that protect it to the standard Kenyan law sets, or to countries with adequate data protection. On request, we will tell you where it is processed.",
    ],
  },
  {
    id: "requests",
    title: "Helping with data subjects' rights",
    body: [
      "If someone asks us to exercise their rights over Customer Personal Data, we will pass the request to you promptly and not answer it ourselves unless you ask us to or the law requires it.",
      "Taking into account the nature of the processing, we will help you respond to such requests, for example by providing the data we hold about a person or correcting it.",
    ],
  },
  {
    id: "breaches",
    title: "Personal data breaches",
    body: [
      "If we become aware of a personal data breach affecting Customer Personal Data, we will notify you without delay and, where reasonably practicable, within 48 hours.",
      "We will tell you what happened, the data and people likely to be affected, the likely consequences, and what we have done or propose to do, and keep you updated as we learn more. We will help you meet your own duty to notify the Data Protection Commissioner and the people affected.",
    ],
  },
  {
    id: "assistance",
    title: "Impact assessments and consultations",
    body: [
      "Where you need to carry out a data protection impact assessment, or consult the Data Protection Commissioner, about processing we do for you, we will give you the information and reasonable help you need.",
    ],
  },
  {
    id: "deletion",
    title: "Deletion and return",
    body: [
      "Before your account closes you can ask us for a copy of the service records we hold for you.",
      "Within 90 days after your account closes, we will delete Customer Personal Data, except where the law requires us to keep it. Service and tax records are kept for the period the law requires; we keep those securely and use them only for that purpose.",
    ],
  },
  {
    id: "audits",
    title: "Information and audits",
    body: [
      "We will provide the information reasonably needed to show that we meet this agreement. Once in any 12 months, or after a personal data breach, you or an independent auditor bound by confidentiality may audit our compliance, on at least 30 days' written notice, during business hours, at your cost and without disrupting our services or other customers' data.",
    ],
  },
  {
    id: "your-responsibilities",
    title: "Your responsibilities",
    body: [
      "As controller, you are responsible for having a lawful basis to collect Customer Personal Data and share it with us; for telling people, in your own privacy notice, that you use ICOLINK to provide connectivity or CCTV services; for the accuracy of the data you send us; and for your own compliance with the Data Protection Act, 2019, including any registration with the Office of the Data Protection Commissioner it requires.",
    ],
  },
  {
    id: "liability",
    title: "Liability and term",
    body: [
      "Each party's liability under this agreement is subject to the limits in the Terms of Service, except where the law does not allow it to be limited.",
      "This agreement lasts as long as we process Customer Personal Data for you, including during the deletion and retention periods above.",
    ],
  },
];

function DataProcessingPage() {
  return (
    <LegalPage
      title="Data Processing"
      highlight="Agreement"
      description="How we process personal data on your behalf to provide internet and CCTV services, and what each of us is responsible for."
      updated="4 October 2026"
      sections={sections}
      contactLabel="Contact ICOLINK"
      contactEmail="icolinktechnologies@gmail.com"
      related={{ to: "/privacy", label: "Read the Privacy Policy" }}
    />
  );
}
