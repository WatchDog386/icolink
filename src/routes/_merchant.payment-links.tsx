import { createFileRoute, Link } from "@tanstack/react-router";
import { Copy, Plus } from "lucide-react";
import { DataTable, type Column } from "@/components/app/DataTable";
import { PageHeader, SectionCard } from "@/components/app/PageHeader";
import { StatusPill } from "@/components/app/StatusPill";
import { formatMoney, paymentLinks } from "@/lib/mock";

export const Route = createFileRoute("/_merchant/payment-links")({
  head: () => ({
    meta: [
      { title: "Payment Links — PesaFlow" },
      { name: "description", content: "Share a hosted checkout link with an amount, reference and expiry — no integration required." },
      { property: "og:title", content: "Payment Links — PesaFlow" },
      { property: "og:description", content: "Hosted checkout links with amount, reference and expiry." },
    ],
  }),
  component: PaymentLinks,
});

type PaymentLink = (typeof paymentLinks)[number];

const columns: Column<PaymentLink>[] = [
  {
    key: "title",
    header: "Link",
    cell: (r) => (
      <div>
        <p className="font-medium">{r.title}</p>
        <p className="numeric text-xs text-muted-foreground">pay.pesaflow.io/link/{r.id.slice(4)}</p>
      </div>
    ),
  },
  { key: "amt", header: "Amount", cell: (r) => <span className="numeric text-xs">{formatMoney(r.amount)}</span> },
  { key: "uses", header: "Payments", cell: (r) => r.uses },
  { key: "exp", header: "Expires", cell: (r) => r.expires },
  { key: "status", header: "Status", cell: (r) => <StatusPill status={r.status} /> },
  {
    key: "act",
    header: "",
    align: "right",
    cell: () => (
      <button className="inline-flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1 text-xs font-medium hover:bg-muted">
        <Copy className="size-3.5" /> Copy
      </button>
    ),
  },
];

function PaymentLinks() {
  return (
    <>
      <PageHeader
        title="Payment links"
        description="Each link resolves to the hosted checkout page. No merchant secret ever reaches the browser."
        actions={
          <>
            <Link
              to="/pay/$reference"
              params={{ reference: "demo-link" }}
              className="rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium"
            >
              Preview checkout
            </Link>
            <button className="inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground">
              <Plus className="size-4" /> New link
            </button>
          </>
        }
      />
      <SectionCard padded={false} title="Active and expired links">
        <DataTable columns={columns} rows={paymentLinks} caption="Payment links" />
      </SectionCard>
    </>
  );
}
