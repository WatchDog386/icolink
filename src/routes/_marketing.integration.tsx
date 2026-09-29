import { createFileRoute } from "@tanstack/react-router";
import { Check, Search } from "lucide-react";
import { useMemo, useState } from "react";
import {
  fxCardTitle,
  fxCopy,
  fxCopyDark,
  fxPad,
  fxPageH1,
  fxPageH2,
  fxPageH3,
  GreenPill,
  OutlinePill,
  Triangle,
} from "@/components/app/marketing/fx";
import { HeroTabs } from "@/components/app/marketing/HeroTabs";
import { developerMenu, menuTiles } from "@/components/app/marketing/siteNav";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_marketing/integration")({
  head: () => ({
    meta: [
      { title: "Integrations — TrioPay" },
      {
        name: "description",
        content:
          "Collect payments quickly with plugins, platforms and integrations that connect your store, site or workflow to TrioPay.",
      },
    ],
  }),
  component: IntegrationsPage,
});

/*
 * Laid out after forex.com's "Trading tools" page: a light hero with the
 * Developers menu as navy-outlined tiles and the copy beside an image, a navy
 * band of two alternating callouts, a large image-left promo, a grey band
 * that opens on a centred title (here the searchable directory, as shadowed
 * cards), and a promo with a bullet list beside an image.
 */

const CATEGORIES = [
  "Online Store",
  "Site Builder",
  "Form Builder",
  "Invoicing & Accounting",
  "Memberships & Subscriptions",
  "Events & Ticketing",
  "Workflow Automation",
  "App Builder",
  "Learning",
  "Web Host Management",
] as const;

type Category = (typeof CATEGORIES)[number];

type Integration = {
  name: string;
  body: string;
  categories: Category[];
  /** Two-letter mark used in place of a partner logo. */
  mark: string;
};

const integrations: Integration[] = [
  {
    name: "WooCommerce",
    body: "The most popular open-source eCommerce platform, built on WordPress.",
    categories: ["Online Store"],
    mark: "Wo",
  },
  {
    name: "Shopify",
    body: "The all-in-one commerce platform to start, run and grow a business.",
    categories: ["Online Store"],
    mark: "Sh",
  },
  {
    name: "WordPress",
    body: "Drop a TrioPay checkout into any WordPress page with a shortcode.",
    categories: ["Site Builder", "Online Store"],
    mark: "Wp",
  },
  {
    name: "Wix",
    body: "A site builder that gives you the freedom to design and manage your web presence.",
    categories: ["Site Builder"],
    mark: "Wx",
  },
  {
    name: "Zapier",
    body: "An automation platform that connects your apps and automates workflows.",
    categories: ["Workflow Automation"],
    mark: "Zp",
  },
  {
    name: "Xero",
    body: "An accounting suite for managing everyday business tasks and reconciliation.",
    categories: ["Invoicing & Accounting"],
    mark: "Xe",
  },
  {
    name: "QuickBooks",
    body: "Match TrioPay settlements to your ledger without manual journal entries.",
    categories: ["Invoicing & Accounting"],
    mark: "Qb",
  },
  {
    name: "Zoho Books",
    body: "One platform for managing your accounting tasks and running your finances.",
    categories: ["Invoicing & Accounting"],
    mark: "Zb",
  },
  {
    name: "Bubble",
    body: "A framework that lets you design and build applications without a line of code.",
    categories: ["App Builder"],
    mark: "Bu",
  },
  {
    name: "Webflow",
    body: "Design, build and launch responsive sites visually, then take payments on them.",
    categories: ["Site Builder"],
    mark: "Wf",
  },
  {
    name: "BigCommerce",
    body: "A flexible, open SaaS platform for building your online store.",
    categories: ["Online Store"],
    mark: "Bc",
  },
  {
    name: "Medusa",
    body: "A lightweight and intuitive JavaScript engine for scalable eCommerce.",
    categories: ["Online Store"],
    mark: "Me",
  },
  {
    name: "Gravity Forms",
    body: "A WordPress form management plugin for building custom payment forms.",
    categories: ["Form Builder"],
    mark: "Gf",
  },
  {
    name: "Typeform",
    body: "Collect a payment at the end of a form without leaving the conversation.",
    categories: ["Form Builder"],
    mark: "Tf",
  },
  {
    name: "MemberPress",
    body: "A WordPress plugin for creating compelling membership sites.",
    categories: ["Memberships & Subscriptions"],
    mark: "Mp",
  },
  {
    name: "Chargebee",
    body: "Subscription management — automate billing, reduce churn and grow recurring revenue.",
    categories: ["Memberships & Subscriptions"],
    mark: "Cb",
  },
  {
    name: "Paid Memberships Pro",
    body: "Manage member subscriptions with recurring payments on WordPress.",
    categories: ["Memberships & Subscriptions"],
    mark: "Pm",
  },
  {
    name: "Ticketsasa",
    body: "Sell event tickets across Kenya and settle takings straight to M-Pesa.",
    categories: ["Events & Ticketing"],
    mark: "Ts",
  },
  {
    name: "The Events Calendar",
    body: "Calendars, ticketing and WordPress tools to manage your events.",
    categories: ["Events & Ticketing"],
    mark: "Ec",
  },
  {
    name: "Eventbrite",
    body: "Take ticket payments on local currency rails without a separate gateway.",
    categories: ["Events & Ticketing"],
    mark: "Eb",
  },
  {
    name: "Moodle",
    body: "A learning management system for building and selling learning sites.",
    categories: ["Learning"],
    mark: "Mo",
  },
  {
    name: "Teachable",
    body: "A friendly platform to create, sell and manage online courses.",
    categories: ["Learning"],
    mark: "Te",
  },
  {
    name: "Thinkific",
    body: "Create, sell and manage online courses with ease.",
    categories: ["Learning"],
    mark: "Th",
  },
  {
    name: "Make",
    body: "Build visual automations that fire on TrioPay webhooks.",
    categories: ["Workflow Automation"],
    mark: "Mk",
  },
  {
    name: "Bumpa",
    body: "The order and inventory management tool that growing Kenyan shops run on.",
    categories: ["Online Store"],
    mark: "Bp",
  },
  {
    name: "OpenCart",
    body: "A free, open-source eCommerce platform with a TrioPay payment module.",
    categories: ["Online Store"],
    mark: "Oc",
  },
  {
    name: "PrestaShop",
    body: "An efficient open-source solution for launching your online store.",
    categories: ["Online Store"],
    mark: "Ps",
  },
  {
    name: "Craft CMS",
    body: "A flexible, customizable platform for creating bespoke web experiences.",
    categories: ["Site Builder"],
    mark: "Cc",
  },
  {
    name: "WHMCS",
    body: "A web hosting automation platform for billing and automating your business.",
    categories: ["Web Host Management"],
    mark: "Wh",
  },
  {
    name: "Easy Digital Downloads",
    body: "The simplest way to sell digital products on WordPress.",
    categories: ["Online Store"],
    mark: "Ed",
  },
];

const unsplash = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1400&q=72`;

/** The reference's uppercase link with a trailing triangle, as a button. */
function ArrowButton({
  onClick,
  children,
  tone = "navy",
  className,
}: {
  onClick: () => void;
  children: string;
  tone?: "navy" | "white";
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-[8px] text-[14px] font-medium uppercase tracking-[0.03em] transition-opacity hover:opacity-70",
        tone === "white" ? "text-white" : "text-fx-navy",
        className,
      )}
    >
      {children}
      <Triangle />
    </button>
  );
}

/* ───────────────────────────────────────────────────────────── the page */

function IntegrationsPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category | "All">("All");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return integrations.filter((i) => {
      const inCategory = category === "All" || i.categories.includes(category);
      const matches = !q || i.name.toLowerCase().includes(q) || i.body.toLowerCase().includes(q);
      return inCategory && matches;
    });
  }, [query, category]);

  /** Filters the directory to one category and brings it into view. */
  const browse = (c: Category) => {
    setQuery("");
    setCategory(c);
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    document
      .getElementById("directory")
      ?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };

  return (
    <>
      {/* ── light hero: tiles, then copy beside an image ── */}
      <section className="bg-[linear-gradient(100deg,#f9f9fc_0%,#eef2f9_55%,#dfe7f5_100%)]">
        <div className="page-container">
          <HeroTabs
            label="Developers"
            tabs={menuTiles(developerMenu, "/integration")}
            tone="light"
          />
          <div className="grid items-center gap-[40px] py-[50px] lg:grid-cols-2 lg:py-[70px]">
            <div>
              <h1 className={cn(fxPageH1, "text-fx-navy")}>Integrations</h1>
              <p className={cn(fxCopy, "mt-[20px] max-w-[560px]")}>
                Connect TrioPay to the store, site, accounting tool or workflow you already use.
                Pick a plugin, or build your own on the API — no custom work required.
              </p>
              <div className="mt-[28px] flex flex-wrap gap-[10px]">
                <GreenPill to="/register">Create a free account</GreenPill>
                <OutlinePill to="/docs">Read the docs</OutlinePill>
              </div>
            </div>
            <img
              src={unsplash("1559526324-4b87b5e36e44")}
              alt="A laptop on a desk"
              className="aspect-[4/3] w-full rounded-[10px] object-cover shadow-[0_0_10px_0_rgb(0_0_0/0.14)]"
            />
          </div>
        </div>
      </section>

      {/* ── navy band: two callouts, the second reversed ── */}
      <section className="bg-fx-navy">
        <div className={cn("page-container space-y-[50px] lg:space-y-[20px]", fxPad)}>
          {/* Media left, copy right; on phones the copy leads. */}
          <div className="flex flex-col-reverse gap-[30px] lg:flex-row lg:items-center">
            <div className="lg:flex-1">
              <img
                src={unsplash("1556742049-0cfed4f6a45d")}
                alt="A customer paying at a shop counter"
                loading="lazy"
                className="aspect-[16/9] w-full rounded-[10px] object-cover"
              />
            </div>
            <div className="lg:flex-1 lg:pl-[30px]">
              <h2 className={cn(fxPageH2, "text-white")}>Online store plugins</h2>
              <p className={cn(fxCopyDark, "mt-[20px]")}>
                Install the TrioPay plugin on WooCommerce, Shopify, BigCommerce or OpenCart, paste
                your keys, and take M-Pesa, Airtel Money and cards at checkout the same day.
              </p>
              <p className="mt-[16px] text-[13px] leading-[20px] text-white/70">
                Requirements vary by platform and version; each plugin lists its own.
              </p>
              <ArrowButton
                onClick={() => browse("Online Store")}
                tone="white"
                className="mt-[24px]"
              >
                Browse store plugins
              </ArrowButton>
            </div>
          </div>

          {/* Copy left, media right; on phones the copy leads. */}
          <div className="flex flex-col-reverse gap-[30px] lg:flex-row-reverse lg:items-center">
            <div className="lg:flex-1">
              <img
                src={unsplash("1522202176988-66273c2fd55f")}
                alt="Colleagues working together at a laptop"
                loading="lazy"
                className="aspect-[16/9] w-full rounded-[10px] object-cover"
              />
            </div>
            <div className="lg:flex-1 lg:pr-[30px]">
              <h2 className={cn(fxPageH2, "text-white")}>Workflow automation</h2>
              <p className={cn(fxCopyDark, "mt-[20px]")}>
                Fire Zapier and Make workflows on TrioPay events — a new payment, a failed prompt, a
                settled batch — and update your sheets, CRM or team chat without code or servers.
              </p>
              <ArrowButton
                onClick={() => browse("Workflow Automation")}
                tone="white"
                className="mt-[24px]"
              >
                Browse automation tools
              </ArrowButton>
            </div>
          </div>
        </div>
      </section>

      {/* ── large image-left promo ── */}
      <section className="bg-white">
        <div className="page-container py-[60px] lg:py-[90px]">
          <div className="flex flex-col items-center gap-[40px] lg:flex-row lg:gap-[50px]">
            <img
              src={unsplash("1498050108023-c5249f4df085")}
              alt="A laptop showing code"
              loading="lazy"
              className="aspect-[1153/823] w-full rounded-[10px] object-cover lg:w-[58%]"
            />
            <div className="lg:flex-1">
              <h2 className={cn(fxPageH3, "text-fx-navy")}>Build your own with the API</h2>
              <p className={cn(fxCopy, "mt-[20px]")}>
                One REST API for every rail, typed SDKs for Node, PHP and Python, and signed
                webhooks you can replay. If your platform isn&apos;t listed, you can still be live
                this week.
              </p>
              <OutlinePill to="/docs" className="mt-[28px]">
                Read the docs
              </OutlinePill>
            </div>
          </div>
        </div>
      </section>

      {/* ── grey band: the directory as shadowed cards ── */}
      <section id="directory" className="scroll-mt-[90px] bg-fx-bg">
        <div className={cn("page-container", fxPad)}>
          <div className="mx-auto max-w-[990px] text-center">
            <h2 className={cn(fxPageH2, "text-fx-navy")}>Integrations directory</h2>
            <p className={cn(fxCopy, "mt-[16px]")}>
              Every plugin, platform and tool that works with TrioPay today. Search by name, or
              narrow it down by what you&apos;re building.
            </p>
          </div>

          <label className="relative mx-auto mt-[30px] flex max-w-[560px] items-center">
            <Search className="pointer-events-none absolute left-[18px] size-5 text-fx-navy/60" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search integrations"
              aria-label="Search integrations"
              className="h-[48px] w-full rounded-full border-2 border-fx-navy bg-white pl-[50px] pr-[18px] text-[16px] text-black outline-none transition-shadow placeholder:text-black/40 focus:shadow-[0_0_0_3px_rgb(9_84_181/0.25)]"
            />
          </label>

          <div className="mt-[20px] flex flex-wrap justify-center gap-[8px]">
            {(["All", ...CATEGORIES] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                aria-pressed={category === c}
                className={cn(
                  "rounded-full border-2 px-[16px] py-[7px] text-[13px] font-medium transition-colors",
                  category === c
                    ? "border-fx-navy bg-fx-navy text-white"
                    : "border-fx-navy/25 bg-white text-fx-navy hover:border-fx-navy",
                )}
              >
                {c === "All" ? "All integrations" : c}
              </button>
            ))}
          </div>

          <p className="mt-[24px] text-center text-[14px] text-black/70" aria-live="polite">
            {results.length} {results.length === 1 ? "integration" : "integrations"}
          </p>

          {results.length === 0 ? (
            <div className="mx-auto mt-[20px] max-w-[560px] rounded-[10px] bg-white p-[40px] text-center shadow-[0_0_10px_0_rgb(0_0_0/0.14)]">
              <p className={cn(fxCardTitle, "text-fx-navy")}>
                No integration matches &ldquo;{query.trim()}&rdquo;
              </p>
              <p className={cn(fxCopy, "mt-[10px]")}>
                Try a different term, or browse everything we support.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setCategory("All");
                }}
                className="mt-[20px] inline-flex h-[44px] items-center rounded-full bg-fx-green px-[24px] text-[14px] font-medium uppercase tracking-[0.03em] text-white transition-colors hover:bg-fx-green-hover"
              >
                View all integrations
              </button>
            </div>
          ) : (
            <div className="mt-[20px] grid gap-[20px] sm:grid-cols-2 lg:grid-cols-3">
              {results.map((i) => (
                <article
                  key={i.name}
                  className="flex flex-col rounded-[10px] bg-white p-[30px] shadow-[0_0_10px_0_rgb(0_0_0/0.14)]"
                >
                  <span className="grid size-[44px] place-items-center rounded-full bg-fx-bg text-[14px] font-semibold text-fx-blue">
                    {i.mark}
                  </span>
                  <h3 className={cn(fxCardTitle, "mt-[18px] text-fx-navy")}>{i.name}</h3>
                  <p className={cn(fxCopy, "mt-[8px] flex-1")}>{i.body}</p>
                  <p className="mt-[16px] text-[12px] uppercase tracking-[0.04em] text-black/60">
                    {i.categories.join(" · ")}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── bullet-list promo beside an image ── */}
      <section className="bg-white">
        <div className="page-container py-[60px] lg:py-[90px]">
          <div className="flex flex-col items-center gap-[40px] lg:flex-row lg:gap-[50px]">
            <div className="lg:flex-1">
              <h2 className={cn(fxPageH3, "text-fx-navy")}>Can&apos;t find your platform?</h2>
              <p className={cn(fxCopy, "mt-[20px]")}>
                We add integrations based on what our merchants ask for, so tell us what you use.
              </p>
              <ul className="mt-[24px] space-y-[16px]">
                {[
                  "Request an integration and we'll let you know when it ships",
                  "Built one yourself? Send it over and we'll review it for the directory",
                  "Or call the API directly with our Node, PHP and Python SDKs",
                ].map((b) => (
                  <li key={b} className={cn(fxCopy, "flex gap-[16px]")}>
                    <Check
                      className="mt-[1px] size-[22px] shrink-0 text-fx-green"
                      strokeWidth={3}
                      aria-hidden
                    />
                    {b}
                  </li>
                ))}
              </ul>
              <div className="mt-[30px] flex flex-wrap gap-[10px]">
                <GreenPill to="/contact">Request an integration</GreenPill>
                <OutlinePill to="/contact">Submit your integration</OutlinePill>
              </div>
            </div>
            <img
              src={unsplash("1454165804606-c3d57bc86b40")}
              alt="A team reviewing figures at a table"
              loading="lazy"
              className="aspect-[3/4] w-full max-w-[420px] rounded-[10px] object-cover lg:w-[38%]"
            />
          </div>
        </div>
      </section>
    </>
  );
}
