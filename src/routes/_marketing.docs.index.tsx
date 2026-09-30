import { createFileRoute, Link } from "@tanstack/react-router";
import { Blocks, CreditCard, Send, ShieldCheck } from "lucide-react";
import { ArrowLink, fxCardTitle, fxCopy, fxPageH1, Triangle } from "@/components/app/marketing/fx";
import { cn } from "@/lib/utils";
import {
  Callout,
  CodePanel,
  DocsPane,
  DocsSection,
  DocsSidebar,
  Mono,
  type DocsNavGroup,
} from "@/components/app/marketing/DocsChrome";

export const Route = createFileRoute("/_marketing/docs/")({
  head: () => ({
    meta: [
      { title: "TrioPay Documentation" },
      {
        name: "description",
        content:
          "Learn how to build payment experiences with the TrioPay API — accept M-Pesa, Airtel Money and cards, send payouts and reconcile settlements.",
      },
    ],
  }),
  component: DocsHome,
});

/* Groups mirror the resources the v1 API actually exposes (see
   backend/routes/api.php) rather than the reference site's product list. */
const nav: DocsNavGroup[] = [
  { group: "Home", items: [{ label: "Overview", href: "#overview" }] },
  {
    group: "Payments",
    items: [
      { label: "Accept a payment", href: "#accept-a-payment" },
      { label: "Verify a payment", href: "#accept-a-payment" },
      { label: "Payment links", href: "#quick-start" },
      { label: "Refunds", href: "#quick-start" },
      { label: "Disputes", href: "#quick-start" },
      { label: "Test payments", href: "#accept-a-payment" },
    ],
  },
  {
    group: "Payouts",
    items: [
      { label: "Send a payout", href: "#make-a-payout" },
      { label: "Settlements", href: "#make-a-payout" },
      { label: "Subaccounts", href: "#make-a-payout" },
    ],
  },
  {
    group: "Billing",
    items: [
      { label: "Plans", href: "#quick-start" },
      { label: "Subscriptions", href: "#quick-start" },
      { label: "Subscribers", href: "#quick-start" },
      { label: "Products", href: "#quick-start" },
    ],
  },
  {
    group: "Developer tools",
    items: [
      { label: "API keys", href: "/docs/api#authentication" },
      { label: "Webhook endpoints", href: "/docs/api#webhooks" },
      { label: "Webhook deliveries", href: "/docs/api#webhooks" },
      { label: "Terminals", href: "#quick-start" },
    ],
  },
  {
    group: "Guides",
    items: [
      { label: "Accept payments on React", href: "#demos" },
      { label: "Accept payments on Vue", href: "#demos" },
      { label: "Checkout in a WebView", href: "#demos" },
      { label: "Going live checklist", href: "#demos" },
    ],
  },
  {
    group: "Reference",
    items: [
      { label: "API reference", href: "/docs/api" },
      { label: "Changelog", href: "/changelog" },
      { label: "API status", href: "/status" },
    ],
  },
];

const quickStart = [
  {
    icon: CreditCard,
    title: "Accept payments",
    body: "Collect from M-Pesa, Airtel Money, cards and bank transfer on one checkout.",
    href: "#accept-a-payment",
  },
  {
    icon: Send,
    title: "Send money",
    body: "Pay out to M-Pesa numbers and Kenyan bank accounts, then reconcile settlements.",
    href: "#make-a-payout",
  },
  {
    icon: ShieldCheck,
    title: "Stay reconciled",
    body: "Signed webhooks, an immutable ledger and replayable deliveries on every event.",
    href: "/docs/api#webhooks",
  },
  {
    icon: Blocks,
    title: "Other ways to use TrioPay",
    body: "Explore plugins and platforms for taking payments without touching the API.",
    href: "/integration",
  },
];

const paymentSamples: Record<string, string> = {
  curl: `curl https://api.triopay.io/api/v1/payments \\
  -H "Authorization: Bearer $TRIOPAY_SECRET" \\
  -H "Content-Type: application/json" \\
  -H "Idempotency-Key: ORDER-12345" \\
  -d '{
    "amount": 250000,
    "currency": "KES",
    "provider": "mpesa",
    "customer": "wanjiru@dukafresh.co.ke"
  }'`,
  node: `const payment = await triopay.payments.create(
  {
    amount: 250_000, // KES 2,500.00 in minor units
    currency: "KES",
    provider: "mpesa",
    customer: "wanjiru@dukafresh.co.ke",
  },
  { idempotencyKey: "ORDER-12345" },
);

// Send the customer here to approve the STK prompt.
console.log(payment.data.checkout_url);`,
  php: `$payment = $triopay->payments->create([
  'amount'   => 250000,
  'currency' => 'KES',
  'provider' => 'mpesa',
  'customer' => 'wanjiru@dukafresh.co.ke',
], ['idempotency_key' => 'ORDER-12345']);

echo $payment->data->checkout_url;`,
  python: `payment = triopay.payments.create(
    amount=250_000,
    currency="KES",
    provider="mpesa",
    customer="wanjiru@dukafresh.co.ke",
    idempotency_key="ORDER-12345",
)

print(payment["data"]["checkout_url"])`,
};

const payoutSamples: Record<string, string> = {
  curl: `curl https://api.triopay.io/api/v1/payouts \\
  -H "Authorization: Bearer $TRIOPAY_SECRET" \\
  -H "Content-Type: application/json" \\
  -H "Idempotency-Key: PAYOUT-8891" \\
  -d '{
    "amount": 1500000,
    "currency": "KES",
    "provider": "mpesa",
    "destination": "254712345678"
  }'`,
  node: `const payout = await triopay.payouts.create(
  {
    amount: 1_500_000, // KES 15,000.00
    currency: "KES",
    provider: "mpesa",
    destination: "254712345678",
  },
  { idempotencyKey: "PAYOUT-8891" },
);

console.log(payout.data.status);`,
  php: `$payout = $triopay->payouts->create([
  'amount'      => 1500000,
  'currency'    => 'KES',
  'provider'    => 'mpesa',
  'destination' => '254712345678',
], ['idempotency_key' => 'PAYOUT-8891']);

echo $payout->data->status;`,
  python: `payout = triopay.payouts.create(
    amount=1_500_000,
    currency="KES",
    provider="mpesa",
    destination="254712345678",
    idempotency_key="PAYOUT-8891",
)

print(payout["data"]["status"])`,
};

const demos: { title: string; repo: string; apis: string[]; stack: string }[] = [
  {
    title: "Duka storefront",
    repo: "triopay/sample-duka-store",
    apis: ["Payments", "Webhooks"],
    stack: "React",
  },
  {
    title: "Matatu ticketing",
    repo: "triopay/sample-matatu-tickets",
    apis: ["Payment links", "Webhooks"],
    stack: "Vue",
  },
  {
    title: "Invoice payments",
    repo: "triopay/sample-invoicing",
    apis: ["Customers", "Payment links"],
    stack: "Node",
  },
  {
    title: "Bulk payouts",
    repo: "triopay/sample-payouts",
    apis: ["Payouts", "Settlements"],
    stack: "Python",
  },
];

function DocsHome() {
  return (
    <DocsPane sidebar={<DocsSidebar groups={nav} label="Documentation" />}>
      <section id="overview" className="scroll-mt-40">
        <h1 className={cn(fxPageH1, "text-fx-navy")}>TrioPay Documentation</h1>
        <p className={cn(fxCopy, "mt-[20px] max-w-2xl")}>
          Welcome to the TrioPay developer documentation, where you will learn how to build payment
          experiences for Kenya with one API — M-Pesa, Airtel Money, cards and bank transfer behind
          a single integration.
        </p>
      </section>

      <DocsSection id="quick-start" title="Quick start">
        <div className="grid gap-[20px] sm:grid-cols-2">
          {quickStart.map((c) => {
            const Icon = c.icon;
            const inner = (
              <>
                <Icon className="size-[40px] text-fx-blue" strokeWidth={1.5} aria-hidden />
                <span className={cn(fxCardTitle, "mt-[18px] block text-fx-navy")}>{c.title}</span>
                <span className={cn(fxCopy, "mt-[8px] block flex-1")}>{c.body}</span>
                <span className="mt-[18px] inline-flex items-center gap-[8px] text-[14px] font-medium uppercase tracking-[0.03em] text-fx-navy">
                  Get started <Triangle />
                </span>
              </>
            );
            const cls =
              "flex flex-col rounded-[10px] bg-white p-[30px] shadow-[0_0_10px_0_rgb(0_0_0/0.14)] transition-shadow hover:shadow-[0_0_18px_0_rgb(0_0_0/0.2)]";
            return c.href.startsWith("#") ? (
              <a key={c.title} href={c.href} className={cls}>
                {inner}
              </a>
            ) : (
              <Link key={c.title} to={c.href} className={cls}>
                {inner}
              </Link>
            );
          })}
        </div>
      </DocsSection>

      <DocsSection
        id="accept-a-payment"
        title="Accept a payment"
        lead="Here is how to use the TrioPay API to accept a payment."
      >
        <Callout title="Before you begin!">
          Authenticate every call with your secret key. Create a free account to get sandbox{" "}
          <Mono>sk_test</Mono> keys — they never move real money, and sandbox mirrors production
          behaviour including the failure modes.
        </Callout>

        <ol className="ml-5 list-decimal space-y-[10px] marker:font-medium marker:text-fx-navy">
          <li>
            Create the payment with the amount in minor units. <Mono>Idempotency-Key</Mono> is
            required — a request without one is rejected with <Mono>422</Mono>.
          </li>
          <li>
            Send the customer to the <Mono>checkout_url</Mono> in the response.
          </li>
          <li>
            Listen for the signed webhook, then confirm with{" "}
            <Mono>GET /payments/{"{id}"}/verify</Mono> before you fulfil.
          </li>
        </ol>

        <CodePanel
          method="post"
          endpoint="api.triopay.io/api/v1/payments"
          samples={paymentSamples}
        />

        <p>
          The payment stays <Mono>PENDING</Mono> until the customer approves the STK prompt. Never
          fulfil on the redirect alone — treat the webhook as the source of truth.
        </p>
      </DocsSection>

      <DocsSection
        id="make-a-payout"
        title="Make a payout"
        lead="Here is how quickly you can send money with TrioPay."
      >
        <Callout title="Before you begin!">
          Payouts draw on your settled balance. In sandbox the balance is topped up automatically so
          you can run the whole flow end to end.
        </Callout>

        <ol className="ml-5 list-decimal space-y-[10px] marker:font-medium marker:text-fx-navy">
          <li>Create the payout against an M-Pesa number or bank account.</li>
          <li>
            Watch for <Mono>payout.success</Mono> to confirm it landed.
          </li>
          <li>
            Reconcile against <Mono>settlement.created</Mono>, which itemises the batch per
            transaction.
          </li>
        </ol>

        <CodePanel method="post" endpoint="api.triopay.io/api/v1/payouts" samples={payoutSamples} />
      </DocsSection>

      <DocsSection
        id="demos"
        title="Explore demos"
        lead="Small projects that show the TrioPay API doing real work. Start with the most popular ones below."
      >
        {/* Outlined like the reference's bordered teasers. */}
        <div className="grid gap-[20px] sm:grid-cols-2">
          {demos.map((d) => (
            <div key={d.title} className="rounded-[10px] border border-fx-navy p-[30px]">
              <p className={cn(fxCardTitle, "text-fx-navy")}>{d.title}</p>
              <p className="mt-[4px] font-mono text-[13px] text-black/60">{d.repo}</p>
              <p className="mt-[18px] text-[12px] font-semibold uppercase tracking-[0.04em] text-black/60">
                APIs used
              </p>
              <div className="mt-[8px] flex flex-wrap gap-[6px]">
                {d.apis.map((a) => (
                  <span
                    key={a}
                    className="rounded-full border border-fx-line px-[10px] py-[3px] text-[12px] text-fx-navy"
                  >
                    {a}
                  </span>
                ))}
                <span className="rounded-full bg-fx-navy px-[10px] py-[3px] text-[12px] font-medium text-white">
                  {d.stack}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-[24px] grid gap-[20px] sm:grid-cols-2">
          <div className="rounded-[10px] bg-fx-bg p-[30px]">
            <p className={cn(fxCardTitle, "text-fx-navy")}>Need something else?</p>
            <p className={cn(fxCopy, "mt-[8px]")}>
              If you have a question or need general help, our team is one message away.
            </p>
            <ArrowLink to="/contact" className="mt-[18px]">
              Visit support
            </ArrowLink>
          </div>
          <div className="rounded-[10px] bg-fx-bg p-[30px]">
            <p className={cn(fxCardTitle, "text-fx-navy")}>Read the API reference</p>
            <p className={cn(fxCopy, "mt-[8px]")}>
              Every endpoint, parameter and response shape, grouped by resource.
            </p>
            <ArrowLink to="/docs/api" className="mt-[18px]">
              API reference
            </ArrowLink>
          </div>
        </div>
      </DocsSection>
    </DocsPane>
  );
}
