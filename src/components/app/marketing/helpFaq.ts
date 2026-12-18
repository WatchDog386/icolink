import {
  CreditCard,
  FlaskConical,
  KeyRound,
  Landmark,
  Receipt,
  RotateCcw,
  UserPlus,
  Webhook,
  type LucideIcon,
} from "lucide-react";

/*
 * The Quick help page's answers, grouped by category. Kept out of support.tsx
 * so the help page, the contact page and the category tiles read one list,
 * and that file can export only components.
 */

export type HelpAnswer = { id: string; q: string; a: string };

export type HelpCategory = {
  id: string;
  icon: LucideIcon;
  title: string;
  blurb: string;
  items: HelpAnswer[];
};

/** Every answer on the Quick help page. `id`s are the anchors other pages link to. */
export const helpCategories: HelpCategory[] = [
  {
    id: "opening-an-account",
    icon: UserPlus,
    title: "Getting connected",
    blurb: "Coverage checks, sign-up and installation.",
    items: [
      {
        id: "create-account",
        q: "How do I sign up for ICOLINK internet?",
        a: "Choose a package, then get in touch on 0703 126 213, email icolinktechnologies@gmail.com or use the contact form. Our team confirms coverage at your location and arranges installation.",
      },
      {
        id: "going-live",
        q: "How long does internet installation take?",
        a: "Once you confirm your package and location, we arrange a site visit and agree an installation time with you. Most homes and businesses are connected shortly after the visit, and we confirm your slot before we come.",
      },
      {
        id: "verification-documents",
        q: "What is included in internet installation?",
        a: "Our technician sets up the router and cabling, checks the signal and helps connect your phones, laptops and TVs. We also explain your package and how to reach support before we leave.",
      },
    ],
  },
  {
    id: "payments",
    icon: CreditCard,
    title: "Internet packages",
    blurb: "Speeds, monthly prices and what is available in your area.",
    items: [
      {
        id: "mpesa-payment-failed",
        q: "Which internet packages are available in Nyahururu, Ol Kalou and Ma4?",
        a: "Our packages there are 8 Mbps at KSh 1,500, 12 Mbps at KSh 2,000, 20 Mbps at KSh 2,500, 25 Mbps at KSh 3,000 and 30 Mbps at KSh 3,500 per month.",
      },
      {
        id: "payment-methods",
        q: "Which internet packages are available in Maralal?",
        a: "In Maralal our packages are 12 Mbps at KSh 2,000, 15 Mbps at KSh 2,500, 20 Mbps at KSh 3,000, 25 Mbps at KSh 3,500 and 35 Mbps at KSh 4,000 per month.",
      },
      {
        id: "failed-payment-fees",
        q: "How do I choose the right internet speed?",
        a: "For browsing, messaging and streaming on a few devices, 8 to 12 Mbps is usually enough. Larger homes, busy shops or offices with many devices benefit from 20 Mbps and above. Call us and we will help you pick a package that fits.",
      },
    ],
  },
  {
    id: "refunds",
    icon: RotateCcw,
    title: "Speeds and Wi-Fi help",
    blurb: "Getting the best speed and fixing Wi-Fi issues.",
    items: [
      {
        id: "partial-refund",
        q: "My Wi-Fi is slow. What can I check?",
        a: "Restart your router, move it away from walls and metal objects, and connect devices closer to it. If speeds are still lower than expected, call 0703 126 213 or WhatsApp ICOLINK and our team will help troubleshoot.",
      },
      {
        id: "refund-status",
        q: "Can I use my own router?",
        a: "Yes. You can connect your own Wi-Fi router if you prefer, and our technician will help set it up during installation. We can also help you change your Wi-Fi name or password.",
      },
    ],
  },
  {
    id: "payouts",
    icon: Landmark,
    title: "CCTV installation",
    blurb: "Camera setup, coverage and after-installation support.",
    items: [
      {
        id: "payout-timing",
        q: "Do you install CCTV cameras?",
        a: "Yes. ICOLINK installs CCTV for homes, businesses and communities across our service areas. Call 0703 126 213 or use the contact form to arrange a site visit and plan camera positions.",
      },
      {
        id: "why-debited",
        q: "What happens after I request a CCTV installation?",
        a: "Our team discusses the areas you want covered, agrees the camera positions and books installation. We install the cameras, help you view the feed on your phone or monitor, and stay available for support.",
      },
    ],
  },
  {
    id: "pricing-and-fees",
    icon: Receipt,
    title: "Coverage and service areas",
    blurb: "Where ICOLINK internet and CCTV are available.",
    items: [
      {
        id: "transaction-fees",
        q: "Where does ICOLINK provide internet?",
        a: "We serve Nyahururu, Maralal, Ol Kalou and Ma4. Coverage can vary by street and building, so call 0703 126 213 or send your location through the contact form and we will confirm availability.",
      },
      {
        id: "fee-caps",
        q: "Do you serve businesses and communities?",
        a: "Yes. ICOLINK provides home internet, business internet, internet installation and CCTV installation for homes, businesses and communities across Nyahururu, Maralal, Ol Kalou and Ma4.",
      },
    ],
  },
  {
    id: "account-and-security",
    icon: KeyRound,
    title: "Customer support and account help",
    blurb: "Reaching our team and managing your connection.",
    items: [
      {
        id: "forgot-password",
        q: "How do I contact ICOLINK support?",
        a: "Call 0703 126 213, email icolinktechnologies@gmail.com, message us on WhatsApp ICOLINK or use the contact form. Our team can help with packages, installation and technical issues.",
      },
      {
        id: "two-step-verification",
        q: "How do I change my internet package?",
        a: "Call or WhatsApp ICOLINK with your current package and the speed you would like. We confirm what is available at your location and share the new monthly price before making any change.",
      },
      {
        id: "team-members",
        q: "How do I report a fault?",
        a: "Call 0703 126 213 or email icolinktechnologies@gmail.com with your name, location and a short description of the problem. We will guide you through simple checks and arrange a technician visit if needed.",
      },
    ],
  },
  {
    id: "webhooks-and-api",
    icon: Webhook,
    title: "Router and equipment",
    blurb: "Setup, cabling and keeping your connection running.",
    items: [
      {
        id: "webhook-not-receiving",
        q: "What equipment do I need for internet?",
        a: "Our installation includes what you need to get online, including a router and cabling. Our technician sets everything up and shows you how to connect your device before leaving.",
      },
      {
        id: "verify-webhook-signature",
        q: "What should I do during a power cut?",
        a: "If your router loses power, your connection returns automatically once power is back. If it is still down after power returns, restart the router and contact ICOLINK if the problem continues.",
      },
    ],
  },
  {
    id: "sandbox-and-testing",
    icon: FlaskConical,
    title: "Installation and maintenance",
    blurb: "Bookings, site visits and keeping your service reliable.",
    items: [
      {
        id: "test-without-phone",
        q: "How do I book an internet installation?",
        a: "Pick a package, then call 0703 126 213, email icolinktechnologies@gmail.com or use the contact form. We confirm coverage at your address and arrange an installation time that suits you.",
      },
      {
        id: "sandbox-real-money",
        q: "What maintenance and support do you offer?",
        a: "Our team supports your internet and CCTV after installation. If your connection slows, drops or a camera stops working, contact us and we will help troubleshoot and arrange a visit if needed.",
      },
    ],
  },
];

/** Every answer, flattened, with the category it sits under. */
export const helpAnswers = helpCategories.flatMap((c) =>
  c.items.map((i) => ({ ...i, category: c.title })),
);

/** One answer by its anchor id. Throws on a typo, so a dead link fails loudly in dev. */
export function helpAnswer(id: string): HelpAnswer {
  const found = helpAnswers.find((a) => a.id === id);
  if (!found) throw new Error(`No help answer with id "${id}"`);
  return found;
}
