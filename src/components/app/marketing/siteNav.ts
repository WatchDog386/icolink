import {
  Activity,
  Blocks,
  BookOpen,
  Building2,
  Compass,
  Facebook,
  Globe,
  GraduationCap,
  Headset,
  LifeBuoy,
  Linkedin,
  Newspaper,
  Play,
  Rocket,
  SearchCheck,
  Store,
  Twitter,
} from "lucide-react";

/*
 * The site header's dropdown menus, and the social links the TopBanner and
 * the homepage hero share. Kept out of the component files so they can
 * export only components.
 */

/** Placeholder profile URLs — swap for TrioPay's real accounts. */
export const socialLinks: { label: string; href: string; icon: typeof Facebook }[] = [
  { label: "Facebook", href: "https://www.facebook.com/triopay", icon: Facebook },
  { label: "X", href: "https://x.com/triopay", icon: Twitter },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/triopay", icon: Linkedin },
];

export type MenuEntry = {
  icon: typeof BookOpen;
  title: string;
  body: string;
  to: string;
};

export const whyMenu: (MenuEntry & { params?: Record<string, string> })[] = [
  {
    icon: Rocket,
    title: "Why choose TrioPay",
    body: "Over 2,000 Kenyan businesses trust us. Here's why.",
    to: "/why",
  },
  {
    icon: Play,
    title: "Live demo",
    body: "See checkout and the dashboard in action.",
    to: "/pay/$reference",
    params: { reference: "ORDER-12345" },
  },
];

/**
 * `hash` targets the section ids rendered by _marketing.customers.tsx.
 */
export const growthStages: { icon: typeof Store; label: string; to: string; hash: string }[] = [
  { icon: Store, label: "For entrepreneurs", to: "/customers", hash: "entrepreneurs" },
  { icon: Rocket, label: "For startups", to: "/customers", hash: "startups" },
  { icon: Building2, label: "For corporates", to: "/customers", hash: "corporates" },
  { icon: Globe, label: "For global brands", to: "/customers", hash: "global" },
];

export const learnMenu: MenuEntry[] = [
  {
    icon: BookOpen,
    title: "Blog",
    body: "Updates and announcements from the team.",
    to: "/blog",
  },
  {
    icon: GraduationCap,
    title: "Guides",
    body: "Big ideas in payments, in plain English.",
    to: "/guides",
  },
  {
    icon: Play,
    title: "Video tutorials",
    body: "Quick walkthroughs of every feature.",
    to: "/video-tutorials",
  },
  {
    icon: Newspaper,
    title: "Decode Fintech",
    body: "Our weekly African fintech newsletter.",
    to: "/decode-fintech",
  },
];

export const developerMenu: MenuEntry[] = [
  {
    icon: Compass,
    title: "Overview",
    body: "What the API does and how it is put together.",
    to: "/developers",
  },
  {
    icon: BookOpen,
    title: "Documentation",
    body: "Quickstart, core concepts and the API reference.",
    to: "/docs",
  },
  {
    icon: Blocks,
    title: "Integration",
    body: "Checkout, popup, plugins and official SDKs.",
    to: "/integration",
  },
  {
    icon: Activity,
    title: "Status page",
    body: "Live uptime and incident history.",
    to: "/status",
  },
];

export const supportMenu: MenuEntry[] = [
  {
    icon: LifeBuoy,
    title: "Quick help",
    body: "Answers to the questions we are asked most.",
    to: "/help",
  },
  {
    icon: Headset,
    title: "Contact us",
    body: "Support, sales, press or fraud — pick a team.",
    to: "/contact",
  },
  {
    icon: SearchCheck,
    title: "Why was I debited?",
    body: "Find the business behind a charge on your statement.",
    to: "/lookup",
  },
];
