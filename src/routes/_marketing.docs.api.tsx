import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { fxH2 } from "@/components/app/marketing/fx";
import { cn } from "@/lib/utils";
import {
  Callout,
  CodePanel,
  DocsPane,
  DocsSection,
  DocsSidebar,
  Mono,
  SubHeading,
  type DocsNavGroup,
} from "@/components/app/marketing/DocsChrome";

export const Route = createFileRoute("/_marketing/docs/api")({
  head: () => ({
    meta: [
      { title: "API Reference — TrioPay" },
      {
        name: "description",
        content:
          "Learn how to integrate the TrioPay API: base URL, environments and keys, the response envelope, cursor pagination, errors and webhooks.",
      },
    ],
  }),
  component: ApiReference,
});

/* Endpoint groups follow backend/routes/api.php — every entry below is a
   route the v1 API actually serves. */
const nav: DocsNavGroup[] = [
  {
    group: "Getting started",
    items: [
      { label: "Introduction", href: "#introduction" },
      { label: "API basics", href: "#api-basics" },
      { label: "Authentication", href: "#authentication" },
      { label: "Idempotency", href: "#idempotency" },
      { label: "Requests and responses", href: "#requests-and-responses" },
      { label: "Pagination", href: "#pagination" },
      { label: "Rate limits", href: "#rate-limits" },
      { label: "Errors", href: "#errors" },
      { label: "Webhooks", href: "#webhooks" },
    ],
  },
  {
    group: "Payments",
    items: [
      { label: "Create payment", href: "#endpoints" },
      { label: "List payments", href: "#endpoints" },
      { label: "Fetch payment", href: "#endpoints" },
      { label: "Verify payment", href: "#endpoints" },
      { label: "Create payment link", href: "#endpoints" },
      { label: "List payment links", href: "#endpoints" },
    ],
  },
  {
    group: "Customers",
    items: [
      { label: "Create customer", href: "#endpoints" },
      { label: "List customers", href: "#endpoints" },
      { label: "Fetch customer", href: "#endpoints" },
    ],
  },
  {
    group: "Payouts",
    items: [
      { label: "Create payout", href: "#endpoints" },
      { label: "List payouts", href: "#endpoints" },
      { label: "Fetch payout", href: "#endpoints" },
      { label: "List settlements", href: "#endpoints" },
      { label: "Create subaccount", href: "#endpoints" },
    ],
  },
  {
    group: "Billing",
    items: [
      { label: "Create plan", href: "#endpoints" },
      { label: "Create subscription", href: "#endpoints" },
      { label: "List subscribers", href: "#endpoints" },
      { label: "Create product", href: "#endpoints" },
      { label: "Create storefront", href: "#endpoints" },
    ],
  },
  {
    group: "Disputes & refunds",
    items: [
      { label: "Create refund", href: "#endpoints" },
      { label: "List refunds", href: "#endpoints" },
      { label: "Create dispute", href: "#endpoints" },
      { label: "List disputes", href: "#endpoints" },
    ],
  },
  {
    group: "Developer",
    items: [
      { label: "List API keys", href: "#endpoints" },
      { label: "Rotate API key", href: "#endpoints" },
      { label: "Webhook endpoints", href: "#endpoints" },
      { label: "Webhook deliveries", href: "#endpoints" },
      { label: "Replay a delivery", href: "#endpoints" },
      { label: "List terminals", href: "#endpoints" },
    ],
  },
  {
    group: "Account",
    items: [
      { label: "Compliance profile", href: "#endpoints" },
      { label: "Create report", href: "#endpoints" },
      { label: "Download report", href: "#endpoints" },
    ],
  },
  { group: "Reference", items: [{ label: "See documentation", href: "/docs" }] },
];

const authSamples: Record<string, string> = {
  curl: `curl https://api.triopay.io/api/v1/payments \\
  -H "Authorization: Bearer sk_test_a1b2c3d4e5f6"`,
  node: `import { TrioPay } from "@triopay/node";

const triopay = new TrioPay(process.env.TRIOPAY_SECRET);`,
  php: `$triopay = new TrioPay\\Client(getenv('TRIOPAY_SECRET'));`,
  python: `from triopay import TrioPay

triopay = TrioPay(os.environ["TRIOPAY_SECRET"])`,
};

const envelopeSample: Record<string, string> = {
  json: `{
  "status": true,
  "message": "Payment initialized.",
  "data": {
    "id": "pay_10482",
    "reference": "ORDER-12345",
    "provider_reference": "ws_CO_2609",
    "customer": "wanjiru@dukafresh.co.ke",
    "amount": 250000,
    "fee_amount": 3750,
    "net_amount": 246250,
    "currency": "KES",
    "provider": "mpesa",
    "status": "PENDING",
    "checkout_url": "https://pay.triopay.io/ORDER-12345",
    "created_at": "2026-09-22T08:14:07.000Z"
  }
}`,
};

const httpMethods: [string, string][] = [
  ["POST", "Creates a new resource on the server."],
  ["GET", "Retrieves a representation of a resource."],
  ["PATCH", "Updates part of an existing resource."],
  ["DELETE", "Deletes a specified resource."],
];

const envelopeKeys: [string, string, string][] = [
  [
    "status",
    "Boolean",
    "Whether the request succeeded. Use it together with the HTTP status code to decide the result of a call.",
  ],
  [
    "message",
    "String",
    "A summary of the response. On an error this carries a description of what went wrong.",
  ],
  [
    "data",
    "Object or Array",
    "The result of your request — an object for a single resource, an array when you asked for a list.",
  ],
];

/* Recovered verbatim from the previous revision of this page so the documented
   contract does not drift. */
const errorCodes: [string, string, string][] = [
  ["400", "invalid_request", "A required field is missing or malformed."],
  ["401", "unauthorized", "The API key is missing, revoked or from the wrong mode."],
  ["402", "payment_failed", "The provider declined the charge. The reason is in data.reason."],
  ["409", "idempotency_conflict", "The key was reused with a different request body."],
  ["422", "unprocessable", "The request is valid but the payment cannot move to that state."],
  ["429", "rate_limited", "Too many requests. Back off using the Retry-After header."],
];

const events: [string, string][] = [
  ["payment.success", "The charge cleared and funds are queued for settlement."],
  ["payment.failed", "The charge was declined or the customer abandoned the prompt."],
  ["refund.success", "A refund completed and money is on its way back."],
  ["payout.success", "A payout to your bank or till has been confirmed."],
  ["settlement.created", "A settlement batch is ready, itemised per transaction."],
  ["dispute.opened", "A cardholder raised a chargeback. Evidence is due in 7 days."],
];

function Th({ children }: { children: ReactNode }) {
  return (
    <th className="border-b border-gray-200 px-4 py-2.5 text-left text-[11px] font-bold uppercase tracking-[0.12em] text-gray-400">
      {children}
    </th>
  );
}

function Td({ children }: { children: ReactNode }) {
  return <td className="border-b border-gray-100 px-4 py-3 align-top text-sm">{children}</td>;
}

function Table({ head, children }: { head: string[]; children: ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-xl ring-1 ring-gray-900/[0.07]">
      <table className="w-full min-w-[560px] border-collapse">
        <thead>
          <tr>
            {head.map((h) => (
              <Th key={h}>{h}</Th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

function ApiReference() {
  return (
    <DocsPane sidebar={<DocsSidebar groups={nav} label="API reference" />}>
      <section id="introduction" className="scroll-mt-40">
        <h1 className={cn(fxH2, "text-fx-navy")}>Introduction</h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-fx-navy">
          Learn how to integrate the TrioPay API into your apps.
        </p>
      </section>

      <DocsSection id="api-basics" title="API basics">
        <Callout title="Before you begin!">
          <Link to="/register" className="font-bold text-brand-ink">
            Create a free TrioPay account
          </Link>{" "}
          to test against. We issue sandbox keys you can use for every call below.
        </Callout>

        <p>
          The TrioPay API lets you programmatically collect payments, send payouts and run the other
          operations you can perform from your dashboard. It is a versioned, RESTful, JSON-based API
          that uses standard HTTP methods and requires authentication on most requests.
        </p>
        <p>All requests must be made over HTTPS. Unencrypted HTTP requests are not supported.</p>

        <SubHeading id="base-url">Base URL</SubHeading>
        <p>
          Every request goes to <Mono>https://api.triopay.io/api/v1</Mono>. The same host serves
          both modes — your API key decides which one you are talking to.
        </p>

        <SubHeading id="environments">Environments and API keys</SubHeading>
        <p>
          Keys come in pairs per mode: <Mono>pk_test</Mono> / <Mono>sk_test</Mono> for sandbox, and{" "}
          <Mono>pk_live</Mono> / <Mono>sk_live</Mono> for production. Secret keys are server-side
          only. Switching to production is a key swap — sandbox mirrors production behaviour,
          including the failure modes, so nothing else in your code changes.
        </p>

        <SubHeading id="http-methods">HTTP methods</SubHeading>
        <p>The API follows standard HTTP semantics.</p>
        <Table head={["Method", "Description"]}>
          {httpMethods.map(([m, d]) => (
            <tr key={m}>
              <Td>
                <Mono>{m}</Mono>
              </Td>
              <Td>
                <span className="text-fx-navy">{d}</span>
              </Td>
            </tr>
          ))}
        </Table>
      </DocsSection>

      <DocsSection id="authentication" title="Authentication">
        <p>
          Every request carries a bearer token: <Mono>Authorization: Bearer YOUR_SECRET_KEY</Mono>.
          Never ship a secret key to a browser or a mobile binary — rotate one from the dashboard
          the moment it leaks.
        </p>
        <CodePanel samples={authSamples} />
      </DocsSection>

      <DocsSection id="idempotency" title="Idempotency">
        <p>
          Writes take an <Mono>Idempotency-Key</Mono> header, and on <Mono>POST /payments</Mono> it
          is required — a request without one is rejected with <Mono>422</Mono>. Send the same key
          twice and you get the original resource back rather than a second charge. Keys are
          honoured for 24 hours.
        </p>
        <p>
          Derive the key from something stable, like your order reference. Reusing a key with a
          different body is a conflict, not a replay, and returns{" "}
          <Mono>409 idempotency_conflict</Mono>.
        </p>
      </DocsSection>

      <DocsSection id="requests-and-responses" title="Requests and responses">
        <p>
          Request and response bodies are both JSON, and the content type of every response is{" "}
          <Mono>application/json</Mono>. Successes and failures share one envelope:
        </p>
        <CodePanel samples={envelopeSample} />
        <Table head={["Key", "Type", "Description"]}>
          {envelopeKeys.map(([k, t, d]) => (
            <tr key={k}>
              <Td>
                <Mono>{k}</Mono>
              </Td>
              <Td>
                <span className="text-fx-navy/70">{t}</span>
              </Td>
              <Td>
                <span className="text-fx-navy">{d}</span>
              </Td>
            </tr>
          ))}
        </Table>
        <p>
          Amounts are always integers in the currency&rsquo;s minor unit — the <Mono>250000</Mono>{" "}
          above is KES 2,500.00. That keeps float rounding out of money maths.
        </p>
      </DocsSection>

      <DocsSection id="pagination" title="Pagination">
        <p>
          List endpoints are cursor-paged. Follow <Mono>next_cursor</Mono> until it comes back{" "}
          <Mono>null</Mono>. Offsets are not supported, because rows shift under you as payments
          settle.
        </p>
      </DocsSection>

      <DocsSection id="rate-limits" title="Rate limits">
        <p>
          Production is limited to 600 requests per minute per API key. Sandbox is unthrottled. When
          you exceed the limit you get <Mono>429 rate_limited</Mono> with a <Mono>Retry-After</Mono>{" "}
          header in seconds.
        </p>
        <p>
          Polling payment status? Prefer webhooks. If you must poll, back off to once every five
          seconds after the first minute.
        </p>
      </DocsSection>

      <DocsSection id="errors" title="Errors">
        <p>
          Failures use the same envelope as successes, with <Mono>status: false</Mono> and a
          machine-readable code alongside the human-readable message.
        </p>
        <Table head={["HTTP", "Code", "Meaning"]}>
          {errorCodes.map(([http, code, meaning]) => (
            <tr key={code}>
              <Td>
                <Mono>{http}</Mono>
              </Td>
              <Td>
                <Mono>{code}</Mono>
              </Td>
              <Td>
                <span className="text-fx-navy">{meaning}</span>
              </Td>
            </tr>
          ))}
        </Table>
      </DocsSection>

      <DocsSection id="webhooks" title="Webhooks">
        <p>
          Payloads are signed with HMAC-SHA256 over the raw body and carry{" "}
          <Mono>X-TrioPay-Signature</Mono>. Verify with a constant-time comparison before you trust
          anything in the body.
        </p>
        <Table head={["Event", "Fires when"]}>
          {events.map(([name, when]) => (
            <tr key={name}>
              <Td>
                <Mono>{name}</Mono>
              </Td>
              <Td>
                <span className="text-fx-navy">{when}</span>
              </Td>
            </tr>
          ))}
        </Table>
        <p>
          Return a 2xx within 15 seconds. Anything else is retried with exponential backoff at 1, 5,
          15 and 60 minutes, and every attempt is replayable from the dashboard.
        </p>
      </DocsSection>

      <DocsSection
        id="endpoints"
        title="API endpoints"
        lead="Endpoints are grouped by resource in the sidebar. Each one documents its parameters, an example request and the response shape."
      >
        <div className="rounded-2xl bg-mist p-6">
          <p className="text-base font-bold text-gray-900">Start with a payment</p>
          <p className="mt-1.5 text-sm leading-relaxed text-fx-navy">
            The quickest way in is the walkthrough on the Docs tab, which creates a payment and
            follows it through to the webhook.
          </p>
          <Link
            to="/docs"
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-brand-ink"
          >
            Read the guide <ArrowRight className="size-4" />
          </Link>
        </div>
      </DocsSection>
    </DocsPane>
  );
}
