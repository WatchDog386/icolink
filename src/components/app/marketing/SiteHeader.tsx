import { Link, useNavigate } from "@tanstack/react-router";
import {
  Headset,
  Check,
  ChevronDown,
  Globe,
  LifeBuoy,
  Menu,
  SearchCheck,
  BookOpen,
  X,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { LogoMark } from "@/components/app/Logo";
import { GreenPill } from "@/components/app/marketing/fx";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  developerMenu,
  growthStages,
  learnMenu,
  type MenuEntry,
  whyMenu,
} from "@/components/app/marketing/siteNav";
import { cn } from "@/lib/utils";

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

const COUNTRY_KEY = "triopay:country";

/**
 * The visitor's country, remembered in this browser. It starts on Kenya for
 * the server render and first paint, then takes the stored pick after mount,
 * so hydration never disagrees with the server.
 */
function useCountry() {
  const [code, setCode] = useState("ke");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(COUNTRY_KEY);
      if (saved !== null && countries.some((c) => c.code === saved)) setCode(saved);
    } catch {
      // Storage can be blocked (private windows, strict settings): stay on Kenya.
    }
  }, []);

  const choose = (next: string) => {
    setCode(next);
    try {
      localStorage.setItem(COUNTRY_KEY, next);
    } catch {
      // Not remembered for next visit, but the header still shows the pick.
    }
  };

  return [code, choose] as const;
}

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
 * The slate card every dropdown is drawn on, with white copy and gold
 * accents. Type is the site's Poppins at forex.com's mega-menu sizes.
 */
const panelCard =
  "rounded-[2px] bg-edb-slate p-2 text-white shadow-[0_24px_48px_-16px_rgb(0_0_0/0.45)] ring-1 ring-white/10";

/** Positioning shared by every dropdown: hidden until the group is hovered. */
const panelWrap =
  "invisible absolute top-full translate-y-2 pt-2 opacity-0 transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100";

/**
 * Dropdown row: a square icon tile beside the title and its one-line summary,
 * sized like forex.com's mega-menu links (16/22 title, 14/20 summary). The
 * title turns gold on hover.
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
        <span className="block text-[16px] font-medium leading-[22px] text-white transition-colors group-hover/row:text-edb-gold">
          {title}
        </span>
        <span className="mt-[4px] block text-[14px] leading-[20px] text-white/80">{body}</span>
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
  const [country, setCountry] = useCountry();
  const navigate = useNavigate();
  const countryName = countries.find((c) => c.code === country)?.name ?? "Kenya";

  // "Other" is a market we are not live in yet, so it leads to the page that
  // takes an email for when we launch there.
  const pickCountry = (code: string) => {
    setCountry(code);
    if (!code) {
      setMobileOpen(false);
      void navigate({ to: "/coming-soon" });
    }
  };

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
  // Same size and weight as the main nav: forex.com's 14px header links.
  const actionItem = cn(
    "hidden whitespace-nowrap rounded-full px-2.5 py-2 text-[14px] font-normal transition-colors sm:inline 2xl:px-3.5",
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
            only nav items that live on the right, in the group below. Set at
            forex.com's header size: 14px regular, gray-700. */}
        <nav
          className={cn(
            "hidden items-center gap-1 text-[14px] font-normal xl:ml-4 xl:flex 2xl:ml-10",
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
                      className="mt-1 flex items-center gap-2.5 rounded-[2px] px-2 py-2 text-[14px] leading-[20px] text-white transition-colors hover:bg-white/10 hover:text-edb-gold"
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

          {/* Opens on click rather than hover so it works on touch screens
              and from the keyboard. Right-aligned because it sits against the
              viewport edge. The flag alone carries the control — no chevron.
              Not modal: a modal menu locks page scroll, which nudges the
              sticky bar sideways as the scrollbar goes. */}
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className={cn(
                  "ml-2 hidden items-center rounded-full px-2 py-2 transition-colors sm:flex",
                  dark ? "hover:bg-white/10" : "hover:bg-gray-900/[0.05]",
                )}
                aria-label={`Country: ${countryName}. Change country`}
              >
                <Flag code={country} className={dark ? "text-white" : "text-gray-700"} />
              </button>
            </DropdownMenuTrigger>
            {/* The menu portals out of the marketing layout, so it restates
                the site's type. The card is drawn inside the content rather
                than on it, because the content's default shadow would not
                give way to the custom shadow-float. */}
            <DropdownMenuContent
              align="end"
              sideOffset={8}
              className="marketing-type w-[220px] border-0 bg-transparent p-0 shadow-none"
            >
              <div className="rounded-2xl bg-white p-2 shadow-float ring-1 ring-gray-900/[0.07]">
                {countries.map((c) => (
                  <DropdownMenuItem
                    key={c.name}
                    onSelect={() => pickCountry(c.code)}
                    className="cursor-pointer gap-3 rounded-xl px-3 py-2.5 font-semibold text-gray-900 focus:bg-gray-50 focus:text-gray-900 [&>svg]:size-auto"
                  >
                    <Flag code={c.code} />
                    {c.name}
                    {c.code === country ? (
                      <Check className="ml-auto size-4 text-brand-ink" strokeWidth={2.5} />
                    ) : null}
                  </DropdownMenuItem>
                ))}
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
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

            {/* The flag picker in the bar is hidden on phones, so it lives here
                below sm. The menu stays open on a pick so the choice shows. */}
            <div className="sm:hidden">
              <p
                className={cn(
                  "mt-3 px-3 pb-1 text-[11px] font-bold uppercase tracking-[0.14em]",
                  dark ? "text-white/40" : "text-gray-400",
                )}
              >
                Country
              </p>
              <div className="grid grid-cols-2 gap-1">
                {countries.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => pickCountry(c.code)}
                    aria-pressed={c.code === country}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-semibold transition-colors",
                      c.code === country
                        ? dark
                          ? "bg-white/10 text-white"
                          : "bg-gray-100 text-gray-900"
                        : dark
                          ? "hover:bg-white/10 hover:text-white"
                          : "hover:bg-gray-100 hover:text-gray-900",
                    )}
                  >
                    <Flag code={c.code} />
                    {c.name}
                  </button>
                ))}
              </div>
            </div>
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
