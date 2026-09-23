import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { CtaBand, Section } from "@/components/app/marketing/ui";

export const Route = createFileRoute("/_marketing/integration")({
  head: () => ({
    meta: [
      { title: "Integrations Directory — TrioPay" },
      {
        name: "description",
        content:
          "Collect payments quickly with plugins, platforms and integrations that connect your store, site or workflow to TrioPay.",
      },
    ],
  }),
  component: IntegrationsPage,
});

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

  return (
    <>
      <section className="bg-white">
        <div className="page-container pb-10 pt-16 lg:pt-20">
          <h1 className="display max-w-3xl text-4xl text-gray-900 sm:text-5xl">
            Integrations Directory
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-gray-600">
            Collect payments quickly with world-class plugins, platforms and integrations — no
            custom API work required.
          </p>

          <label className="relative mt-9 flex max-w-xl items-center">
            <Search className="pointer-events-none absolute left-4 size-5 text-gray-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search integrations"
              aria-label="Search integrations"
              className="h-13 w-full rounded-full bg-gray-900/[0.04] py-3.5 pl-12 pr-4 text-base text-gray-900 outline-none ring-1 ring-transparent transition placeholder:text-gray-400 focus:bg-white focus:ring-2 focus:ring-brand/40"
            />
          </label>
        </div>
      </section>

      <Section innerClassName="pt-0 lg:pt-0">
        {/* Category filter. The chips wrap rather than scroll so nothing hides
            off-screen on a narrow viewport. */}
        <div className="flex flex-wrap gap-2">
          {(["All", ...CATEGORIES] as const).map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-bold transition-colors",
                category === c
                  ? "bg-ink text-white"
                  : "bg-gray-900/[0.05] text-gray-600 hover:bg-gray-900/[0.09] hover:text-gray-900",
              )}
            >
              {c === "All" ? "All integrations" : c}
            </button>
          ))}
        </div>

        <p className="mt-6 text-sm text-gray-500">
          {results.length} {results.length === 1 ? "integration" : "integrations"}
        </p>

        {results.length === 0 ? (
          <div className="mt-6 rounded-2xl bg-mist p-10 text-center">
            <p className="text-base font-bold text-gray-900">
              We could not find an integration matching &ldquo;{query.trim()}&rdquo;
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-gray-600">
              Try a different term, or browse everything we support.
            </p>
            <button
              onClick={() => {
                setQuery("");
                setCategory("All");
              }}
              className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-brand-hover"
            >
              View all integrations
            </button>
          </div>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((i) => (
              <article
                key={i.name}
                className="flex flex-col rounded-2xl p-6 ring-1 ring-gray-900/[0.07] transition-shadow hover:shadow-float"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand/10 text-sm font-bold text-brand-ink">
                  {i.mark}
                </span>
                <h2 className="mt-4 text-base font-bold text-gray-900">{i.name}</h2>
                <p className="mt-1.5 flex-1 text-sm leading-relaxed text-gray-600">{i.body}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {i.categories.map((c) => (
                    <span
                      key={c}
                      className="rounded-full bg-gray-900/[0.05] px-2.5 py-1 text-xs font-medium text-gray-500"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}
      </Section>

      <Section tone="mist">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <h2 className="display text-2xl text-gray-900 sm:text-3xl">
              Cannot find an integration?
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-gray-600">
              Is there a plugin, app or tool you would like to use with TrioPay? Tell us and we will
              try to make it happen.
            </p>
            <Link
              to="/contact"
              className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-brand-hover"
            >
              Request an integration <ArrowRight className="size-4" />
            </Link>
          </div>
          <div>
            <h2 className="display text-2xl text-gray-900 sm:text-3xl">Built one already?</h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-gray-600">
              If you have built an integration on the TrioPay API that you would like listed here,
              send it over and we will review it.
            </p>
            <Link
              to="/contact"
              className="mt-6 inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-bold text-gray-900 ring-1 ring-gray-900/12 transition-colors hover:bg-gray-900/[0.04]"
            >
              Submit your integration <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </Section>

      <CtaBand
        title="Start accepting payments in 30 minutes"
        lead="Sandbox access is instant and free. Pick a plugin or call the API directly."
        primary={{ to: "/register", label: "Create a free account" }}
        secondary={{ to: "/docs", label: "Read the docs" }}
      />
    </>
  );
}
