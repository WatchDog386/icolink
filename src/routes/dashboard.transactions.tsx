import { createFileRoute } from "@tanstack/react-router";
import { Download, Filter } from "lucide-react";
import { DataTable, type Column } from "@/components/app/DataTable";
import { PageHeader, SectionCard } from "@/components/app/PageHeader";
import { StatusPill } from "@/components/app/StatusPill";
import { formatMoney, payments, type Payment } from "@/lib/mock";

export const Route = createFileRoute("/dashboard/transactions")({
  head: () => ({
    meta: [
      { title: "Transactions — PesaFlow" },
      { name: "description", content: "Searchable ledger-backed transaction history with fees, net amounts and provider references." },
      { property: "og:title", content: "Transactions — PesaFlow" },
      { property: "og:description", content: "Ledger-backed transaction history for Kenyan merchants." },
    ],
  }),
  component: Transactions,
});

const columns: Column<Payment>[] = [
  { key: "id", header: "Payment ID", cell: (r) => <span className="numeric text-xs">{r.id}</span> },
  { key: "ref", header: "Reference", cell: (r) => <span className="numeric text-xs">{r.reference}</span> },
  {
    key: "prov",
    header: "Provider ref",
    cell: (r) => <span className="numeric text-xs text-muted-foreground">{r.provider_reference ?? "—"}</span>,
  },
  { key: "method", header: "Method", cell: (r) => <span className="capitalize">{r.provider}</span> },
  { key: "status", header: "Status", cell: (r) => <StatusPill status={r.status} /> },
  { key: "fee", header: "Fee", align: "right", cell: (r) => <span className="numeric text-xs">{formatMoney(r.fee_amount)}</span> },
  { key: "net", header: "Net", align: "right", cell: (r) => <span className="numeric font-medium">{formatMoney(r.net_amount)}</span> },
];

function Transactions() {
  return (
    <>
      <PageHeader
        title="Transactions"
        description="Every attempt recorded against the double-entry ledger. Filters map 1:1 to API query parameters."
        actions={
          <>
            <button className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium">
              <Filter className="size-4" /> Filters
            </button>
            <button className="inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground">
              <Download className="size-4" /> Export CSV
            </button>
          </>
        }
      />

      <div className="surface flex flex-wrap gap-2 p-3">
        {["All", "Success", "Pending", "Failed", "Refunded", "M-Pesa", "Airtel", "Card"].map((f, i) => (
          <button
            key={f}
            className={
              i === 0
                ? "rounded-full bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground"
                : "rounded-full border border-border px-3.5 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted"
            }
          >
            {f}
          </button>
        ))}
      </div>

      <SectionCard padded={false} title="All transactions" description={`${payments.length} results`}>
        <DataTable columns={columns} rows={payments} caption="All transactions" />
      </SectionCard>
    </>
  );
}
