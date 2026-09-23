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
];

function Flag({ code, className }: { code: string; className?: string }) {
  return (
    <img
      src={`https://flagcdn.com/w40/${code}.png`}
      srcSet={`https://flagcdn.com/w80/${code}.png 2x`}
      alt=""
      width={20}
      height={15}
      loading="lazy"
      className={cn("h-[15px] w-5 shrink-0 rounded-[3px] object-cover", className)}
    />
  );
}

const learnMenu: { icon: typeof BookOpen; title: string; body: string; to: string }[] = [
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

const developerMenu: { icon: typeof Rocket; title: string; body: string; to: string }[] = [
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

const supportMenu: { icon: typeof Rocket; title: string; body: string; to: string }[] = [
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

/**
 * Dropdown row link. Params are applied conditionally because the project runs
 * with exactOptionalPropertyTypes, so passing an explicit undefined to Link's
 * optional params prop is a type error.
 */
function MenuLink({
  to,
  params,
  children,
}: {
  to: string;
  params?: Record<string, string> | undefined;
  children: ReactNode;
}) {
  const cls = "flex gap-3 rounded-xl p-3 transition-colors hover:bg-gray-50";
  return params ? (
    <Link to={to} params={params} className={cls}>
      {children}
    </Link>
  ) : (
    <Link to={to} className={cls}>
      {children}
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
  const actionItem = cn(
    "hidden whitespace-nowrap rounded-full px-2.5 py-2 text-[17px] font-semibold transition-colors sm:inline 2xl:px-3.5",
    dark ? "text-white hover:bg-white/10" : "text-gray-900 hover:bg-gray-900/[0.05]",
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
      {/* Wider than the page-container content column, as on paystack.com:
          their header bar runs 48px from each edge (16px on small screens)
          and stops growing at 1680px. TopBanner uses the same gutter. */}
      <div className="mx-auto flex h-20 w-full max-w-[1680px] items-center gap-2 px-[16px] lg:px-[48px]">
        <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label="TrioPay home">
          <LogoMark className="h-16" />
          <span className="font-black text-3xl leading-none tracking-tight">
            <span className={dark ? "text-white" : "text-gray-900"}>Trio</span>
            <span className="text-brand">Pay</span>
          </span>
        </Link>

        <nav
          className={cn(
            "ml-auto hidden items-center gap-1 text-[17px] font-normal xl:flex",
            dark ? "text-white" : "text-gray-900",
          )}
        >
          <div className="group relative">
            <button className={cn("flex items-center gap-1", navItem)}>
              Why TrioPay{" "}
              <ChevronDown className="size-3.5 transition-transform group-hover:rotate-180" />
            </button>
            <div className="invisible absolute left-0 top-full w-[560px] translate-y-2 pt-2 opacity-0 transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
              <div className="grid grid-cols-2 gap-1 rounded-2xl bg-white p-3 shadow-float ring-1 ring-gray-900/[0.07]">
                <div>
                  {whyMenu.map((m) => (
                    <MenuLink key={m.title} to={m.to} params={m.params}>
                      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-brand/10 text-brand-ink">
                        <m.icon className="size-5" />
                      </span>
                      <span>
                        <span className="block text-sm font-bold text-gray-900">{m.title}</span>
                        <span className="mt-0.5 block text-xs leading-snug text-gray-500">
                          {m.body}
                        </span>
                      </span>
                    </MenuLink>
                  ))}
                </div>
                <div className="rounded-lg bg-gray-50 p-4">
                  <p className="px-1 text-xs font-bold uppercase tracking-wide text-gray-500">
                    Your growth stage
                  </p>
                  {growthStages.map((s) => (
                    <Link
                      key={s.label}
                      to={s.to}
                      hash={s.hash}
                      className="mt-1 flex items-center gap-2.5 rounded-lg px-2 py-2 text-sm font-semibold text-gray-900 transition-colors hover:bg-white hover:shadow-sm"
                    >
                      <s.icon className="size-4 text-brand" /> {s.label}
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
              Learn <ChevronDown className="size-3.5 transition-transform group-hover:rotate-180" />
            </Link>
            <div className="invisible absolute left-0 top-full w-[340px] translate-y-2 pt-2 opacity-0 transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
              <div className="rounded-2xl bg-white p-2 shadow-float ring-1 ring-gray-900/[0.07]">
                {learnMenu.map((m) => (
                  <Link
                    key={m.title}
                    to={m.to}
                    className="flex gap-3 rounded-xl p-3 transition-colors hover:bg-gray-50"
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-sky-100 text-sky-600">
                      <m.icon className="size-5" />
                    </span>
                    <span>
                      <span className="block text-sm font-bold text-gray-900">{m.title}</span>
                      <span className="mt-0.5 block text-xs leading-snug text-gray-500">
                        {m.body}
                      </span>
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <Link to="/pricing" className={navItem}>
            Pricing
          </Link>
        </nav>

        {/* `ml-auto` keeps these pinned right below xl, where the nav (which
            carries the auto margin at xl and up) is hidden. */}
        <div className="ml-auto flex items-center gap-1 xl:ml-4">
          {/* Anchored to its right edge: this sits close to the viewport edge,
              so a left-anchored panel would overflow the page. */}
          <div className="group relative hidden sm:block">
            <Link to="/developers" className={cn("flex items-center gap-1", actionItem, "sm:flex")}>
              Developers
              <ChevronDown className="size-3.5 transition-transform group-hover:rotate-180" />
            </Link>
            <div className="invisible absolute right-0 top-full w-[340px] translate-y-2 pt-2 opacity-0 transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
              <div className="rounded-2xl bg-white p-2 shadow-float ring-1 ring-gray-900/[0.07]">
                {developerMenu.map((m) => (
                  <Link
                    key={m.title}
                    to={m.to}
                    className="flex gap-3 rounded-xl p-3 transition-colors hover:bg-gray-50"
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-brand/10 text-brand-ink">
                      <m.icon className="size-5" />
                    </span>
                    <span>
                      <span className="block text-sm font-bold text-gray-900">{m.title}</span>
                      <span className="mt-0.5 block text-xs leading-snug text-gray-500">
                        {m.body}
                      </span>
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
          {/* Support sits beside Login, anchored right like the Developers panel. */}
          <div className="group relative hidden sm:block">
            <Link to="/help" className={cn("flex items-center gap-1", actionItem, "sm:flex")}>
              Support
              <ChevronDown className="size-3.5 transition-transform group-hover:rotate-180" />
            </Link>
            <div className="invisible absolute right-0 top-full w-[340px] translate-y-2 pt-2 opacity-0 transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
              <div className="rounded-2xl bg-white p-2 shadow-float ring-1 ring-gray-900/[0.07]">
                {supportMenu.map((m) => (
                  <Link
                    key={m.title}
                    to={m.to}
                    className="flex gap-3 rounded-xl p-3 transition-colors hover:bg-gray-50"
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-brand/10 text-brand-ink">
                      <m.icon className="size-5" />
                    </span>
                    <span>
                      <span className="block text-sm font-bold text-gray-900">{m.title}</span>
                      <span className="mt-0.5 block text-xs leading-snug text-gray-500">
                        {m.body}
                      </span>
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
          <Link to="/login" className={actionItem}>
            Login
          </Link>
          <Link
            to="/register"
            className="ml-3 hidden items-center gap-1.5 whitespace-nowrap rounded bg-[#1fc341] px-8 py-2.5 text-[13px] font-medium uppercase text-white transition-colors duration-200 hover:bg-[#1aab39] sm:inline-flex"
          >
            Create free account
          </Link>

          {/* Right-anchored like the Developers panel: this sits against the
              viewport edge, so a left-anchored dropdown would overflow. */}
          <div className="group relative ml-2 hidden sm:block">
            <button
              className={cn(
                "flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-2 transition-colors",
                dark ? "text-white hover:bg-white/10" : "text-gray-900 hover:bg-gray-900/[0.05]",
              )}
              aria-label="Choose your country"
            >
              <Flag code={countries[0]?.code ?? "ke"} />
              <ChevronDown className="size-3.5 transition-transform group-hover:rotate-180" />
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
              "grid gap-1 text-base font-normal",
              dark ? "text-white" : "text-gray-900",
            )}
          >
            {mobileNavLinks.map((l) => (
              <Link
                key={l.label}
                to={l.to}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "rounded-lg px-3 py-2.5 transition-colors",
                  dark ? "hover:bg-white/10" : "hover:bg-gray-100",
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
                  dark ? "hover:bg-white/10" : "hover:bg-gray-100",
                )}
              >
                <m.icon className={cn("size-4", dark ? "text-brand-soft" : "text-brand-ink")} />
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
                  dark ? "hover:bg-white/10" : "hover:bg-gray-100",
                )}
              >
                <m.icon className={cn("size-4", dark ? "text-brand-soft" : "text-brand-ink")} />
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
