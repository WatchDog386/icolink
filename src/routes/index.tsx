import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  Building2,
  Check,
  ChevronDown,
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
    <div className="bg-[#011b33] text-center text-[13px] text-white/90">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-2.5 gap-y-1 px-4 py-2.5">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
          <span className="relative flex size-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex size-1.5 rounded-full bg-emerald-400" />
          </span>
          New
        </span>
        <span className="text-white/85">
          M-Pesa Daraja, Airtel Money and cards — live in one sandbox.
        </span>
        <Link
          to="/register"
          className="font-bold text-emerald-300 transition-colors hover:text-emerald-200"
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
    <header className="sticky top-0 z-50 bg-transparent">
      <div className="mx-auto flex h-20 max-w-7xl items-center gap-6 px-4 lg:px-8">
        <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label="PesaFlow home">
          <LogoMark />
          <span className="font-display text-[20px] font-extrabold leading-none tracking-[-0.02em]">
            <span className="text-[#011b33]">Pesa</span>
            <span className="text-[#3f8f6e]">Flow</span>
          </span>
        </Link>

        <nav className="ml-auto hidden items-center gap-1 text-[14.5px] font-medium text-[#3c4d64] xl:flex">
          <div className="group relative">
            <button className="flex items-center gap-1 rounded-lg px-3.5 py-2.5 transition-colors hover:bg-[#f1f5f9] hover:text-[#011b33]">
              Why PesaFlow{" "}
              <ChevronDown className="size-3.5 transition-transform group-hover:rotate-180" />
            </button>
            <div className="invisible absolute left-0 top-full w-[560px] translate-y-2 pt-2 opacity-0 transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
              <div className="grid grid-cols-2 gap-1 rounded-2xl border border-[#e3e9f1] bg-white p-3 shadow-[0_24px_64px_rgb(1_27_51/0.16)]">
                <div>
                  {whyMenu.map((m) => (
                    <a
                      key={m.title}
                      href="#why"
                      className="flex gap-3 rounded-xl p-3 transition-colors hover:bg-[#f8fafc]"
                    >
                      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-emerald-50 text-[#00a36d]">
                        <m.icon className="size-5" />
                      </span>
                      <span>
                        <span className="block text-[14px] font-bold text-[#011b33]">
                          {m.title}
                        </span>
                        <span className="mt-0.5 block text-[12.5px] leading-snug text-[#8a9bb0]">
                          {m.body}
                        </span>
                      </span>
                    </a>
                  ))}
                </div>
                <div className="rounded-xl bg-[#f8fafc] p-4">
                  <p className="px-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#8a9bb0]">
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
                      className="mt-1 flex items-center gap-2.5 rounded-lg px-2 py-2 text-[13.5px] font-semibold text-[#011b33] transition-colors hover:bg-white hover:shadow-sm"
                    >
                      <s.icon className="size-4 text-[#00a36d]" /> {s.label}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <a
            href="#customers"
            className="rounded-lg px-3.5 py-2.5 transition-colors hover:bg-[#f1f5f9] hover:text-[#011b33]"
          >
            Customers
          </a>

          <div className="group relative">
            <button className="flex items-center gap-1 rounded-lg px-3.5 py-2.5 transition-colors hover:bg-[#f1f5f9] hover:text-[#011b33]">
              Learn <ChevronDown className="size-3.5 transition-transform group-hover:rotate-180" />
            </button>
            <div className="invisible absolute left-0 top-full w-[340px] translate-y-2 pt-2 opacity-0 transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
              <div className="rounded-2xl border border-[#e3e9f1] bg-white p-2 shadow-[0_24px_64px_rgb(1_27_51/0.16)]">
                {learnMenu.map((m) => (
                  <a
                    key={m.title}
                    href="#why"
                    className="flex gap-3 rounded-xl p-3 transition-colors hover:bg-[#f8fafc]"
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-sky-50 text-sky-600">
                      <m.icon className="size-5" />
                    </span>
                    <span>
                      <span className="block text-[14px] font-bold text-[#011b33]">{m.title}</span>
                      <span className="mt-0.5 block text-[12.5px] leading-snug text-[#8a9bb0]">
                        {m.body}
                      </span>
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>

          <a
            href="#developers"
            className="rounded-lg px-3.5 py-2.5 transition-colors hover:bg-[#f1f5f9] hover:text-[#011b33]"
          >
            Developers
          </a>
          <a
            href="#flow"
            className="rounded-lg px-3.5 py-2.5 transition-colors hover:bg-[#f1f5f9] hover:text-[#011b33]"
          >
            How it works
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <button className="hidden items-center gap-1.5 rounded-lg border border-[#e3e9f1] px-2.5 py-2 text-[13px] font-bold text-[#011b33] transition-colors hover:border-[#00b87a] md:inline-flex">
            <Globe className="size-4 text-[#5b6b82]" /> KE
            <ChevronDown className="size-3.5 text-[#8a9bb0]" />
          </button>
          <Link
            to="/login"
            className="hidden rounded-lg px-4 py-2.5 text-[14.5px] font-bold text-[#011b33] transition-colors hover:bg-[#f1f5f9] sm:inline"
          >
            Login
          </Link>
          <Link
            to="/register"
            className="hidden items-center gap-1.5 rounded-[4px] bg-[#3f8f6e] px-5 py-2.5 text-[14.5px] font-bold text-white transition-colors hover:bg-[#357a5e] sm:inline-flex"
          >
            Create free account
          </Link>
          <button
            className="grid size-10 place-items-center rounded-lg border border-[#e3e9f1] text-[#011b33] xl:hidden"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div className="border-t border-[#eef2f7] bg-white px-4 pb-6 pt-3 xl:hidden">
          <nav className="grid gap-1 text-[15px] font-semibold text-[#011b33]">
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
                className="rounded-lg px-3 py-2.5 transition-colors hover:bg-[#f1f5f9]"
              >
                {label}
              </a>
            ))}
          </nav>
          <div className="mt-4 grid gap-2">
            <Link
              to="/register"
              onClick={() => setMobileOpen(false)}
              className="rounded-[4px] bg-[#3f8f6e] py-3 text-center text-[15px] font-bold text-white"
            >
              Create free account
            </Link>
            <Link
              to="/login"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg border border-[#e3e9f1] py-3 text-center text-[15px] font-bold text-[#011b33]"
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
      {/* Same treatment as paystack.com: world map cropped in a circle on the
          right — frozen on Africa, map colors untouched. */}
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute inset-x-[-30%] top-[-48%] h-[66%] overflow-hidden rounded-[50%] sm:inset-x-[-20%] lg:inset-x-auto lg:left-[44%] lg:top-0 lg:h-full lg:w-[56%] lg:rounded-full">
          <PaystackHeroMap region={region} />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-white/30 via-transparent to-white lg:bg-gradient-to-r lg:from-white lg:via-white/10 lg:to-transparent" />
      </div>
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 pt-14 lg:min-h-[660px] lg:grid-cols-2 lg:px-8 lg:pb-24 lg:pt-20">
        <div>
          <h1 className="max-w-xl text-[34px] font-semibold leading-[1.08] tracking-[-0.02em] text-[#011b33] sm:text-[46px]">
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
          <p className="mt-5 max-w-lg text-[16px] leading-relaxed text-[#5b6b82]">
            PesaFlow helps businesses get paid by anyone, anywhere in the world. One integration for
            M-Pesa, Airtel Money and cards — with reconciliation, payouts and fraud tools built in.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-3">
            <Link
              to="/register"
              className="inline-flex h-[50px] items-center rounded-[4px] bg-[#3f8f6e] px-7 text-[15.5px] font-bold text-white transition-colors hover:bg-[#357a5e]"
            >
              Create a free account
            </Link>
            <Link to="/dashboard" className="group text-[15.5px] font-bold text-[#011b33]">
              or Contact Sales
              <span className="mt-0.5 block h-0.5 max-w-0 bg-[#00b87a] transition-all duration-300 group-hover:max-w-full" />
            </Link>
          </div>
          <dl className="mt-10 grid max-w-lg grid-cols-3 divide-x divide-white/15 rounded-[4px] bg-[#011b33] py-4">
            {[
              ["99.95%", "Uptime target"],
              ["< 3s", "STK dispatch"],
              ["T+1", "Settlement"],
            ].map(([k, v]) => (
              <div key={v} className="px-5">
                <dt className="numeric text-[22px] font-semibold tracking-tight text-white">{k}</dt>
                <dd className="mt-0.5 text-[12px] font-medium text-white/60">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative hidden min-h-[440px] lg:block" aria-hidden>
          <div className="absolute bottom-8 left-0 w-[250px] rounded-xl border border-[#0b2b4b]/10 bg-white p-4 shadow-[0_12px_32px_rgb(1_27_51/0.14)]">
            <p className="text-[13px] font-extrabold text-[#011b33]">
              Nairobi <span className="text-[#00a36d]">● Live</span>
            </p>
            <p className="mt-1 text-[12.5px] leading-snug text-[#5b6b82]">
              M-Pesa STK + Airtel Money live
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function FeatureRows() {
  return (
    <section id="why" className="bg-white">
      <div className="mx-auto max-w-7xl px-4 py-20 lg:px-8 lg:py-28">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="flex items-center gap-3 text-[12px] font-bold uppercase tracking-[0.18em] text-[#3f8f6e]">
              <span className="h-px w-8 bg-[#3f8f6e]" /> Why PesaFlow
            </p>
            <h2 className="mt-4 max-w-xl text-[34px] font-extrabold leading-[1.08] tracking-[-0.02em] text-[#011b33] sm:text-[44px]">
              Infrastructure, not a wrapper
            </h2>
          </div>
          <p className="max-w-sm text-[15px] leading-relaxed text-[#5b6b82]">
            Ledger integrity, reconciliation and payouts live in the core — not bolted on
            afterwards.
          </p>
        </div>

        <div className="mt-16">
          <div className="grid gap-10 py-12 lg:grid-cols-[72px_minmax(0,5fr)_minmax(0,6fr)] lg:py-16">
            <span className="numeric text-[13px] font-bold text-[#8a9bb0]">01</span>
            <div>
              <h3 className="text-[24px] font-extrabold tracking-tight text-[#011b33]">
                Checkout customers love
              </h3>
              <p className="mt-3 max-w-md text-[15px] leading-relaxed text-[#5b6b82]">
                One integration, every rail. Branded STK push, Airtel Money and cards — tuned for
                conversion, with smart retries and provider routing built in.
              </p>
              <p className="mt-5 text-[13.5px] font-bold leading-loose text-[#011b33]">
                {methodChips.join("  ·  ")}
              </p>
              <Link
                to="/pay/$reference"
                params={{ reference: "ORDER-12345" }}
                className="mt-5 inline-flex items-center gap-1 text-[14px] font-bold text-[#3f8f6e]"
              >
                Try the live checkout <ChevronRight className="size-4" />
              </Link>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#8a9bb0]">
                Checkout conversion
              </p>
              <div className="mt-4 max-w-sm space-y-4">
                {[
                  ["M-Pesa STK", 92, "#3f8f6e"],
                  ["Airtel Money", 78, "#0a9cc6"],
                  ["Card", 71, "#011b33"],
                ].map(([label, v, color]) => (
                  <div key={label as string}>
                    <div className="mb-1.5 flex justify-between text-[13px] font-bold text-[#011b33]">
                      <span>{label}</span>
                      <span className="numeric">{v}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-[#eef2f7]">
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

          <div className="grid gap-10 py-12 lg:grid-cols-[72px_minmax(0,5fr)_minmax(0,6fr)] lg:py-16">
            <span className="numeric text-[13px] font-bold text-[#8a9bb0]">02</span>
            <div>
              <h3 className="text-[24px] font-extrabold tracking-tight text-[#011b33]">
                Developer-first
              </h3>
              <p className="mt-3 max-w-md text-[15px] leading-relaxed text-[#5b6b82]">
                Predictable REST, typed SDKs and a sandbox that behaves like production — from
                weekend projects to products serving hundreds of thousands.
              </p>
              <ul className="mt-6 space-y-2.5 text-[14.5px] text-[#011b33]">
                {[
                  "Sandbox keys that never move real money",
                  "Idempotency-Key on every mutation",
                  "Webhook replays from the dashboard",
                ].map((t) => (
                  <li key={t} className="flex gap-2.5">
                    <Check className="mt-0.5 size-5 shrink-0 text-[#3f8f6e]" strokeWidth={3} /> {t}
                  </li>
                ))}
              </ul>
              <Link
                to="/dashboard/developers"
                className="mt-6 inline-flex items-center gap-1 text-[14px] font-bold text-[#3f8f6e]"
              >
                API quickstart <ChevronRight className="size-4" />
              </Link>
            </div>
            <div>
              <pre className="numeric max-w-md overflow-x-auto rounded-lg bg-[#011b33] p-5 text-[12px] leading-relaxed text-emerald-100/90">
                {`POST /api/v1/payments
→ 201 Created
→ checkout_url + PENDING`}
              </pre>
              <p className="mt-3 max-w-md text-[12.5px] text-[#8a9bb0]">
                Returns a checkout URL plus a payment in PENDING state. Verify by polling or webhook
                — your choice.
              </p>
            </div>
          </div>

          <div className="grid gap-10 py-12 lg:grid-cols-[72px_minmax(0,5fr)_minmax(0,6fr)] lg:py-16">
            <span className="numeric text-[13px] font-bold text-[#8a9bb0]">03</span>
            <div>
              <h3 className="text-[24px] font-extrabold tracking-tight text-[#011b33]">
                Money you can prove
              </h3>
              <p className="mt-3 max-w-md text-[15px] leading-relaxed text-[#5b6b82]">
                Every shilling posts as a balanced double-entry. Balances derive from immutable
                journal lines — never a SUM over transactions — and retries are safe by
                construction.
              </p>
              <p className="numeric mt-5 text-[13px] font-bold text-[#3f8f6e]">
                Idempotency-Key: ORDER-12345
              </p>
              <p className="mt-1.5 text-[13px] text-[#5b6b82]">
                Sent 3×, charged 1×. A retried request returns the original payment.
              </p>
            </div>
            <div className="numeric max-w-md text-[12.5px]">
              {[
                ["Dr Clearing", "5,000.00"],
                ["Cr M-Pesa suspense", "5,000.00"],
                ["Dr Fees receivable", "85.00"],
                ["Cr Revenue – fees", "85.00"],
              ].map(([k, v]) => (
                <p key={k} className="flex justify-between py-2.5">
                  <span className="text-[#8a9bb0]">{k}</span>
                  <span className="font-bold text-[#011b33]">{v}</span>
                </p>
              ))}
              <p className="mt-3 inline-flex items-center gap-1.5 text-[12.5px] font-bold text-[#3f8f6e]">
                <Check className="size-4" strokeWidth={3.5} /> Balanced · immutable
              </p>
            </div>
          </div>

          <div className="grid gap-10 py-12 lg:grid-cols-[72px_minmax(0,5fr)_minmax(0,6fr)] lg:py-16">
            <span className="numeric text-[13px] font-bold text-[#8a9bb0]">04</span>
            <div>
              <h3 className="text-[24px] font-extrabold tracking-tight text-[#011b33]">
                Delivery &amp; defense
              </h3>
              <p className="mt-3 max-w-md text-[15px] leading-relaxed text-[#5b6b82]">
                Signed, timestamped webhooks with exponential-backoff retries — and velocity, device
                and blocklist signals scoring every payment before money moves.
              </p>
              <div className="mt-6 max-w-md">
                <div className="flex items-baseline justify-between">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#8a9bb0]">
                    Portfolio risk
                  </p>
                  <p className="numeric text-[13px] font-extrabold text-[#0a7a55]">12/100 · Low</p>
                </div>
                <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-[#eef2f7]">
                  <div className="h-full w-[12%] rounded-full bg-[#3f8f6e]" />
                </div>
                <p className="mt-2.5 text-[12.5px] text-[#5b6b82]">
                  312 attempts blocked this week · zero chargebacks on M-Pesa rails.
                </p>
              </div>
            </div>
            <div className="numeric max-w-md text-[12.5px]">
              {[
                ["payment.success", "200 · 1 try", true],
                ["payout.success", "200 · 1 try", true],
                ["payment.failed", "500 · retry 2/5", false],
              ].map(([e, s, ok]) => (
                <p key={e as string} className="flex items-center justify-between py-2.5">
                  <span className="font-bold text-[#011b33]">{e}</span>
                  <span className={ok ? "font-bold text-[#0a7a55]" : "font-bold text-[#b7791f]"}>
                    {s}
                  </span>
                </p>
              ))}
              <p className="mt-3 text-[12.5px] text-[#8a9bb0]">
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
    <section id="flow" className="bg-[#f8fafc]">
      <div className="mx-auto max-w-7xl px-4 py-20 lg:px-8">
        <h2 className="text-[30px] font-extrabold text-[#011b33]">The payment lifecycle</h2>
        <p className="mt-2 max-w-2xl text-[15px] text-[#5b6b82]">
          Every state transition is validated by a state machine and written to an immutable audit
          trail.
        </p>
        <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-5 lg:gap-6">
          {steps.map((s) => (
            <li key={s.n}>
              <span className="numeric text-xs font-extrabold text-[#3f8f6e]">{s.n}</span>
              <h3 className="mt-2 text-[15px] font-bold text-[#011b33]">{s.title}</h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[#5b6b82]">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
function Developers() {
  return (
    <section id="developers" className="bg-[#011b33]">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-20 lg:grid-cols-2 lg:items-center lg:px-8 lg:py-24">
        <div>
          <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-emerald-300">
            Developers
          </p>
          <h2 className="mt-3 text-[30px] font-extrabold leading-tight text-white sm:text-[36px]">
            Built for developers, trusted by finance teams
          </h2>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/70">
            Versioned REST API, consistent envelopes with request IDs, sandbox keys, signed webhooks
            and OpenAPI docs. Merchant-scoped data — no cross-tenant access, ever.
          </p>
          <ul className="mt-7 space-y-3 text-[14.5px] text-white/85">
            {[
              "pk_test / sk_test sandbox keys that never move real money",
              "Idempotency-Key on every mutating endpoint",
              "Webhook replay and delivery logs in the dashboard",
              "Test STK push simulator — no real phone needed",
            ].map((t) => (
              <li key={t} className="flex gap-2.5">
                <Check className="mt-0.5 size-5 shrink-0 text-emerald-400" strokeWidth={3} /> {t}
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
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0a2540] shadow-[0_24px_64px_rgb(0_0_0/0.35)]">
          <div className="flex items-center gap-2 border-b border-white/10 px-5 py-3.5 text-[12px] font-bold uppercase tracking-[0.12em] text-white/50">
            <Lock className="size-3.5" /> Response envelope
          </div>
          <pre className="numeric overflow-x-auto p-6 text-[12.5px] leading-relaxed text-emerald-100/90">{`{
  "status": true,
  "message": "Payment initialized",
  "data": {
    "payment_id": "pay_01JX9K2M",
    "reference": "ORDER-12345",
    "status": "pending",
    "checkout_url": "https://pay.pesaflow.io/ORDER-12345"
  },
  "request_id": "req_7f21c9a"
}`}</pre>
          <div className="flex items-center justify-between border-t border-white/10 px-6 py-4">
            <span className="numeric text-xs text-white/50">
              99.95% uptime · &lt; 3s STK dispatch
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-bold text-emerald-300">
              <span className="size-1.5 rounded-full bg-emerald-400" /> All systems live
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
      <span className="grid size-12 shrink-0 place-items-center rounded-full bg-[#011b33] text-xs font-bold text-white">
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
      <div className="mx-auto max-w-7xl px-4 pb-20 lg:px-8">
        <div className="relative overflow-hidden rounded-[4px]">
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
                "linear-gradient(100deg, rgb(1 27 51 / 0.88) 20%, rgb(1 27 51 / 0.45) 55%, transparent 80%)",
            }}
          />
          <div className="absolute inset-0 flex flex-col justify-center p-8 sm:p-12 lg:p-16">
            <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-emerald-300">
              Built for Kenya
            </p>
            <h2 className="mt-3 max-w-md text-[30px] font-extrabold leading-tight tracking-[-0.02em] text-white sm:text-[38px]">
              From market stalls to nationwide chains
            </h2>
            <p className="mt-3 max-w-md text-[15px] leading-relaxed text-white/70">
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
                  <p className="numeric text-[26px] font-extrabold text-white">{k}</p>
                  <p className="mt-0.5 text-[12.5px] text-white/60">{v}</p>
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
      <div className="mx-auto max-w-7xl px-4 py-20 lg:px-8">
        <h2 className="text-center text-[30px] font-extrabold text-[#011b33]">
          Powering growth for amazing businesses
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-center text-[15px] text-[#5b6b82]">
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
              className="flex flex-col rounded-2xl border border-[#e3e9f1] bg-[#f8fafc] p-6"
            >
              <blockquote className="flex-1 text-[14.5px] leading-relaxed text-[#011b33]">
                “{t.quote}”
              </blockquote>
              <figcaption className="mt-5 flex items-center gap-3 border-t border-[#e3e9f1] pt-4">
                <PhotoAvatar src={t.img} alt={t.name} initials={t.initials} />
                <span>
                  <span className="block text-sm font-bold text-[#011b33]">{t.name}</span>
                  <span className="block text-[13px] text-[#8a9bb0]">{t.role}</span>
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
    <section className="bg-[#f8fafc]">
      <div className="mx-auto max-w-7xl px-4 py-16 text-center lg:px-8">
        <h2 className="text-[32px] font-extrabold text-[#011b33]">Try PesaFlow now</h2>
        <p className="mx-auto mt-2 max-w-md text-[15px] text-[#5b6b82]">
          Start accepting M-Pesa, Airtel Money and cards in just 30 minutes.
        </p>
        <Link
          to="/register"
          className="mt-7 inline-flex h-[48px] items-center gap-2 rounded-lg bg-[#00b87a] px-8 text-[15px] font-bold text-white shadow-[0_6px_16px_rgb(0_184_122/0.35)] transition-all hover:-translate-y-px hover:bg-[#00a36d]"
        >
          Create a free account <ArrowRight className="size-4" />
        </Link>
        <p className="mt-4 text-[13px] text-[#8a9bb0]">Free in sandbox · No card required</p>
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
    <footer className="bg-[#011b33]">
      <div className="mx-auto max-w-7xl px-4 py-14 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[1.2fr_repeat(5,1fr)]">
          <div>
            <span className="flex items-center gap-2">
              <LogoMark />
              <span className="font-display text-[17px] font-extrabold text-white">PesaFlow</span>
            </span>
            <p className="mt-4 max-w-[220px] text-[13.5px] leading-relaxed text-white/60">
              Modern payments for Kenya. The Pavilion, Lower Kabete Road, Westlands, Nairobi.
            </p>
            <p className="mt-4 text-[13px] font-semibold text-white">hello@pesaflow.io</p>
          </div>
          {cols.map((c) => (
            <div key={c.title}>
              <p className="text-[13px] font-bold text-white">{c.title}</p>
              <ul className="mt-3.5 space-y-2.5">
                {c.links.map((l) => (
                  <li key={l}>
                    <a href="#top" className="text-[13.5px] text-white/60 hover:text-emerald-300">
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-[13px] text-white/50">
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

function GlobalSection() {
  return (
    <section className="bg-white">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 lg:grid-cols-2 lg:px-8 lg:py-24">
        <div>
          <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-[#00a36d]">
            Global by default
          </p>
          <h2 className="mt-3 text-[30px] font-extrabold leading-tight sm:text-[38px]">
            One account. Hold, convert and pay out like a local.
          </h2>
          <p className="mt-4 max-w-md text-[15.5px] leading-relaxed text-[#5b6b82]">
            Airwallex-grade multi-currency wallets with mid-market FX. Collect in Nairobi, hold
            dollars, pay suppliers in London — without a bank in either city.
          </p>
          <div className="mt-7 grid max-w-md grid-cols-2 gap-2.5">
            {balances.map((b) => (
              <div
                key={b.currency}
                className="flex items-center gap-2.5 rounded-xl border border-[#e3e9f1] px-3.5 py-3"
              >
                <CurrencyBadge code={b.currency} size="sm" />
                <div>
                  <p className="text-[13px] font-extrabold">{b.currency}</p>
                  <p className="numeric text-[11.5px] text-[#8a9bb0]">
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
                className="rounded-full bg-[#f1f5f9] px-3 py-1.5 text-[12.5px] font-semibold text-[#3c4d64]"
              >
                {c}
              </span>
            ))}
          </div>
        </div>
        <div className="overflow-hidden rounded-2xl border border-[#e3e9f1] shadow-[0_12px_32px_rgb(1_27_51/0.08)]">
          <div className="flex items-center justify-between border-b border-[#eef2f7] bg-[#f8fafc] px-5 py-3.5">
            <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#8a9bb0]">
              Live FX board
            </p>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#0a7a55]">
              <span className="size-1.5 animate-pulse rounded-full bg-[#00b87a]" /> Mid-market +
              0.5%
            </span>
          </div>
          <table className="w-full text-sm">
            <tbody>
              {fxRates.map((r) => (
                <tr
                  key={r.pair}
                  className="border-b border-[#eef2f7] last:border-0 hover:bg-[#f8fafc]"
                >
                  <td className="px-5 py-3.5">
                    <span className="flex items-center gap-2.5">
                      <CurrencyBadge code={r.from} size="sm" />
                      <span className="numeric text-[13.5px] font-extrabold">{r.pair}</span>
                    </span>
                  </td>
                  <td className="numeric px-5 py-3.5 text-right text-[13.5px] font-bold">
                    {r.rate}
                  </td>
                  <td
                    className={cn(
                      "px-5 py-3.5 text-right text-[12.5px] font-bold",
                      r.change >= 0 ? "text-[#0a7a55]" : "text-[#b42318]",
                    )}
                  >
                    {r.change >= 0 ? "+" : ""}
                    {r.change}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="px-5 py-3.5">
            <Link
              to="/register"
              className="block rounded-lg bg-[#011b33] py-3 text-center text-sm font-bold text-white transition-colors hover:bg-[#00a36d]"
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

function CodeSection() {
  const [tab, setTab] = useState<(typeof CODE_TABS)[number]>("node");
  const [copied, setCopied] = useState(false);
  return (
    <section className="bg-[#f8fafc]">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 lg:grid-cols-2 lg:px-8 lg:py-24">
        <div>
          <p className="text-[12px] font-bold uppercase tracking-[0.18em] text-[#00a36d]">
            Developer experience
          </p>
          <h2 className="mt-3 text-[30px] font-extrabold leading-tight sm:text-[38px]">
            Stripe-grade SDKs, Paystack-simple integration.
          </h2>
          <p className="mt-4 max-w-md text-[15.5px] leading-relaxed text-[#5b6b82]">
            Idiomatic libraries in four languages, type-safe webhooks and an idempotency-first API.
            Most teams ship their first live payment in an afternoon.
          </p>
          <ul className="mt-7 space-y-3 text-[14.5px]">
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
                  <span className="font-bold text-[#011b33]">{t} — </span>
                  <span className="text-[#5b6b82]">{b}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="overflow-hidden rounded-2xl border border-[#0b2b4b]/20 bg-[#011b33] shadow-[0_24px_64px_rgb(1_27_51/0.3)]">
          <div className="flex items-center gap-1 border-b border-white/10 px-4 pt-3">
            {CODE_TABS.map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={cn(
                  "rounded-t-lg px-4 py-2.5 font-mono text-[12.5px] font-bold transition-colors",
                  tab === t ? "bg-white/[0.08] text-white" : "text-white/45 hover:text-white/80",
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
              className="ml-auto mb-2 inline-flex items-center gap-1.5 rounded-md border border-white/15 px-2.5 py-1.5 text-[11.5px] font-bold text-white/70 hover:bg-white/10 hover:text-white"
            >
              {copied ? (
                <Check className="size-3.5 text-emerald-300" />
              ) : (
                <Copy className="size-3.5" />
              )}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <pre className="numeric max-h-[380px] overflow-auto p-5 text-[12.5px] leading-relaxed text-emerald-100/90">
            {CODE_SNIPPETS[tab]}
          </pre>
        </div>
      </div>
    </section>
  );
}

function Home() {
  return (
    <div id="top" className="min-h-screen bg-white text-[#011b33]">
      <TopBanner />
      <SiteHeader />
      <main>
        <Hero />
        <FeatureRows />
        <MarketBand />
        <FlowAndPricing />
        <GlobalSection />
        <Developers />
        <CodeSection />
        <SocialProof />
        <FinalCta />
      </main>
      <SiteFooter />
    </div>
  );
}
