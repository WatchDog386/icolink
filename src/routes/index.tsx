import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  Building2,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Globe,
  GraduationCap,
  Lock,
  Menu,
  Play,
  Rocket,
  Store,
  X,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { PaystackHeroMap } from "@/components/app/WorldMap";
import { CurrencyBadge } from "@/components/app/FxWidget";
import { LogoMark } from "@/components/app/Logo";
import { balances, formatMoney, fxRates } from "@/lib/mock";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "PesaFlow — Modern Online and Offline Payments for Kenya" },
      {
        name: "description",
        content:
          "PesaFlow helps businesses in Kenya get paid by anyone, anywhere. M-Pesa, Airtel Money and cards behind one API, one dashboard and one ledger.",
      },
      { property: "og:title", content: "PesaFlow — Modern Payments for Kenya" },
      {
        property: "og:description",
        content: "Accept M-Pesa, Airtel Money and cards with one integration.",
      },
    ],
  }),
  component: Home,
});

const methodChips = [
  "M-Pesa",
  "Airtel Money",
  "Card",
  "Bank Transfer",
  "Apple Pay",
  "Google Pay",
  "Pesalink",
  "USSD",
];

const steps = [
  {
    n: "01",
    title: "Initialize",
    body: "POST /api/v1/payments with amount in minor units and an idempotency key.",
  },
  {
    n: "02",
    title: "Checkout",
    body: "Customer picks M-Pesa, Airtel Money or card on hosted checkout.",
  },
  {
    n: "03",
    title: "Authorize",
    body: "We talk to the provider and write every attempt to the ledger.",
  },
  { n: "04", title: "Notify", body: "A signed webhook hits your endpoint. You verify and fulfil." },
  { n: "05", title: "Settle", body: "Funds are netted of fees, batched T+1 and paid out." },
];

function TopBanner() {
  return (
    <div className="bg-[#0b1329] text-center text-sm text-white/90">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-2.5 gap-y-1 px-4 py-2.5">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#00b87a]/15 px-2.5 py-0.5 text-xs font-bold text-[#00b87a]">
          <span className="relative flex size-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#00b87a] opacity-75" />
            <span className="relative inline-flex size-1.5 rounded-full bg-[#00b87a]" />
          </span>
          New
        </span>
        <span className="text-white/85">
          M-Pesa Daraja, Airtel Money and cards — live in one sandbox.
        </span>
        <Link
          to="/register"
          className="font-bold text-[#00b87a] transition-colors hover:text-[#00a36d]"
        >
          Explore sandbox →
        </Link>
      </div>
    </div>
  );
}

const whyMenu: { icon: typeof Rocket; title: string; body: string }[] = [
  {
    icon: Rocket,
    title: "Why choose PesaFlow",
    body: "Over 2,000 Kenyan businesses trust us. Here's why.",
  },
  {
    icon: Zap,
    title: "Success rates",
    body: "Smart routing for the highest STK success rates.",
  },
  {
    icon: Play,
    title: "Live demo",
    body: "See checkout and the dashboard in action.",
  },
];

const learnMenu: { icon: typeof BookOpen; title: string; body: string }[] = [
  { icon: BookOpen, title: "Blog", body: "Lessons on making payments work for you." },
  { icon: GraduationCap, title: "Guides", body: "Big ideas in payments, in simple English." },
  { icon: Play, title: "Video tutorials", body: "Quick walkthroughs of every feature." },
];

function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-sm border-b border-gray-100">
      <div className="mx-auto flex h-20 max-w-7xl items-center gap-2 px-4 lg:px-8">
        <Link to="/" className="flex shrink-0 -translate-x-[5cm] items-center gap-2.5" aria-label="PesaFlow home">
          <LogoMark className="h-14" />
          <span className="font-bold text-2xl leading-none tracking-tight">
            <span className="text-gray-900">Pesa</span>
            <span className="text-[#00b87a]">Flow</span>
          </span>
        </Link>

        <nav className="ml-auto hidden items-center gap-1 text-base font-medium text-gray-600 xl:flex">
          <div className="group relative">
            <button className="flex items-center gap-1 rounded-lg px-3.5 py-2 transition-colors hover:bg-gray-100 hover:text-gray-900">
              Why PesaFlow{" "}
              <ChevronDown className="size-3.5 transition-transform group-hover:rotate-180" />
            </button>
            <div className="invisible absolute left-0 top-full w-[560px] translate-y-2 pt-2 opacity-0 transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
              <div className="grid grid-cols-2 gap-1 rounded-xl border border-gray-200 bg-white p-3 shadow-lg">
                <div>
                  {whyMenu.map((m) => (
                    <a
                      key={m.title}
                      href="#why"
                      className="flex gap-3 rounded-lg p-3 transition-colors hover:bg-gray-50"
                    >
                      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#00b87a]/10 text-[#00b87a]">
                        <m.icon className="size-5" />
                      </span>
                      <span>
                        <span className="block text-sm font-bold text-gray-900">
                          {m.title}
                        </span>
                        <span className="mt-0.5 block text-xs leading-snug text-gray-500">
                          {m.body}
                        </span>
                      </span>
                    </a>
                  ))}
                </div>
                <div className="rounded-lg bg-gray-50 p-4">
                  <p className="px-1 text-xs font-bold uppercase tracking-wide text-gray-500">
                    Your growth stage
                  </p>
                  {[
                    { icon: Store, label: "For entrepreneurs" },
                    { icon: Building2, label: "For corporates" },
                    { icon: Globe, label: "For global brands" },
                    { icon: Rocket, label: "For startups" },
                  ].map((s) => (
                    <a
                      key={s.label}
                      href="#customers"
                      className="mt-1 flex items-center gap-2.5 rounded-lg px-2 py-2 text-sm font-semibold text-gray-900 transition-colors hover:bg-white hover:shadow-sm"
                    >
                      <s.icon className="size-4 text-[#00b87a]" /> {s.label}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <a
            href="#customers"
            className="rounded-lg px-3.5 py-2 transition-colors hover:bg-gray-100 hover:text-gray-900"
          >
            Customers
          </a>

          <div className="group relative">
            <button className="flex items-center gap-1 rounded-lg px-3.5 py-2 transition-colors hover:bg-gray-100 hover:text-gray-900">
              Learn <ChevronDown className="size-3.5 transition-transform group-hover:rotate-180" />
            </button>
            <div className="invisible absolute left-0 top-full w-[340px] translate-y-2 pt-2 opacity-0 transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
              <div className="rounded-xl border border-gray-200 bg-white p-2 shadow-lg">
                {learnMenu.map((m) => (
                  <a
                    key={m.title}
                    href="#why"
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
                  </a>
                ))}
              </div>
            </div>
          </div>

          <a
            href="#flow"
            className="rounded-lg px-3.5 py-2 transition-colors hover:bg-gray-100 hover:text-gray-900"
          >
            How it works
          </a>
        </nav>

        <div className="flex items-center gap-0.5">
          <a
            href="#developers"
            className="hidden rounded-lg px-2 py-2.5 text-base font-bold text-gray-700 transition-colors hover:bg-gray-100 sm:inline"
          >
            Developers
          </a>
          <Link
            to="/login"
            className="hidden rounded-lg px-2 py-2.5 text-base font-bold text-gray-700 transition-colors hover:bg-gray-100 sm:inline"
          >
            Login
          </Link>
          <Link
            to="/register"
            className="hidden items-center gap-1.5 rounded-lg bg-[#00b87a] px-5 py-2.5 text-base font-bold text-white transition-colors hover:bg-[#00a36d] sm:inline-flex"
          >
            Create free account
          </Link>
          <button
            className="grid size-10 place-items-center rounded-lg border border-gray-200 text-gray-700 xl:hidden"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div className="border-t border-gray-100 bg-white px-4 pb-6 pt-3 xl:hidden">
          <nav className="grid gap-1 text-base font-semibold text-gray-900">
            {[
              ["Why PesaFlow", "#why"],
              ["Customers", "#customers"],
              ["Learn", "#why"],
              ["Developers", "#developers"],
              ["How it works", "#flow"],
            ].map(([label, href]) => (
              <a
                key={label}
                href={href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 transition-colors hover:bg-gray-100"
              >
                {label}
              </a>
            ))}
          </nav>
          <div className="mt-4 grid gap-2">
            <Link
              to="/register"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg bg-[#00b87a] py-3 text-center text-base font-bold text-white"
            >
              Create free account
            </Link>
            <Link
              to="/login"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg border border-gray-200 py-3 text-center text-base font-bold text-gray-700"
            >
              Login
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}

function Hero() {
  const region = "africa" as const;
  return (
    <section className="relative overflow-hidden bg-white">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute inset-x-[-30%] top-[-48%] h-[66%] overflow-hidden rounded-[50%] sm:inset-x-[-20%] lg:inset-x-auto lg:left-[44%] lg:top-0 lg:h-full lg:w-[56%] lg:rounded-full">
          <PaystackHeroMap region={region} />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-white/30 via-transparent to-white lg:bg-gradient-to-r lg:from-white lg:via-white/10 lg:to-transparent" />
      </div>
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 pt-14 lg:min-h-[660px] lg:grid-cols-2 lg:px-8 lg:pb-24 lg:pt-20">
        <div>
          <h1 className="max-w-xl text-4xl font-semibold leading-tight tracking-tight text-gray-900 sm:text-5xl">
            Modern online and offline payments{" "}
            <span className="relative whitespace-nowrap">
              for Kenya
              <svg
                className="absolute -bottom-1.5 left-0 w-full"
                viewBox="0 0 220 10"
                preserveAspectRatio="none"
                aria-hidden
              >
                <path
                  d="M3 7 C 60 2, 160 2, 217 6"
                  fill="none"
                  stroke="#00b87a"
                  strokeWidth="5"
                  strokeLinecap="round"
                  opacity="0.85"
                />
              </svg>
            </span>
          </h1>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-gray-600">
            PesaFlow helps businesses get paid by anyone, anywhere in the world. One integration for
            M-Pesa, Airtel Money and cards — with reconciliation, payouts and fraud tools built in.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-3">
            <Link
              to="/register"
              className="inline-flex h-12 items-center rounded-lg bg-[#00b87a] px-7 text-base font-bold text-white transition-colors hover:bg-[#00a36d]"
            >
              Create a free account
            </Link>
            <Link to="/dashboard" className="group text-base font-bold text-gray-900">
              or Contact Sales
              <span className="mt-0.5 block h-0.5 max-w-0 bg-[#00b87a] transition-all duration-300 group-hover:max-w-full" />
            </Link>
          </div>
          <dl className="mt-14 grid max-w-lg grid-cols-3 rounded-lg bg-[#011b33] py-4">
            {[
              ["99.95%", "Uptime target"],
              ["< 3s", "STK dispatch"],
              ["T+1", "Settlement"],
            ].map(([k, v]) => (
              <div key={v} className="px-5">
                <dt className="numeric text-2xl font-semibold tracking-tight text-white">{k}</dt>
                <dd className="mt-0.5 text-sm font-medium text-white/60">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative hidden min-h-[440px] lg:block" aria-hidden />
      </div>
    </section>
  );
}

function FeatureRows() {
  return (
    <section id="why" className="bg-white">
      <div className="mx-auto max-w-7xl px-4 py-16 lg:px-8 lg:py-20">
        <div>
          <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-wider text-[#00b87a]">
            <span className="h-px w-8 bg-[#00b87a]" /> Why PesaFlow
          </p>
            <h2 className="mt-4 max-w-xl text-4xl font-semibold leading-tight tracking-tight text-gray-900 sm:text-5xl">
              Infrastructure, not a wrapper
            </h2>
        </div>

        <div className="relative mt-10 overflow-hidden rounded-2xl">
          <img
            src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1800&q=70"
            alt="A customer paying with a card terminal"
            loading="lazy"
            className="h-[300px] w-full object-cover lg:h-[360px]"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(100deg, rgb(0 0 0 / 0.82) 20%, rgb(0 0 0 / 0.40) 55%, transparent 80%)",
            }}
          />
          <div className="absolute inset-0 flex flex-col justify-center p-8 sm:p-10 lg:p-12">
            <p className="text-xs font-bold uppercase tracking-wider text-[#00b87a]">
              One integration
            </p>
            <h3 className="mt-3 max-w-md text-3xl font-semibold leading-tight tracking-tight text-white">
              Payments that feel invisible
            </h3>
            <p className="mt-3 max-w-md text-base leading-relaxed text-white/70">
              M-Pesa, Airtel Money and cards behind a single API — with conversion-tuned
              checkout on every rail.
            </p>
          </div>
        </div>

        <div className="mt-12">
          <div className="grid items-center gap-10 py-8 lg:grid-cols-2 lg:gap-16 lg:py-12">
            <div>
              <h3 className="text-3xl font-semibold tracking-tight text-gray-900">
                Checkout customers love
              </h3>
              <p className="mt-4 max-w-lg text-lg leading-relaxed text-gray-600">
                One integration, every rail. Branded STK push, Airtel Money and cards — tuned for
                conversion, with smart retries and provider routing built in.
              </p>
              <p className="mt-5 text-sm font-bold leading-loose text-gray-900">
                {methodChips.join("  ·  ")}
              </p>
              <Link
                to="/pay/$reference"
                params={{ reference: "ORDER-12345" }}
                className="mt-5 inline-flex items-center gap-1 text-sm font-bold text-[#00b87a]"
              >
                Try the live checkout <ChevronRight className="size-4" />
              </Link>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                Checkout conversion
              </p>
              <div className="mt-4 max-w-sm space-y-4">
                {[
                  ["M-Pesa STK", 92, "#00b87a"],
                  ["Airtel Money", 78, "#0aa5c2"],
                  ["Card", 71, "#6b7280"],
                ].map(([label, v, color]) => (
                  <div key={label as string}>
                    <div className="mb-1.5 flex justify-between text-sm font-bold text-gray-900">
                      <span>{label}</span>
                      <span className="numeric">{v}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${v}%`, background: color as string }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid items-center gap-10 py-8 lg:grid-cols-2 lg:gap-16 lg:py-12">
            <div className="lg:order-2">
              <h3 className="text-3xl font-semibold tracking-tight text-gray-900">
                Developer-first
              </h3>
              <p className="mt-4 max-w-lg text-lg leading-relaxed text-gray-600">
                Predictable REST, typed SDKs and a sandbox that behaves like production — from
                weekend projects to products serving hundreds of thousands.
              </p>
              <ul className="mt-6 space-y-2.5 text-base text-gray-900">
                {[
                  "Sandbox keys that never move real money",
                  "Idempotency-Key on every mutation",
                  "Webhook replays from the dashboard",
                ].map((t) => (
                  <li key={t} className="flex gap-2.5">
                    <Check className="mt-0.5 size-5 shrink-0 text-[#00b87a]" strokeWidth={3} /> {t}
                  </li>
                ))}
              </ul>
              <Link
                to="/dashboard/developers"
                className="mt-6 inline-flex items-center gap-1 text-sm font-bold text-[#00b87a]"
              >
                API quickstart <ChevronRight className="size-4" />
              </Link>
            </div>
            <div className="lg:order-1">
              <pre className="numeric max-w-md overflow-x-auto rounded-lg bg-gray-900 p-5 text-sm leading-relaxed text-green-100/90">
                {`POST /api/v1/payments
→ 201 Created
→ checkout_url + PENDING`}
              </pre>
              <p className="mt-3 max-w-md text-sm text-gray-500">
                Returns a checkout URL plus a payment in PENDING state. Verify by polling or webhook
                — your choice.
              </p>
            </div>
          </div>

          <div className="grid items-center gap-10 py-8 lg:grid-cols-2 lg:gap-16 lg:py-12">
            <div>
              <h3 className="text-3xl font-semibold tracking-tight text-gray-900">
                Money you can prove
              </h3>
              <p className="mt-4 max-w-lg text-lg leading-relaxed text-gray-600">
                Every shilling posts as a balanced double-entry. Balances derive from immutable
                journal lines — never a SUM over transactions — and retries are safe by
                construction.
              </p>
              <p className="numeric mt-5 text-sm font-bold text-[#00b87a]">
                Idempotency-Key: ORDER-12345
              </p>
              <p className="mt-1.5 text-sm text-gray-500">
                Sent 3×, charged 1×. A retried request returns the original payment.
              </p>
            </div>
            <div className="numeric max-w-md text-sm">
              {[
                ["Dr Clearing", "5,000.00"],
                ["Cr M-Pesa suspense", "5,000.00"],
                ["Dr Fees receivable", "85.00"],
                ["Cr Revenue – fees", "85.00"],
              ].map(([k, v]) => (
                <p key={k} className="flex justify-between py-2.5">
                  <span className="text-gray-500">{k}</span>
                  <span className="font-bold text-gray-900">{v}</span>
                </p>
              ))}
              <p className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-[#00b87a]">
                <Check className="size-4" strokeWidth={3.5} /> Balanced · immutable
              </p>
            </div>
          </div>

          <div className="grid items-center gap-10 py-8 lg:grid-cols-2 lg:gap-16 lg:py-12">
            <div className="lg:order-2">
              <h3 className="text-3xl font-semibold tracking-tight text-gray-900">
                Delivery & defense
              </h3>
              <p className="mt-4 max-w-lg text-lg leading-relaxed text-gray-600">
                Signed, timestamped webhooks with exponential-backoff retries — and velocity, device
                and blocklist signals scoring every payment before money moves.
              </p>
              <div className="mt-6 max-w-md">
                <div className="flex items-baseline justify-between">
                  <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
                    Portfolio risk
                  </p>
                  <p className="numeric text-sm font-extrabold text-[#00b87a]">12/100 · Low</p>
                </div>
                <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-gray-100">
                  <div className="h-full w-[12%] rounded-full bg-[#00b87a]" />
                </div>
                <p className="mt-2.5 text-sm text-gray-500">
                  312 attempts blocked this week · zero chargebacks on M-Pesa rails.
                </p>
              </div>
            </div>
            <div className="numeric max-w-md text-sm lg:order-1">
              {[
                ["payment.success", "200 · 1 try", true],
                ["payout.success", "200 · 1 try", true],
                ["payment.failed", "500 · retry 2/5", false],
              ].map(([e, s, ok]) => (
                <p key={e as string} className="flex items-center justify-between py-2.5">
                  <span className="font-bold text-gray-900">{e}</span>
                  <span className={ok ? "font-bold text-[#00b87a]" : "font-bold text-amber-600"}>
                    {s}
                  </span>
                </p>
              ))}
              <p className="mt-3 text-sm text-gray-500">
                Full delivery log with one-click replay in the dashboard.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function FlowAndPricing() {
  return (
    <section id="flow" className="bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 py-16 lg:px-8">
        <h2 className="text-4xl font-semibold leading-tight tracking-tight text-gray-900 sm:text-5xl">The payment lifecycle</h2>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-gray-600">
          Every state transition is validated by a state machine and written to an immutable audit
          trail.
        </p>
        <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5 lg:gap-5">
          {steps.map((s) => (
            <li
              key={s.n}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-[0_2px_8px_rgb(0_0_0/0.04)] transition-shadow hover:shadow-[0_6px_20px_rgb(0_0_0/0.08)]"
            >
              <span className="numeric inline-flex size-9 items-center justify-center rounded-lg bg-[#00b87a]/10 text-sm font-extrabold text-[#00b87a]">
                {s.n}
              </span>
              <h3 className="mt-3 text-base font-bold text-gray-900">{s.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-gray-600">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
function Developers() {
  return (
    <section id="developers" className="bg-gray-900">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 lg:grid-cols-2 lg:items-center lg:px-8 lg:py-20">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#00b87a]">
            Developers
          </p>
          <h2 className="mt-3 text-4xl font-semibold leading-tight text-white sm:text-5xl">
            Built for developers, trusted by finance teams
          </h2>
          <p className="mt-4 max-w-md text-base leading-relaxed text-white/70">
            Versioned REST API, consistent envelopes with request IDs, sandbox keys, signed webhooks
            and OpenAPI docs. Merchant-scoped data — no cross-tenant access, ever.
          </p>
          <ul className="mt-7 space-y-3 text-base text-white/85">
            {[
              "pk_test / sk_test sandbox keys that never move real money",
              "Idempotency-Key on every mutating endpoint",
              "Webhook replay and delivery logs in the dashboard",
              "Test STK push simulator — no real phone needed",
            ].map((t) => (
              <li key={t} className="flex gap-2.5">
                <Check className="mt-0.5 size-5 shrink-0 text-[#00b87a]" strokeWidth={3} /> {t}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/dashboard/developers"
              className="rounded-lg bg-[#00b87a] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#00a36d]"
            >
              View API keys
            </Link>
            <Link
              to="/pay/$reference"
              params={{ reference: "ORDER-12345" }}
              className="rounded-lg border border-white/20 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-white/10"
            >
              See hosted checkout
            </Link>
          </div>
        </div>
        <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0d1117] shadow-[0_8px_32px_rgb(0_0_0/0.4)]">
          <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-3">
            <div className="flex gap-1.5">
              <span className="size-3 rounded-full bg-red-500/80" />
              <span className="size-3 rounded-full bg-yellow-500/80" />
              <span className="size-3 rounded-full bg-green-500/80" />
            </div>
            <span className="text-xs font-medium text-white/50">Response envelope</span>
            <span className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-white/60 hover:bg-white/5 hover:text-white hover:border-white/20 transition-colors">
              <Copy className="size-3.5" />
              Copy
            </span>
          </div>
          <pre className="font-mono max-h-[280px] overflow-auto p-6 text-sm leading-relaxed text-gray-100">
            {highlightCode(`{
  "status": true,
  "message": "Payment initialized",
  "data": {
    "payment_id": "pay_01JX9K2M",
    "reference": "ORDER-12345",
    "status": "pending",
    "checkout_url": "https://pay.pesaflow.io/ORDER-12345"
  },
  "request_id": "req_7f21c9a"
}`, "json")}
          </pre>
          <div className="flex items-center justify-between border-t border-white/10 px-6 py-4">
            <span className="numeric text-xs text-white/50">
              99.95% uptime · {"<"} 3s STK dispatch
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#00b87a]/15 px-3 py-1 text-xs font-bold text-[#00b87a]">
              <span className="size-1.5 rounded-full bg-[#00b87a]" /> All systems live
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

function PhotoAvatar({ src, alt, initials }: { src: string; alt: string; initials: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span className="grid size-12 shrink-0 place-items-center rounded-full bg-gray-900 text-xs font-bold text-white">
        {initials}
      </span>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className="size-12 shrink-0 rounded-full object-cover"
    />
  );
}

function MarketBand() {
  return (
    <section className="bg-white">
      <div className="mx-auto max-w-7xl px-2 pb-16 lg:px-4">
        <div className="relative overflow-hidden rounded-xl">
          <img
            src="https://images.unsplash.com/photo-1726137569854-ce11cc10cf67?auto=format&fit=crop&w=1800&q=70"
            alt="A customer paying by card at a market stall"
            loading="lazy"
            className="h-[420px] w-full object-cover lg:h-[480px]"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(100deg, rgb(0 0 0 / 0.88) 20%, rgb(0 0 0 / 0.45) 55%, transparent 80%)",
            }}
          />
          <div className="absolute inset-0 flex flex-col justify-center p-8 sm:p-12 lg:p-16">
            <p className="text-xs font-bold uppercase tracking-wider text-[#00b87a]">
              Built for Kenya
            </p>
            <h2 className="mt-3 max-w-md text-4xl font-semibold leading-tight tracking-tight text-white sm:text-5xl">
              From market stalls to nationwide chains
            </h2>
            <p className="mt-3 max-w-md text-base leading-relaxed text-white/70">
              Kiosks, dukas and enterprises collect side by side — same API, same dashboard, same
              T+1 settlement.
            </p>
            <div className="mt-7 flex flex-wrap gap-x-10 gap-y-4">
              {[
                ["2,400+", "businesses live"],
                ["KES 48B", "processed yearly"],
                ["99.95%", "payment success"],
              ].map(([k, v]) => (
                <div key={v}>
                  <p className="numeric text-2xl font-extrabold text-white">{k}</p>
                  <p className="mt-0.5 text-sm text-white/60">{v}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function SocialProof() {
  return (
    <section id="customers" className="bg-white">
      <div className="mx-auto max-w-7xl px-4 py-16 lg:px-8">
        <h2 className="text-center text-4xl font-semibold leading-tight tracking-tight text-gray-900 sm:text-5xl">
          Powering growth for amazing businesses
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-center text-base leading-relaxed text-gray-600">
          From kiosks going online to enterprises reconciling millions — teams trust PesaFlow to get
          them paid.
        </p>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[
            {
              quote:
                "M-Pesa failures dropped from 11% to under 3% in a month. The retry logic and status polling just work.",
              name: "Grace Wanjiru",
              role: "Founder, Duka Fresh",
              initials: "GW",
              img: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=160&q=70",
            },
            {
              quote:
                "Reconciliation used to take two analysts a full day. Now finance exports the settlement file and they're done.",
              name: "Brian Otieno",
              role: "CFO, Safiri Travel",
              initials: "BO",
              img: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=160&q=70",
            },
            {
              quote:
                "We integrated in an afternoon. The sandbox STK simulator meant we never touched a real phone until go-live.",
              name: "Faith Achieng",
              role: "CTO, Nuru Health",
              initials: "FA",
              img: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=160&q=70",
            },
          ].map((t) => (
            <figure
              key={t.name}
              className="flex flex-col rounded-xl border border-gray-200 bg-gray-50 p-6"
            >
              <blockquote className="flex-1 text-base leading-relaxed text-gray-900">
                "{t.quote}"
              </blockquote>
              <figcaption className="mt-5 flex items-center gap-3 border-t border-gray-200 pt-4">
                <PhotoAvatar src={t.img} alt={t.name} initials={t.initials} />
                <span>
                  <span className="block text-sm font-bold text-gray-900">{t.name}</span>
                  <span className="block text-sm text-gray-500">{t.role}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

function FinalCta() {
  return (
    <section className="bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 py-12 text-center lg:px-8">
        <h2 className="text-4xl font-semibold leading-tight tracking-tight text-gray-900 sm:text-5xl">Try PesaFlow now</h2>
        <p className="mx-auto mt-5 max-w-md text-base leading-relaxed text-gray-600">
          Start accepting M-Pesa, Airtel Money and cards in just 30 minutes.
        </p>
        <Link
          to="/register"
          className="mt-7 inline-flex h-11 items-center gap-2 rounded-lg bg-[#00b87a] px-8 text-base font-bold text-white shadow-lg transition-all hover:-translate-y-px hover:bg-[#00a36d]"
        >
          Create a free account <ArrowRight className="size-4" />
        </Link>
        <p className="mt-4 text-sm text-gray-500">Free in sandbox · No card required</p>
      </div>
    </section>
  );
}

function SiteFooter() {
  const cols: { title: string; links: string[] }[] = [
    {
      title: "Why PesaFlow",
      links: ["Why choose PesaFlow", "Success rates", "For entrepreneurs", "For corporates"],
    },
    { title: "Pricing", links: ["Kenya", "M-Pesa", "Airtel Money", "Cards"] },
    { title: "Developers", links: ["Overview", "Documentation", "API status", "Changelog"] },
    { title: "Support", links: ["Help desk", "Contact us", "Why was I debited?", "Compliance"] },
    { title: "Company", links: ["About", "Careers", "Media kit", "Privacy & Terms"] },
  ];
  return (
    <footer className="bg-gray-900">
      <div className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[1.2fr_repeat(5,1fr)]">
          <div>
            <span className="flex items-center gap-2">
              <LogoMark />
              <span className="font-bold text-xl text-white">PesaFlow</span>
            </span>
            <p className="mt-4 max-w-[220px] text-sm leading-relaxed text-white/60">
              Modern payments for Kenya. The Pavilion, Lower Kabete Road, Westlands, Nairobi.
            </p>
            <p className="mt-4 text-sm font-semibold text-white">hello@pesaflow.io</p>
          </div>
          {cols.map((c) => (
            <div key={c.title}>
              <p className="text-sm font-bold text-white">{c.title}</p>
              <ul className="mt-3.5 space-y-2.5">
                {c.links.map((l) => (
                  <li key={l}>
                    <a href="#top" className="text-sm text-white/60 hover:text-[#00b87a]">
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-sm text-white/50">
          <p>© 2026 PesaFlow Technologies Ltd · Nairobi, Kenya</p>
          <nav className="flex flex-wrap gap-5">
            <Link to="/dashboard" className="hover:text-white">
              Dashboard
            </Link>
            <Link to="/login" className="hover:text-white">
              Sign in
            </Link>
            <a href="#developers" className="hover:text-white">
              Docs
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}

const currencySlides = [
  {
    code: "USD",
    name: "US Dollar",
    symbol: "$",
    rate: "1 USD = 148.50 KES",
    features: ["Primary reserve currency", "Global trade standard", "Instant settlement"],
    img: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=1200&q=70",
    alt: "New York City skyline",
  },
  {
    code: "EUR",
    name: "Euro",
    symbol: "€",
    rate: "1 EUR = 162.30 KES",
    features: ["Eurozone official currency", "Second most traded", "SEPA instant transfers"],
    img: "https://images.unsplash.com/photo-1467269204594-9661b134dd2b?auto=format&fit=crop&w=1200&q=70",
    alt: "A European old-town street",
  },
  {
    code: "GBP",
    name: "British Pound",
    symbol: "£",
    rate: "1 GBP = 189.75 KES",
    features: ["London financial hub", "High-value corridor", "Faster Payments network"],
    img: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1200&q=70",
    alt: "Big Ben in London",
  },
  {
    code: "KES",
    name: "Kenyan Shilling",
    symbol: "KSh",
    rate: "Base currency",
    features: ["Local currency", "M-Pesa integrated", "T+1 settlement"],
    img: "https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1200&q=70",
    alt: "Elephants on the Kenyan savanna",
  },
  {
    code: "NGN",
    name: "Nigerian Naira",
    symbol: "₦",
    rate: "1 NGN = 0.32 KES",
    features: ["Largest African economy", "NIBSS instant payments", "Growing fintech hub"],
    img: "https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=1200&q=70",
    alt: "Currency notes",
  },
  {
    code: "GHS",
    name: "Ghanaian Cedi",
    symbol: "₵",
    rate: "1 GHS = 12.40 KES",
    features: ["Mobile money leader", "GhIPSS instant pay", "Stable regime"],
    img: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=70",
    alt: "Modern commercial buildings",
  },
];

function GlobalSection() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [animating, setAnimating] = useState(false);

  const goToSlide = (i: number) => {
    if (animating || i === currentIndex) return;
    setDirection(i > currentIndex ? 1 : -1);
    setAnimating(true);
    setTimeout(() => {
      setCurrentIndex(i);
      setAnimating(false);
      setDirection(0);
    }, 300);
  };
  const nextSlide = () => goToSlide((currentIndex + 1) % currencySlides.length);
  const prevSlide = () =>
    goToSlide((currentIndex - 1 + currencySlides.length) % currencySlides.length);

  const slide = currencySlides[currentIndex]!;
  const slideShift =
    direction === 1 ? "translate-x-full" : direction === -1 ? "-translate-x-full" : "translate-x-0";
  const slideFade = animating ? "opacity-0" : "opacity-100";

  return (
    <section className="bg-white">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 lg:grid-cols-2 lg:px-8 lg:py-20">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#00b87a]">
            Global by default
          </p>
          <h2 className="mt-3 text-4xl font-semibold leading-tight sm:text-5xl">
            One account. Hold, convert and pay out like a local.
          </h2>
          <p className="mt-4 max-w-md text-base leading-relaxed text-gray-600">
            Airwallex-grade multi-currency wallets with mid-market FX. Collect in Nairobi, hold
            dollars, pay suppliers in London — without a bank in either city.
          </p>
          <div className="mt-7 grid max-w-md grid-cols-2 gap-2.5">
            {balances.map((b) => (
              <div
                key={b.currency}
                className="flex items-center gap-2.5 rounded-xl border border-gray-200 px-3.5 py-3"
              >
                <CurrencyBadge code={b.currency} size="sm" />
                <div>
                  <p className="text-sm font-extrabold">{b.currency}</p>
                  <p className="numeric text-xs text-gray-500">
                    {formatMoney(b.available, b.currency)}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            {[
              "Kenya",
              "Nigeria",
              "Ghana",
              "South Africa",
              "United Kingdom",
              "United States",
              "EU",
            ].map((c) => (
              <span
                key={c}
                className="rounded-full bg-gray-100 px-3 py-1.5 text-sm font-semibold text-gray-700"
              >
                {c}
              </span>
            ))}
          </div>
        </div>
        <div>
          <div className="relative h-[320px] overflow-hidden rounded-2xl shadow-xl">
            <div className={`absolute inset-0 transition-all duration-300 ${slideShift} ${slideFade}`}>
              <img
                src={slide.img}
                alt={slide.alt}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgb(0 0 0 / 0.10) 0%, transparent 35%, rgb(0 0 0 / 0.88) 100%)",
                }}
              />
              <div className="absolute right-4 top-4 grid size-12 place-items-center rounded-full border border-white/20 bg-white/10 text-xl font-bold text-white backdrop-blur-md">
                {slide.symbol}
              </div>
              <div className="absolute inset-x-0 bottom-0 p-6">
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                  {slide.code}
                </p>
                <h3 className="mt-1 text-2xl font-semibold tracking-tight text-white">
                  {slide.name}
                </h3>
                <p className="numeric mt-1 text-sm font-medium text-white/80">{slide.rate}</p>
                <ul className="mt-3 space-y-1.5">
                  {slide.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-white/85">
                      <Check className="size-4 shrink-0 text-emerald-400" strokeWidth={3} /> {f}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <button
              onClick={prevSlide}
              aria-label="Previous currency"
              className="absolute left-4 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-gray-900 shadow-lg backdrop-blur-sm transition-all hover:bg-white"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              onClick={nextSlide}
              aria-label="Next currency"
              className="absolute right-4 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-gray-900 shadow-lg backdrop-blur-sm transition-all hover:bg-white"
            >
              <ChevronRight className="size-5" />
            </button>
          </div>
          <div className="mt-4 flex items-center justify-center gap-2">
            {currencySlides.map((c, i) => (
              <button
                key={c.code}
                onClick={() => goToSlide(i)}
                aria-label={`Go to ${c.code}`}
                className={`h-2.5 rounded-full transition-all duration-300 ${
                  i === currentIndex ? "w-7 bg-[#00b87a]" : "w-2.5 bg-gray-300 hover:bg-gray-400"
                }`}
              />
            ))}
          </div>
          <div className="mt-4">
            <Link
              to="/register"
              className="block rounded-lg bg-gray-900 py-3 text-center text-sm font-bold text-white transition-colors hover:bg-gray-700"
            >
              Open a global account
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

const CODE_TABS = ["node", "php", "python", "curl"] as const;

const CODE_SNIPPETS: Record<(typeof CODE_TABS)[number], string> = {
  node: `import Pesaflow from "pesaflow-node";

const pesaflow = new Pesaflow(process.env.PESAFLOW_SECRET);

const payment = await pesaflow.payments.create(
  {
    amount: 500000, // KES 5,000.00 in minor units
    currency: "KES",
    email: "customer@example.com",
    reference: "ORDER-12345",
    payment_method: "mpesa",
  },
  { idempotencyKey: "ORDER-12345" },
);

console.log(payment.checkout_url; // send the customer here
// => https://pay.pesaflow.io/ORDER-12345`,
  php: `$pesaflow = new \\Pesaflow\\Client($_ENV['PESAFLOW_SECRET']);

$payment = $pesaflow->payments->create([
    'amount' => 500000, // KES 5,000.00 in minor units
    'currency' => 'KES',
    'email' => 'customer@example.com',
    'reference' => 'ORDER-12345',
    'payment_method' => 'mpesa',
], ['idempotency_key' => 'ORDER-12345']);

// => $payment->checkout_url`,
  python: `import pesaflow

client = pesaflow.Client(api_key=os.environ["PESAFLOW_SECRET"])

payment = client.payments.create(
    amount=500000,  # KES 5,000.00 in minor units
    currency="KES",
    email="customer@example.com",
    reference="ORDER-12345",
    payment_method="mpesa",
    idempotency_key="ORDER-12345",
)

print(payment.checkout_url)
# => https://pay.pesaflow.io/ORDER-12345`,
  curl: `curl https://api.pesaflow.io/api/v1/payments \\
  -H "Authorization: Bearer $PESAFLOW_SECRET" \\
  -H "Idempotency-Key: ORDER-12345" \\
  -d '{
    "amount": 500000,
    "currency": "KES",
    "email": "customer@example.com",
    "reference": "ORDER-12345",
    "payment_method": "mpesa"
  }'`,
};

function highlightCode(code: string, lang: string) {
  const tokens = code.split(/(\s+)/);
  return (
    <>
      {tokens.map((token, i) => {
        if (!token.trim()) return <span key={i}>{token}</span>;

        const isKeyword = /^(import|from|const|let|var|function|return|if|else|for|while|async|await|try|catch|new|class|extends|super|this|typeof|instanceof|in|of|public|private|protected|static|export|default|interface|type|enum|then|finally|throw|switch|case|break|continue|do|yield|delete|void|with|debugger)\b/.test(token);
        const isString = /^('.*?'|".*?"|`.*?`)$/.test(token);
        const isNumber = /^\d+(\.\d+)?$/.test(token);
        const isComment = /^\/\/.*$/.test(token) || /^\/\*/.test(token) || /\*\/$/.test(token);
        const isFunction = /^[a-zA-Z_$][\w$]*(?=\s*\()/.test(token);
        const isDecorator = /^@\w+/.test(token);
        const isOperator = /^[=+\-*/%<>!&|^~?:]+$/.test(token);
        const isPunctuation = /^[{}()\[\],.;]+$/.test(token);
        const isVariable = /^\$\w+/.test(token);
        const isImport = /^import|from$/.test(token);
        const isArrow = /^=>$/.test(token);

        let colorClass = "text-gray-100";
        if (isComment) colorClass = "text-gray-500 italic";
        else if (isString) colorClass = "text-green-300";
        else if (isNumber) colorClass = "text-yellow-300";
        else if (isKeyword) colorClass = "text-pink-300";
        else if (isFunction) colorClass = "text-blue-300";
        else if (isDecorator) colorClass = "text-purple-300";
        else if (isOperator) colorClass = "text-gray-300";
        else if (isPunctuation) colorClass = "text-gray-400";
        else if (isVariable) colorClass = "text-cyan-300";
        else if (isImport) colorClass = "text-pink-300";
        else if (isArrow) colorClass = "text-gray-300";

        // Special handling for specific languages
        if (lang === "curl") {
          if (/^-H|^-d|^curl/.test(token)) colorClass = "text-pink-300";
          else if (/^https?:\/\//.test(token)) colorClass = "text-green-300";
          else if (/^\$/.test(token)) colorClass = "text-cyan-300";
          else if (/^\{|\}$|\[|\]/.test(token)) colorClass = "text-gray-400";
          else if (/^"[^"]*":/.test(token)) colorClass = "text-blue-300";
          else if (/^"[^"]*"$/.test(token)) colorClass = "text-green-300";
        }

        if (lang === "php") {
          if (/^\$[\w_]+/.test(token)) colorClass = "text-cyan-300";
          if (/^->/.test(token)) colorClass = "text-gray-300";
          if (/^::/.test(token)) colorClass = "text-gray-300";
        }

        if (lang === "python") {
          if (/^self\b/.test(token)) colorClass = "text-cyan-300";
          if (/^def|^class|^import|^from|^as|^with|^lambda|^yield|^global|^nonlocal/.test(token)) colorClass = "text-pink-300";
        }

        if (lang === "json") {
          if (/^"[^"]*":/.test(token)) colorClass = "text-blue-300";
          else if (/^"[^"]*"$/.test(token)) colorClass = "text-green-300";
          else if (/^(true|false|null)\b/.test(token)) colorClass = "text-pink-300";
          else if (/^\d+(\.\d+)?$/.test(token)) colorClass = "text-yellow-300";
          else if (/^[{}[\],:]+$/.test(token)) colorClass = "text-gray-400";
        }

        return <span key={i} className={colorClass}>{token}</span>;
      })}
    </>
  );
}

function CodeSection() {
  const [tab, setTab] = useState<(typeof CODE_TABS)[number]>("node");
  const [copied, setCopied] = useState(false);
  return (
    <section className="bg-gray-50">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 lg:grid-cols-2 lg:px-8 lg:py-20">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#00b87a]">
            Developer experience
          </p>
          <h2 className="mt-3 text-4xl font-semibold leading-tight sm:text-5xl">
            Stripe-grade SDKs, Paystack-simple integration.
          </h2>
          <p className="mt-4 max-w-md text-base leading-relaxed text-gray-600">
            Idiomatic libraries in four languages, type-safe webhooks and an idempotency-first API.
            Most teams ship their first live payment in an afternoon.
          </p>
          <ul className="mt-7 space-y-3 text-base">
            {[
              ["Typed SDKs", "Node, PHP, Python + OpenAPI spec for the rest"],
              ["Sandbox that behaves", "STK simulator, test cards, webhook replays"],
              ["Copy-paste webhooks", "Verify with two lines — samples for every event"],
            ].map(([t, b]) => (
              <li key={t} className="flex gap-3">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[#00b87a] text-white">
                  <Check className="size-3.5" strokeWidth={3.5} />
                </span>
                <span>
                  <span className="font-bold text-gray-900">{t} — </span>
                  <span className="text-gray-600">{b}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0d1117] shadow-[0_8px_32px_rgb(0_0_0/0.4)]">
          <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-3">
            <div className="flex gap-1.5">
              <span className="size-3 rounded-full bg-red-500/80" />
              <span className="size-3 rounded-full bg-yellow-500/80" />
              <span className="size-3 rounded-full bg-green-500/80" />
            </div>
            {CODE_TABS.map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={cn(
                  "rounded-lg px-3 py-1.5 font-mono text-xs font-medium transition-colors",
                  tab === t ? "bg-white/10 text-white" : "text-white/50 hover:text-white/80 hover:bg-white/5",
                )}
              >
                {t}
              </button>
            ))}
            <button
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(CODE_SNIPPETS[tab]);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1200);
                } catch {
                  /* noop */
                }
              }}
              className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-white/60 hover:bg-white/5 hover:text-white hover:border-white/20 transition-colors"
            >
              {copied ? (
                <Check className="size-3.5 text-[#00b87a]" />
              ) : (
                <Copy className="size-3.5" />
              )}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <pre className="font-mono max-h-[420px] overflow-auto p-6 text-sm leading-relaxed text-gray-100">
            {highlightCode(CODE_SNIPPETS[tab], tab)}
          </pre>
        </div>
      </div>
    </section>
  );
}

function Home() {
  return (
    <div id="top" className="min-h-screen bg-white text-gray-900">
      <TopBanner />
      <SiteHeader />
      <main>
        <Hero />
        <FeatureRows />
        <MarketBand />
        <FlowAndPricing />
        <Developers />
        <CodeSection />
        <SocialProof />
        <GlobalSection />
        <FinalCta />
      </main>
      <SiteFooter />
    </div>
  );
}