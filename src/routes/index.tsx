import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BarChart3,
  Check,
  CreditCard,
  Layers,
  Lock,
  RefreshCcw,
  Smartphone,
  Wallet,
  Webhook,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "PesaFlow — One Payment API for Kenya" },
      {
        name: "description",
        content:
          "Accept M-Pesa, Airtel Money and card payments with one API, one dashboard and a double-entry ledger built for Kenyan businesses.",
      },
      { property: "og:title", content: "PesaFlow — One Payment API for Kenya" },
      {
        property: "og:description",
        content: "Accept M-Pesa, Airtel Money and card payments with one API and one dashboard.",
      },
    ],
  }),
  component: Home,
});

const features = [
  { icon: Smartphone, title: "Mobile money first", body: "M-Pesa STK push and Airtel Money collections with callbacks, verification and status polling handled for you." },
  { icon: CreditCard, title: "Cards via licensed processors", body: "Hosted fields and tokenization. No PAN or CVV ever touches your servers or ours." },
  { icon: Layers, title: "Double-entry ledger", body: "Balances are derived from immutable ledger entries, not a SUM over transactions." },
  { icon: Webhook, title: "Signed webhooks", body: "Timestamped, signed, retried with exponential backoff and a full delivery log you can replay." },
  { icon: RefreshCcw, title: "Idempotent by default", body: "Send an Idempotency-Key and a retried request returns the original payment instead of charging twice." },
  { icon: Wallet, title: "Payouts and settlements", body: "T+1 settlement batches, balance checks, risk rules and M-Pesa B2C or bank payouts." },
];

const flow = [
  { step: "01", title: "Initialize", body: "Your server calls POST /api/v1/payments with amount in minor units and an idempotency key." },
  { step: "02", title: "Checkout", body: "Customer is sent to hosted checkout and picks M-Pesa, Airtel Money or card." },
  { step: "03", title: "Authorize", body: "PesaFlow talks to the provider, records every attempt and writes ledger entries." },
  { step: "04", title: "Notify", body: "A signed webhook hits your endpoint; you verify and fulfil the order." },
  { step: "05", title: "Settle", body: "Funds are netted of fees, batched into a settlement and paid out to your account." },
];

const snippet = `POST /api/v1/payments
Authorization: Bearer sk_live_••••
Idempotency-Key: ORDER-12345

{
  "amount": 500000,
  "currency": "KES",
  "email": "customer@example.com",
  "reference": "ORDER-12345",
  "payment_method": "mpesa"
}`;

function Home() {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3.5 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground font-display text-sm font-bold">
              PF
            </span>
            <span className="font-display text-base font-bold">PesaFlow</span>
          </Link>
          <nav className="ml-4 hidden items-center gap-6 text-sm text-muted-foreground md:flex">
            <a href="#products" className="hover:text-foreground">Products</a>
            <a href="#flow" className="hover:text-foreground">How it works</a>
            <a href="#pricing" className="hover:text-foreground">Pricing</a>
            <a href="#developers" className="hover:text-foreground">Developers</a>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <Link to="/login" className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted">
              Sign in
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-sm font-semibold text-primary-foreground"
            >
              Create account <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </header>

      <section className="hero-gradient">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-20 lg:grid-cols-2 lg:items-center lg:px-8 lg:py-28">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-sidebar-border bg-sidebar-accent px-3 py-1 text-xs font-medium text-sidebar-accent-foreground">
              <span className="size-1.5 rounded-full bg-accent" /> Now in sandbox for Kenyan merchants
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.05] text-sidebar-accent-foreground sm:text-5xl">
              One payment API for M-Pesa, Airtel Money and cards.
            </h1>
            <p className="mt-5 max-w-lg text-base text-sidebar-foreground/80">
              PesaFlow gives Kenyan businesses a single integration, a hosted checkout and a
              double-entry ledger — with reconciliation, payouts and signed webhooks built in.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground"
              >
                Start accepting payments <ArrowRight className="size-4" />
              </Link>
              <Link
                to="/dashboard"
                className="rounded-lg border border-sidebar-border px-5 py-3 text-sm font-semibold text-sidebar-accent-foreground"
              >
                Explore the dashboard
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs text-sidebar-foreground/70">
              {["No setup fees", "T+1 settlement", "Sandbox from day one"].map((t) => (
                <span key={t} className="inline-flex items-center gap-1.5">
                  <Check className="size-3.5 text-accent" /> {t}
                </span>
              ))}
            </div>
          </div>

          <div className="surface overflow-hidden">
            <div className="flex items-center gap-2 border-b border-border bg-muted/60 px-4 py-2.5">
              <span className="size-2.5 rounded-full bg-destructive/60" />
              <span className="size-2.5 rounded-full bg-warning/70" />
              <span className="size-2.5 rounded-full bg-success/70" />
              <span className="numeric ml-2 text-[11px] text-muted-foreground">api.pesaflow.io</span>
            </div>
            <pre className="numeric overflow-x-auto p-5 text-[11.5px] leading-relaxed">{snippet}</pre>
            <div className="border-t border-border bg-muted/40 px-5 py-3 text-xs text-muted-foreground">
              Returns <span className="numeric">checkout_url</span> plus a payment in{" "}
              <span className="numeric">PENDING</span> state.
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-border bg-card">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:grid-cols-3 lg:px-8">
          {[
            ["99.95%", "Gateway uptime target"],
            ["< 3s", "Median STK push dispatch"],
            ["T+1", "Settlement to your account"],
          ].map(([k, v]) => (
            <div key={v}>
              <p className="numeric text-3xl font-bold text-primary">{k}</p>
              <p className="mt-1 text-sm text-muted-foreground">{v}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="products" className="mx-auto max-w-6xl px-4 py-20 lg:px-8">
        <h2 className="text-3xl font-bold">Everything a payments team needs on day one</h2>
        <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
          Built as fintech infrastructure: integrity, auditability and reconciliation first — not a
          thin wrapper over a provider SDK.
        </p>
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <article key={f.title} className="surface p-6">
              <span className="grid size-10 place-items-center rounded-lg bg-primary/10 text-primary">
                <f.icon className="size-5" />
              </span>
              <h3 className="mt-4 text-base font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{f.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="flow" className="border-y border-border bg-muted/40">
        <div className="mx-auto max-w-6xl px-4 py-20 lg:px-8">
          <h2 className="text-3xl font-bold">The payment lifecycle</h2>
          <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
            Every state transition is validated by a state machine and written to an immutable audit
            trail.
          </p>
          <ol className="mt-10 grid gap-4 md:grid-cols-5">
            {flow.map((s) => (
              <li key={s.step} className="surface p-5">
                <span className="numeric text-xs font-bold text-primary">{s.step}</span>
                <h3 className="mt-2 text-sm font-semibold">{s.title}</h3>
                <p className="mt-1.5 text-xs text-muted-foreground">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="pricing" className="mx-auto max-w-6xl px-4 py-20 lg:px-8">
        <h2 className="text-3xl font-bold">Simple, local pricing</h2>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[
            { name: "M-Pesa", rate: "1.5%", extra: "+ KES 10 per transaction", note: "Capped at KES 250" },
            { name: "Airtel Money", rate: "1.6%", extra: "+ KES 10 per transaction", note: "Capped at KES 250" },
            { name: "Cards", rate: "2.9%", extra: "+ KES 15 per transaction", note: "Local Visa & Mastercard" },
          ].map((p, i) => (
            <div key={p.name} className={i === 0 ? "surface border-primary/40 p-6 ring-1 ring-primary/20" : "surface p-6"}>
              <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">{p.name}</h3>
              <p className="numeric mt-3 text-4xl font-bold">{p.rate}</p>
              <p className="mt-1 text-sm text-muted-foreground">{p.extra}</p>
              <p className="mt-4 border-t border-border pt-4 text-xs text-muted-foreground">{p.note}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="developers" className="border-t border-border bg-sidebar">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-20 lg:grid-cols-2 lg:items-center lg:px-8">
          <div>
            <h2 className="text-3xl font-bold text-sidebar-accent-foreground">Built for developers</h2>
            <p className="mt-3 text-sm text-sidebar-foreground/80">
              Versioned REST API, consistent response envelopes with request IDs, sandbox keys,
              signed webhooks and OpenAPI docs.
            </p>
            <ul className="mt-6 space-y-2 text-sm text-sidebar-foreground/85">
              {[
                "pk_test / sk_test sandbox keys that never move real money",
                "Idempotency-Key on every mutating endpoint",
                "Merchant-scoped data — no cross-tenant access, ever",
                "Webhook replay and delivery logs in the dashboard",
              ].map((t) => (
                <li key={t} className="flex gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-accent" /> {t}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/dashboard/developers"
                className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"
              >
                View API keys
              </Link>
              <Link
                to="/pay/$reference"
                params={{ reference: "ORDER-12345" }}
                className="rounded-lg border border-sidebar-border px-4 py-2.5 text-sm font-semibold text-sidebar-accent-foreground"
              >
                See hosted checkout
              </Link>
            </div>
          </div>
          <div className="surface p-6">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <Lock className="size-3.5" /> Response envelope
            </div>
            <pre className="numeric mt-3 overflow-x-auto text-[11.5px] leading-relaxed">{`{
  "status": true,
  "message": "Payment initialized",
  "data": {
    "payment_id": "pay_01JX9",
    "reference": "ORDER-12345",
    "status": "pending",
    "checkout_url": "https://pay.pesaflow.io/…"
  },
  "request_id": "req_7f21c"
}`}</pre>
          </div>
        </div>
      </section>

      <footer className="border-t border-border bg-card">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-8 text-xs text-muted-foreground lg:px-8">
          <p>© 2026 PesaFlow Technologies Ltd · Nairobi, Kenya</p>
          <nav className="flex flex-wrap gap-4">
            <Link to="/admin" className="inline-flex items-center gap-1.5 hover:text-foreground">
              <BarChart3 className="size-3.5" /> Admin console
            </Link>
            <Link to="/login" className="hover:text-foreground">Sign in</Link>
            <a href="#developers" className="hover:text-foreground">Docs</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
