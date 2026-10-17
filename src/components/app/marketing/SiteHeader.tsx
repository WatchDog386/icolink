import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Check, ChevronDown, Globe, Menu, BookOpen, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { LogoMark } from "@/components/app/Logo";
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

/*
 * Markets we quote prices in, picked from a flag at the far right of the bar.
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
  { label: "Pricing", to: "/pricing" },
  { label: "Learn", to: "/learn" },
];

/**
 * The card every dropdown is drawn on: generous corners, a deep soft shadow
 * in place of a border, and quiet gray copy.
 */
const panelCard =
  "rounded-2xl bg-white p-2 text-gray-900 shadow-[0_24px_60px_-20px_rgb(1_27_51/0.35)] ring-1 ring-gray-900/[0.06]";

/** Menu easing: a quick start that settles slowly. */
const menuEase = "ease-[cubic-bezier(0.5,0,0,0.75)]";

/** Positioning shared by every dropdown: hidden until the group is hovered or focused. */
const panelWrap = cn(
  "invisible absolute top-full z-10 translate-y-1 pt-2 opacity-0 transition-all duration-300 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100",
  menuEase,
);

/**
 * Dropdown row: the icon sits in a paper-coloured tile that turns green on
 * hover, beside the title and its one-line summary.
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
    "group/row flex items-start gap-3.5 rounded-xl px-3 py-2.5 transition-colors duration-200 hover:bg-paper";
  const inner: ReactNode = (
    <>
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-paper text-gray-600 transition-colors group-hover/row:bg-brand/12 group-hover/row:text-brand-ink">
        <Icon className="size-[18px]" strokeWidth={1.75} />
      </span>
      <span className="min-w-0">
        <span className="block text-[14px] font-semibold leading-[20px] text-gray-900">
          {title}
        </span>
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

/** Small uppercase label over a group of links in the mobile menu. */
function MobileLabel({ dark, children }: { dark: boolean; children: ReactNode }) {
  return (
    <p
      className={cn(
        "mt-4 px-3 pb-1 text-[11px] font-semibold uppercase tracking-[0.14em]",
        dark ? "text-white/40" : "text-gray-400",
      )}
    >
      {children}
    </p>
  );
}

export type HeaderTone = "light" | "paper" | "dark";

/**
 * Site header.
 *
 * `tone` matches the bar to the hero under it so the two read as one surface:
 * `paper` on the homepage, `dark` over an ink PageHero, `light` everywhere
 * else. There is no static bottom border for the same reason; once the page
 * scrolls the bar frosts over and takes a hairline to separate it from the
 * content passing underneath.
 *
 * On wide screens the bar is a three-column grid so the main nav sits in the
 * true centre whatever the widths of the logo and the actions either side.
 */
export function SiteHeader({ tone = "light" }: { tone?: HeaderTone | undefined }) {
  const dark = tone === "dark";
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

  // Nav links take a green bar underneath on hover, while their menu is open,
  // and on the page you are on (TanStack marks active links data-status).
  const navItem = cn(
    "relative flex items-center gap-1 whitespace-nowrap px-3 py-2 text-[14.5px] font-medium transition-colors 2xl:px-4",
    "after:absolute after:inset-x-3 after:bottom-0 after:h-[2px] after:origin-center after:scale-x-0 after:rounded-full after:bg-brand after:transition-transform after:duration-300 2xl:after:inset-x-4",
    "hover:after:scale-x-100 group-hover:after:scale-x-100 data-[status=active]:after:scale-x-100",
    dark
      ? "text-white/80 hover:text-white group-hover:text-white data-[status=active]:text-white"
      : "text-gray-700 hover:text-ink group-hover:text-ink data-[status=active]:text-ink",
  );
  const chevron = (
    <ChevronDown
      className="size-3.5 opacity-60 transition-transform duration-300 group-hover:rotate-180"
      strokeWidth={2.5}
    />
  );

  return (
    <header
      className={cn(
        "hero-type sticky top-0 z-50 transition-[background-color,box-shadow] duration-300",
        dark ? "bg-ink" : tone === "paper" ? "bg-paper" : "bg-white",
        scrolled &&
          (dark
            ? "shadow-[0_1px_0_rgb(255_255_255/0.12)]"
            : "bg-white/85 shadow-[0_1px_0_rgb(17_24_39/0.08)] backdrop-blur-md"),
      )}
    >
      {/* While a dropdown is open the page below the bar dims and blurs so
          the card stands off whatever is underneath. It sits first so the
          panels paint over it, and lets the pointer through so moving onto a
          panel never closes it. */}
      <div
        aria-hidden
        className={cn(
          "pointer-events-none invisible absolute inset-x-0 top-full h-screen bg-ink/10 opacity-0 backdrop-blur-[6px] transition-all duration-300",
          "[header:has(.group:hover)_&]:visible [header:has(.group:hover)_&]:opacity-100",
          menuEase,
        )}
      />
      <div className="page-container flex h-[72px] items-center gap-3 xl:grid xl:grid-cols-[1fr_auto_1fr]">
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2 justify-self-start"
          aria-label="TrioPay home"
        >
          <LogoMark className="h-10 sm:h-11" />
          <span className="font-display text-[22px] font-bold leading-none tracking-[-0.03em]">
            <span className={dark ? "text-white" : "text-ink"}>Trio</span>
            <span className="text-brand">Pay</span>
          </span>
        </Link>

        <nav className="hidden items-center xl:flex" aria-label="Main">
          <div className="group relative">
            <button type="button" className={navItem}>
              Why TrioPay {chevron}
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
                <div className="rounded-xl bg-paper p-2">
                  <p className="px-3 pb-1 pt-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-500">
                    Your growth stage
                  </p>
                  {growthStages.map((s) => (
                    <Link
                      key={s.label}
                      to={s.to}
                      hash={s.hash}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[14px] font-medium leading-[20px] text-gray-900 transition-colors duration-200 hover:bg-white"
                    >
                      <s.icon className="size-4 text-gray-500" strokeWidth={1.75} /> {s.label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <Link to="/customers" className={navItem}>
            Customers
          </Link>
          <Link to="/pricing" className={navItem}>
            Pricing
          </Link>

          <div className="group relative">
            <Link to="/developers" className={navItem}>
              Developers {chevron}
            </Link>
            <div className={cn(panelWrap, "left-1/2 w-[420px] -translate-x-1/2")}>
              <div className={panelCard}>
                {developerMenu.map((m) => (
                  <MenuRow key={m.title} to={m.to} icon={m.icon} title={m.title} body={m.body} />
                ))}
              </div>
            </div>
          </div>

          <div className="group relative">
            <Link to="/learn" className={navItem}>
              Learn {chevron}
            </Link>
            <div className={cn(panelWrap, "left-1/2 w-[420px] -translate-x-1/2")}>
              <div className={panelCard}>
                {learnMenu.map((m) => (
                  <MenuRow key={m.title} to={m.to} icon={m.icon} title={m.title} body={m.body} />
                ))}
              </div>
            </div>
          </div>

          <div className="group relative">
            <Link to="/help" className={navItem}>
              Support {chevron}
            </Link>
            <div className={cn(panelWrap, "right-0 w-[420px]")}>
              <div className={panelCard}>
                {supportMenu.map((m) => (
                  <MenuRow key={m.title} to={m.to} icon={m.icon} title={m.title} body={m.body} />
                ))}
              </div>
            </div>
          </div>
        </nav>

        <div className="ml-auto flex items-center gap-1.5 justify-self-end sm:gap-2">
          <Link
            to="/login"
            preload={false}
            className={cn(
              "hidden whitespace-nowrap rounded-full px-3.5 py-2 text-[14.5px] font-medium transition-colors sm:inline",
              dark
                ? "text-white/85 hover:bg-white/10 hover:text-white"
                : "text-gray-700 hover:bg-gray-900/[0.05] hover:text-ink",
            )}
          >
            Log in
          </Link>
          {/* The same ink pill with a green arrow as the hero's main action. */}
          <Link
            to="/register"
            className={cn(
              "group/cta inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full pl-4 pr-1.5 text-[14px] font-semibold transition-colors sm:h-11 sm:gap-2.5 sm:pl-5",
              dark
                ? "bg-white text-ink hover:bg-gray-100"
                : "bg-ink text-white hover:bg-ink-raised",
            )}
          >
            Get started
            <span className="grid size-7 place-items-center rounded-full bg-brand text-white transition-transform group-hover/cta:translate-x-0.5 sm:size-8">
              <ArrowRight className="size-3.5" strokeWidth={2.5} />
            </span>
          </Link>

          {/* Opens on click rather than hover so it works on touch screens
              and from the keyboard. Not modal: a modal menu locks page
              scroll, which nudges the sticky bar sideways as the scrollbar
              goes. */}
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className={cn(
                  "hidden items-center gap-1.5 rounded-full py-2 pl-2 pr-1.5 transition-colors sm:flex",
                  dark
                    ? "text-white/80 hover:bg-white/10"
                    : "text-gray-600 hover:bg-gray-900/[0.05]",
                )}
                aria-label={`Country: ${countryName}. Change country`}
              >
                <Flag code={country} className="h-[18px] w-6" />
                <ChevronDown className="size-3.5 opacity-60" strokeWidth={2.5} />
              </button>
            </DropdownMenuTrigger>
            {/* The menu portals out of the marketing layout, so it restates
                the header's type. The card is drawn inside the content rather
                than on it, because the content's default shadow would not
                give way to the card's own. */}
            <DropdownMenuContent
              align="end"
              sideOffset={10}
              className="marketing-type hero-type w-[220px] border-0 bg-transparent p-0 shadow-none"
            >
              <div className={panelCard}>
                {countries.map((c) => (
                  <DropdownMenuItem
                    key={c.name}
                    onSelect={() => pickCountry(c.code)}
                    className="cursor-pointer gap-3 rounded-xl px-3 py-2.5 text-[14px] font-medium text-gray-900 focus:bg-paper focus:text-gray-900 [&>svg]:size-auto"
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
            type="button"
            className={cn(
              "grid size-10 place-items-center rounded-full ring-1 transition-colors xl:hidden",
              dark
                ? "text-white ring-white/20 hover:bg-white/10"
                : "bg-white/60 text-gray-700 ring-gray-900/12 hover:bg-white",
            )}
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div
          className={cn(
            "max-h-[calc(100dvh-72px)] overflow-y-auto border-t pb-6 pt-3 xl:hidden",
            dark ? "border-white/10 bg-ink" : "border-gray-900/[0.06] bg-white",
          )}
        >
          <nav
            className={cn("page-container grid gap-0.5", dark ? "text-white/85" : "text-gray-800")}
            aria-label="Mobile"
          >
            {mobileNavLinks.map((l) => (
              <Link
                key={l.label}
                to={l.to}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "rounded-xl px-3 py-3 text-[17px] font-semibold tracking-[-0.01em] transition-colors",
                  dark ? "hover:bg-white/10 hover:text-white" : "hover:bg-paper hover:text-ink",
                )}
              >
                {l.label}
              </Link>
            ))}

            {(
              [
                ["Developers", developerMenu],
                ["Support", supportMenu],
              ] as const
            ).map(([label, items]) => (
              <div key={label}>
                <MobileLabel dark={dark}>{label}</MobileLabel>
                <div className="grid gap-0.5 sm:grid-cols-2">
                  {items.map((m) => (
                    <Link
                      key={m.title}
                      to={m.to}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-medium transition-colors",
                        dark
                          ? "hover:bg-white/10 hover:text-white"
                          : "hover:bg-paper hover:text-ink",
                      )}
                    >
                      <m.icon
                        className={cn("size-[18px]", dark ? "text-white/50" : "text-gray-400")}
                        strokeWidth={1.75}
                      />
                      {m.title}
                    </Link>
                  ))}
                </div>
              </div>
            ))}

            {/* The flag picker in the bar is hidden on phones, so it lives here
                below sm. The menu stays open on a pick so the choice shows. */}
            <div className="sm:hidden">
              <MobileLabel dark={dark}>Country</MobileLabel>
              <div className="grid grid-cols-2 gap-1">
                {countries.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => pickCountry(c.code)}
                    aria-pressed={c.code === country}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[14px] font-medium transition-colors",
                      c.code === country
                        ? dark
                          ? "bg-white/10 text-white"
                          : "bg-paper text-ink"
                        : dark
                          ? "hover:bg-white/10 hover:text-white"
                          : "hover:bg-paper hover:text-ink",
                    )}
                  >
                    <Flag code={c.code} />
                    {c.name}
                  </button>
                ))}
              </div>
            </div>
          </nav>
          <div className="page-container mt-5 grid gap-2 sm:grid-cols-2">
            <Link
              to="/register"
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center justify-center gap-2 rounded-full py-3.5 text-[15px] font-semibold",
                dark ? "bg-white text-ink" : "bg-ink text-white",
              )}
            >
              Create a free account
              <ArrowRight className="size-4 text-brand" strokeWidth={2.5} />
            </Link>
            <Link
              to="/login"
              preload={false}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "rounded-full py-3.5 text-center text-[15px] font-semibold ring-1",
                dark ? "text-white ring-white/20" : "text-ink ring-gray-900/15",
              )}
            >
              Log in
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
