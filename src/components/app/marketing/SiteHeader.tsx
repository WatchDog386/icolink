import { Link, useNavigate } from "@tanstack/react-router";
import { Check, ChevronDown, Globe, Menu, BookOpen, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { LogoMark } from "@/components/app/Logo";
import { ActionPill } from "@/components/app/marketing/fx";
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
  supportMenu,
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

const mobileNavLinks: { label: string; to: string }[] = [
  { label: "Why TrioPay", to: "/why" },
  { label: "Customers", to: "/customers" },
  { label: "Learn", to: "/learn" },
  { label: "Pricing", to: "/pricing" },
];

/**
 * The white card every dropdown is drawn on, after tesla.com's menus: near-square
 * corners, a soft diffuse shadow in place of a border, and quiet gray copy.
 */
const panelCard =
  "rounded-[4px] bg-white p-2 text-gray-900 shadow-[0_12px_40px_-12px_rgb(17_24_39/0.22)] ring-1 ring-gray-900/[0.06]";

/** tesla.com's menu easing: a quick start that settles slowly. */
const teslaEase = "ease-[cubic-bezier(0.5,0,0,0.75)]";

/** Positioning shared by every dropdown: hidden until the group is hovered. */
const panelWrap = cn(
  "invisible absolute top-full translate-y-1 pt-2 opacity-0 transition-all duration-300 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100",
  teslaEase,
);

/**
 * Dropdown row: a thin-stroke icon beside the title and its one-line summary,
 * at tesla.com's menu sizes (14/20 medium title, 13/18 gray summary). The row
 * takes a faint gray wash on hover rather than changing colour.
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
    "group/row flex items-start gap-3.5 rounded-[4px] px-3 py-2.5 transition-colors duration-200 hover:bg-gray-900/[0.05]";
  const inner: ReactNode = (
    <>
      <Icon
        className="mt-[1px] size-5 shrink-0 text-gray-500 transition-colors group-hover/row:text-gray-900"
        strokeWidth={1.5}
      />
      <span className="min-w-0">
        <span className="block text-[14px] font-medium leading-[20px] text-gray-900">{title}</span>
        <span className="mt-[2px] block text-[13px] leading-[18px] text-gray-500">{body}</span>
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
      {/* While a dropdown is open the page below the bar dims and blurs, as on
          tesla.com, so the white card stands off whatever is underneath. It
          sits first so the panels paint over it, and lets the pointer through
          so moving onto a panel never closes it. */}
      <div
        aria-hidden
        className={cn(
          "pointer-events-none invisible absolute inset-x-0 top-full h-screen bg-gray-900/10 opacity-0 backdrop-blur-[6px] transition-all duration-300",
          "[header:has(.group:hover)_&]:visible [header:has(.group:hover)_&]:opacity-100",
          teslaEase,
        )}
      />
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
                {/* A hairline divider, not a filled panel, sets the stages
                    apart, as tesla.com does with its secondary links. */}
                <div className="border-l border-gray-900/[0.08] py-1 pl-4">
                  <p className="px-3 pb-1 pt-2 text-[12px] font-medium leading-[16px] text-gray-500">
                    Your growth stage
                  </p>
                  {growthStages.map((s) => (
                    <Link
                      key={s.label}
                      to={s.to}
                      hash={s.hash}
                      className="flex items-center gap-2.5 rounded-[4px] px-3 py-2 text-[14px] font-medium leading-[20px] text-gray-900 transition-colors duration-200 hover:bg-gray-900/[0.05]"
                    >
                      <s.icon className="size-4 text-gray-500" strokeWidth={1.5} /> {s.label}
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
          {/* The site's action pill, in the sign-up green (cta) rather than
              terracotta, matching the homepage hero's button. */}
          <ActionPill
            to="/register"
            className="ml-3 hidden bg-cta hover:bg-cta-hover sm:inline-flex"
          >
            Create free account
          </ActionPill>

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
                give way to the card's own. */}
            <DropdownMenuContent
              align="end"
              sideOffset={8}
              className="marketing-type w-[220px] border-0 bg-transparent p-0 shadow-none"
            >
              <div className={panelCard}>
                {countries.map((c) => (
                  <DropdownMenuItem
                    key={c.name}
                    onSelect={() => pickCountry(c.code)}
                    className="cursor-pointer gap-3 rounded-[4px] px-3 py-2.5 text-[14px] font-medium text-gray-900 focus:bg-gray-900/[0.05] focus:text-gray-900 [&>svg]:size-auto"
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
              className="rounded-full bg-cta py-3.5 text-center text-sm font-bold text-white shadow-[0_6px_18px_rgb(0_184_122/0.3)] hover:bg-cta-hover"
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
