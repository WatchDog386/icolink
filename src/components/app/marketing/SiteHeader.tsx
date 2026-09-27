import { Link } from "@tanstack/react-router";
import {
  Activity,
  Headset,
  Blocks,
  Building2,
  ChevronDown,
  Compass,
  Globe,
  GraduationCap,
  LifeBuoy,
  Menu,
  Newspaper,
  Play,
  Rocket,
  SearchCheck,
  Store,
  BookOpen,
  X,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { LogoMark } from "@/components/app/Logo";
import { GreenPill } from "@/components/app/marketing/fx";
import { cn } from "@/lib/utils";

const whyMenu: {
  icon: typeof Rocket;
  title: string;
  body: string;
  to: string;
  params?: Record<string, string>;
}[] = [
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

/** `hash` targets the section ids rendered by _marketing.customers.tsx. */
const growthStages: { icon: typeof Store; label: string; to: string; hash: string }[] = [
  { icon: Store, label: "For entrepreneurs", to: "/customers", hash: "entrepreneurs" },
  { icon: Rocket, label: "For startups", to: "/customers", hash: "entrepreneurs" },
  { icon: Building2, label: "For corporates", to: "/customers", hash: "corporates" },
  { icon: Globe, label: "For global brands", to: "/customers", hash: "corporates" },
];

/** `hash` targets the section ids rendered by _marketing.learn.tsx. */
/*
 * Markets we quote prices in. The reference parks this at the far right of the
 * bar, past the sign-up button, as a flag with a dropdown.
 *
 * Flags come from images rather than emoji: Windows ships no flag-emoji font,
 * so a regional-indicator pair renders as the bare letters ("KE") in every
 * browser on that platform.
 */
const countries = [
  { name: "Kenya", code: "ke" },
  { name: "Uganda", code: "ug" },
  { name: "Tanzania", code: "tz" },
  { name: "Rwanda", code: "rw" },
  { name: "Nigeria", code: "ng" },
  { name: "Ghana", code: "gh" },
  { name: "South Africa", code: "za" },
  { name: "Other", code: "" },
];

function Flag({ code, className }: { code: string; className?: string }) {
  // "Other" has no flag, so it gets a globe at the same footprint.
  if (!code) {
    return (
      <Globe
        className={cn("size-[22px] shrink-0 text-current", className)}
        strokeWidth={1.8}
        aria-hidden
      />
    );
  }
  return (
    <img
      src={`https://flagcdn.com/w40/${code}.png`}
      srcSet={`https://flagcdn.com/w80/${code}.png 2x`}
      alt=""
      width={28}
      height={21}
      loading="lazy"
      className={cn("h-[21px] w-7 shrink-0 rounded-[3px] object-cover", className)}
    />
  );
}

type MenuEntry = {
  icon: typeof BookOpen;
  title: string;
  body: string;
  to: string;
};

const learnMenu: MenuEntry[] = [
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

const developerMenu: MenuEntry[] = [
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

const supportMenu: MenuEntry[] = [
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

const mobileNavLinks: { label: string; to: string }[] = [
  { label: "Why TrioPay", to: "/why" },
  { label: "Customers", to: "/customers" },
  { label: "Learn", to: "/learn" },
  { label: "Pricing", to: "/pricing" },
];

/** The white, square-cornered card every dropdown is drawn on. */
/**
 * The slate card every dropdown is drawn on, in the type and colours of the
 * homepage's "See why growing businesses trust TrioPay" blade: Roboto
 * (edb-type), light white copy, gold accents.
 */
const panelCard =
  "edb-type rounded-[2px] bg-edb-slate p-2 text-white shadow-[0_24px_48px_-16px_rgb(0_0_0/0.45)] ring-1 ring-white/10";

/** Positioning shared by every dropdown: hidden until the group is hovered. */
const panelWrap =
  "invisible absolute top-full translate-y-2 pt-2 opacity-0 transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100";

/**
 * Dropdown row: a square icon tile beside the title and its one-line summary,
 * sized like the blade's columns (20px light title, 16px light body). The
 * title turns gold on hover, the blade's link colour.
 *
 * Params are applied conditionally because the project runs with
 * exactOptionalPropertyTypes, so passing an explicit undefined to Link's
 * optional params prop is a type error.
 */
function MenuRow({
  to,
  params,
  icon: Icon,
  title,
  body,
}: {
  to: string;
  params?: Record<string, string> | undefined;
  icon: typeof BookOpen;
  title: string;
  body: string;
}) {
  const cls =
    "group/row flex items-start gap-3 rounded-[2px] p-3 transition-colors hover:bg-white/[0.07]";
  const inner: ReactNode = (
    <>
      <span className="mt-[2px] grid size-10 shrink-0 place-items-center rounded-[2px] bg-edb-navy text-edb-gold">
        <Icon className="size-5" strokeWidth={1.8} />
      </span>
      <span className="min-w-0">
        <span className="block text-[20px] font-light leading-[28px] text-white transition-colors group-hover/row:text-edb-gold">
          {title}
        </span>
        <span className="mt-[4px] block text-[16px] font-light leading-[1.5] text-white">
          {body}
        </span>
      </span>
    </>
  );
  return params ? (
    <Link to={to} params={params} className={cls}>
      {inner}
    </Link>
  ) : (
    <Link to={to} className={cls}>
      {inner}
    </Link>
  );
}

/**
 * Site header.
 *
 * `dark` gives the bar the same ink navy as an ink PageHero so the two read as
 * one continuous surface. There is no static bottom border for the same
 * reason: a hairline only appears once the page has scrolled, to separate the
 * bar from content passing underneath it.
 */
export function SiteHeader({ dark = false }: { dark?: boolean | undefined }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navItem = cn(
    "whitespace-nowrap rounded-lg px-2.5 py-2 transition-colors 2xl:px-3.5",
    dark ? "hover:bg-white/10 hover:text-white" : "hover:bg-gray-100 hover:text-gray-900",
  );
  // Same weight and colour as Login / Sign Up in the TopBanner strip above.
  const actionItem = cn(
    "hidden whitespace-nowrap rounded-full px-2.5 py-2 text-[17px] font-semibold transition-colors sm:inline 2xl:px-3.5",
    dark
      ? "text-white/85 hover:bg-white/10 hover:text-white"
      : "text-gray-700 hover:bg-gray-900/[0.05] hover:text-gray-900",
  );

  return (
    <header
      className={cn(
        "sticky top-0 z-50 transition-shadow duration-200",
        dark ? "bg-ink" : "bg-white",
        scrolled &&
          (dark ? "shadow-[0_1px_0_rgb(255_255_255/0.12)]" : "shadow-[0_1px_0_rgb(17_24_39/0.08)]"),
      )}
    >
      {/* Wider than the page-container content column: the bar keeps the 48px
          left gutter that TopBanner and the hero share, but the right gutter is
          narrow so the country picker and the sign-up button sit against the
          edge of the screen. */}
      <div className="mx-auto flex h-20 w-full max-w-[1680px] items-center gap-2 pl-[16px] pr-[4px] lg:pl-[48px] lg:pr-[8px]">
        <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label="TrioPay home">
          <LogoMark className="h-16" />
          {/* Hero's Poppins, a step down from its scale and set bold. It holds at
              30px through xl, where the full nav leaves no room to grow, and
              takes the last step up at 2xl. */}
          <span className="text-[26px] font-normal leading-[1.2] tracking-tight">
            <span className={dark ? "text-white" : "text-gray-900"}>Trio</span>
            <span className="text-brand">Pay</span>
          </span>
        </Link>

        {/* Sits directly beside the logo. Developers, Support and Login are the
            only nav items that live on the right, in the group below. Set like
            Login / Sign Up in the TopBanner: 17px semibold, gray-700. */}
        <nav
          className={cn(
            "hidden items-center gap-1 text-[17px] font-semibold xl:ml-4 xl:flex 2xl:ml-10",
            dark ? "text-white/85" : "text-gray-700",
          )}
        >
          <div className="group relative">
            <button className={cn("flex items-center gap-1", navItem)}>
              Why TrioPay{" "}
              <ChevronDown
                className="size-4 transition-transform group-hover:rotate-180"
                strokeWidth={3}
              />
            </button>
            <div className={cn(panelWrap, "left-0 w-[680px]")}>
              <div className={cn(panelCard, "grid grid-cols-2 gap-2")}>
                <div>
                  {whyMenu.map((m) => (
                    <MenuRow
                      key={m.title}
                      to={m.to}
                      params={m.params}
                      icon={m.icon}
                      title={m.title}
                      body={m.body}
                    />
                  ))}
                </div>
                {/* The blade's navy, as on its docs bar, with gold for the
                    heading and icons. */}
                <div className="rounded-[2px] bg-edb-navy p-4">
                  <p className="px-1 text-[13px] font-semibold uppercase tracking-wide text-edb-gold">
                    Your growth stage
                  </p>
                  {growthStages.map((s) => (
                    <Link
                      key={s.label}
                      to={s.to}
                      hash={s.hash}
                      className="mt-1 flex items-center gap-2.5 rounded-[2px] px-2 py-2 text-[16px] font-light text-white transition-colors hover:bg-white/10 hover:text-edb-gold"
                    >
                      <s.icon className="size-4 text-edb-gold" /> {s.label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <Link to="/customers" className={navItem}>
            Customers
          </Link>

          <div className="group relative">
            <Link to="/learn" className={cn("flex items-center gap-1", navItem)}>
              Learn{" "}
              <ChevronDown
                className="size-4 transition-transform group-hover:rotate-180"
                strokeWidth={3}
              />
            </Link>
            <div className={cn(panelWrap, "left-0 w-[420px]")}>
              <div className={panelCard}>
                {learnMenu.map((m) => (
                  <MenuRow key={m.title} to={m.to} icon={m.icon} title={m.title} body={m.body} />
                ))}
              </div>
            </div>
          </div>

          <Link to="/pricing" className={navItem}>
            Pricing
          </Link>
        </nav>

        {/* `ml-auto` pins this whole group right at every width, leaving the
            main nav beside the logo. */}
        <div className="ml-auto flex items-center gap-1">
          {/* Anchored to its right edge: this sits close to the viewport edge,
              so a left-anchored panel would overflow the page. */}
          <div className="group relative hidden sm:block">
            <Link to="/developers" className={cn("flex items-center gap-1", actionItem, "sm:flex")}>
              Developers
              <ChevronDown
                className="size-4 transition-transform group-hover:rotate-180"
                strokeWidth={3}
              />
            </Link>
            <div className={cn(panelWrap, "right-0 w-[420px]")}>
              <div className={panelCard}>
                {developerMenu.map((m) => (
                  <MenuRow key={m.title} to={m.to} icon={m.icon} title={m.title} body={m.body} />
                ))}
              </div>
            </div>
          </div>
          {/* Support sits beside Login, anchored right like the Developers panel. */}
          <div className="group relative hidden sm:block">
            <Link to="/help" className={cn("flex items-center gap-1", actionItem, "sm:flex")}>
              Support
              <ChevronDown
                className="size-4 transition-transform group-hover:rotate-180"
                strokeWidth={3}
              />
            </Link>
            <div className={cn(panelWrap, "right-0 w-[420px]")}>
              <div className={panelCard}>
                {supportMenu.map((m) => (
                  <MenuRow key={m.title} to={m.to} icon={m.icon} title={m.title} body={m.body} />
                ))}
              </div>
            </div>
          </div>
          <Link to="/login" preload={false} className={actionItem}>
            Login
          </Link>
          {/* Same pill as the "Pricing that moves your business forward"
              section, so the site has one green action button. */}
          <GreenPill to="/register" className="ml-3 hidden sm:inline-flex">
            Create free account
          </GreenPill>

          {/* Right-anchored like the Developers panel: this sits against the
              viewport edge, so a left-anchored dropdown would overflow. The
              flag alone carries the control — no chevron. */}
          <div className="group relative ml-2 hidden sm:block">
            <button
              className={cn(
                "flex items-center rounded-full px-2 py-2 transition-colors",
                dark ? "hover:bg-white/10" : "hover:bg-gray-900/[0.05]",
              )}
              aria-label="Choose your country"
            >
              <Flag code={countries[0]?.code ?? "ke"} />
            </button>
            <div className="invisible absolute right-0 top-full w-[220px] translate-y-2 pt-2 opacity-0 transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
              <div className="rounded-2xl bg-white p-2 shadow-float ring-1 ring-gray-900/[0.07]">
                {countries.map((c) => (
                  <button
                    key={c.name}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-gray-900 transition-colors hover:bg-gray-50"
                  >
                    <Flag code={c.code} />
                    {c.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <button
            className={cn(
              "grid size-10 place-items-center rounded-lg ring-1 xl:hidden",
              dark ? "text-white ring-white/20" : "text-gray-700 ring-gray-900/12",
            )}
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div
          className={cn(
            "border-t px-[16px] pb-6 pt-3 xl:hidden",
            dark ? "border-white/10 bg-ink" : "border-gray-100 bg-white",
          )}
        >
          <nav
            className={cn(
              "grid gap-1 text-base font-semibold",
              dark ? "text-white/85" : "text-gray-700",
            )}
          >
            {mobileNavLinks.map((l) => (
              <Link
                key={l.label}
                to={l.to}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "rounded-lg px-3 py-2.5 transition-colors",
                  dark
                    ? "hover:bg-white/10 hover:text-white"
                    : "hover:bg-gray-100 hover:text-gray-900",
                )}
              >
                {l.label}
              </Link>
            ))}

            <p
              className={cn(
                "mt-3 px-3 pb-1 text-[11px] font-bold uppercase tracking-[0.14em]",
                dark ? "text-white/40" : "text-gray-400",
              )}
            >
              Developers
            </p>
            {developerMenu.map((m) => (
              <Link
                key={m.title}
                to={m.to}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors",
                  dark
                    ? "hover:bg-white/10 hover:text-white"
                    : "hover:bg-gray-100 hover:text-gray-900",
                )}
              >
                <m.icon className={cn("size-4", dark ? "text-white/50" : "text-gray-400")} />
                {m.title}
              </Link>
            ))}

            <p
              className={cn(
                "mt-3 px-3 pb-1 text-[11px] font-bold uppercase tracking-[0.14em]",
                dark ? "text-white/40" : "text-gray-400",
              )}
            >
              Support
            </p>
            {supportMenu.map((m) => (
              <Link
                key={m.title}
                to={m.to}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors",
                  dark
                    ? "hover:bg-white/10 hover:text-white"
                    : "hover:bg-gray-100 hover:text-gray-900",
                )}
              >
                <m.icon className={cn("size-4", dark ? "text-white/50" : "text-gray-400")} />
                {m.title}
              </Link>
            ))}
          </nav>
          <div className="mt-4 grid gap-2">
            <Link
              to="/register"
              onClick={() => setMobileOpen(false)}
              className="rounded-full bg-brand py-3.5 text-center text-sm font-bold text-white shadow-[0_6px_18px_rgb(0_184_122/0.3)]"
            >
              Create free account
            </Link>
            <Link
              to="/login"
              preload={false}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "rounded-full py-3.5 text-center text-sm font-bold ring-1",
                dark ? "text-white ring-white/20" : "text-gray-700 ring-gray-900/12",
              )}
            >
              Login
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
