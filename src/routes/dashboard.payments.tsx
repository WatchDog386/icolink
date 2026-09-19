import { createFileRoute } from "@tanstack/react-router";
import { DataTable, type Column } from "@/components/app/DataTable";
import { PageHeader, SectionCard } from "@/components/app/PageHeader";
import { StatCard } from "@/components/app/StatCard";
import { StatusPill } from "@/components/app/StatusPill";
import { formatMoney, payments, type Payment } from "@/lib/mock";

export const Route = createFileRoute("/dashboard/payments")({
  head: () => ({
    meta: [
      { title: "Payments — PesaFlow" },
      { name: "description", content: "Create, verify and inspect payments across M-Pesa, Airtel Money and card rails." },
      { property: "og:title", content: "Payments — PesaFlow" },
      { property: "og:description", content: "Create, verify and inspect payments in one place." },
    ],
  }),
  component: Payments,
});

const columns: Column<Payment>[] = [
  { key: "ref", header: "Reference", cell: (r) => <span className="numeric text-xs">{r.reference}</span> },
  { key: "cust", header: "Customer", cell: (r) => r.customer },
  { key: "method", header: "Method", cell: (r) => <span className="capitalize">{r.provider}</span> },
  { key: "status", header: "Status", cell: (r) => <StatusPill status={r.status} /> },
  { key: "amt", header: "Amount", align: "right", cell: (r) => <span className="numeric font-medium">{formatMoney(r.amount)}</span> },
  {
    key: "act",
    header: "",
    align: "right",
    cell: () => (
      <button className="rounded-md border border-border px-2.5 py-1 text-xs font-medium hover:bg-muted">
        Verify
      </button>
    ),
  },
];

function Payments() {
  return (
    <>
      <PageHeader
        title="Payments"
        description="POST /api/v1/payments requires an Idempotency-Key header. Duplicate keys return the original payment instead of charging twice."
        actions={
          <button className="rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground">
            New payment
          </button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Successful" value="1,284" delta={8.1} />
        <StatCard label="Pending" value="37" hint="Awaiting STK confirmation" />
        <StatCard label="Failed" value="52" delta={-3.2} />
        <StatCard label="Expired" value="11" hint="Checkout session timeout" />
      </div>

      <SectionCard padded={false} title="Payment log">
        <DataTable columns={columns} rows={payments.slice(0, 14)} caption="Payment log" />
      </SectionCard>
    </>
  );
}
