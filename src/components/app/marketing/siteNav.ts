import {
  Activity,
  Blocks,
  BookOpen,
  Building2,
  Compass,
  Globe,
  GraduationCap,
  Newspaper,
  Play,
  Rocket,
  Store,
} from "lucide-react";

/*
 * The site header's dropdown menus that pages repeat as tiles across the top
 * of their heroes. Kept out of SiteHeader.tsx so the header and those pages
 * read one list and never drift apart.
 */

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
 * `hash` targets the section ids rendered by _marketing.customers.tsx, which
 * also uses this list for the tiles across its hero.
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

/** A dropdown menu as hero tiles, marking the page at `current` as the current tile. */
export function menuTiles(menu: MenuEntry[], current: string) {
  return menu.map((m) => ({ icon: m.icon, label: m.title, to: m.to, current: m.to === current }));
}
