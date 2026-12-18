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

/** Company contact links used by the utility strip. */
export const socialLinks: { label: string; href: string; icon: typeof Facebook }[] = [
  { label: "Facebook", href: "https://icolinktechnologiesltd.co.ke", icon: Facebook },
  { label: "X", href: "https://icolinktechnologiesltd.co.ke", icon: Twitter },
  { label: "LinkedIn", href: "https://icolinktechnologiesltd.co.ke", icon: Linkedin },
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
    title: "About ICOLINK",
    body: "Learn about our internet and connectivity services.",
    to: "/about",
  },
  {
    icon: Play,
    title: "Our services",
    body: "Home internet, business internet, installation and CCTV.",
    to: "/customers",
  },
];

/**
 * `hash` targets the section ids rendered by _marketing.customers.tsx.
 */
export const growthStages: { icon: typeof Store; label: string; to: string; hash: string }[] = [
  { icon: Store, label: "Home internet", to: "/customers", hash: "entrepreneurs" },
  { icon: Rocket, label: "Business internet", to: "/customers", hash: "startups" },
  { icon: Building2, label: "Internet installation", to: "/customers", hash: "corporates" },
  { icon: Globe, label: "CCTV installation", to: "/customers", hash: "global" },
];

export const learnMenu: MenuEntry[] = [
  {
    icon: BookOpen,
    title: "Internet packages",
    body: "Explore monthly plans by service area.",
    to: "/pricing",
  },
  {
    icon: GraduationCap,
    title: "Projects",
    body: "See ICOLINK installation and connectivity work.",
    to: "/",
  },
  {
    icon: Play,
    title: "Service areas",
    body: "Check package options for your area.",
    to: "/pricing",
  },
  {
    icon: Newspaper,
    title: "Contact ICOLINK",
    body: "Ask about availability, installation and packages.",
    to: "/contact",
  },
];

export const developerMenu: MenuEntry[] = [
  {
    icon: Compass,
    title: "Home internet",
    body: "Internet packages for households and everyday use.",
    to: "/customers",
  },
  {
    icon: BookOpen,
    title: "Business internet",
    body: "Connectivity for businesses that rely on internet access.",
    to: "/customers",
  },
  {
    icon: Blocks,
    title: "Internet installation",
    body: "Contact ICOLINK to ask about installation availability.",
    to: "/contact",
  },
  {
    icon: Activity,
    title: "CCTV installation",
    body: "CCTV installation solutions for homes and businesses.",
    to: "/customers",
  },
];

export const supportMenu: MenuEntry[] = [
  {
    icon: LifeBuoy,
    title: "Internet packages",
    body: "See the monthly plans listed for each service area.",
    to: "/pricing",
  },
  {
    icon: Headset,
    title: "Contact ICOLINK",
    body: "Call, email or message us about our services.",
    to: "/contact",
  },
  {
    icon: SearchCheck,
    title: "Check availability",
    body: "Ask whether ICOLINK service is available in your area.",
    to: "/contact",
  },
];
