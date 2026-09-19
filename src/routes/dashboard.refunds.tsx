import { createFileRoute } from "@tanstack/react-router";
import { DataTable, type Column } from "@/components/app/DataTable";
import { PageHeader, SectionCard } from "@/components/app/PageHeader";
import { StatusPill } from "@/components/app/StatusPill";
import { formatMoney, refunds } from "@/lib/mock";

export const Route = createFileRoute("/dashboard/refunds")({
  head: () => ({
    meta: [
      { title: "Refunds — PesaFlow" },
      { name: "description", content: "Issue full or partial refunds with ledger-backed validation and idempotent requests." },
      { property: "og:title", content: "Refunds — PesaFlow" },
      { property: "og:description", content: "Full and partial refunds with ledger validation." },
    ],
  }),
  component: Refunds,
});

type Refund = (typeof refunds)[number];

const columns: Column<Refund>[] = [
  { key: "id", header: "Refund", cell: (r) => <span className="numeric text-xs">{r.id}</span> },
  { key: "pay", header: "Payment", cell: (r) => <span className="numeric text-xs">{r.payment}</span> },
  { key: "type", header: "Type", cell: (r) => r.type },
  { key: "status", header: "Status", cell: (r) => <StatusPill status={r.status} /> },
  { key: "date", header: "Created", cell: (r) => r.created },
  { key: "amt", header: "Amount", align: "right", cell: (r) => <span className="numeric font-medium">{formatMoney(r.amount)}</span> },
];

function Refunds() {
  return (
    <>
      <PageHeader
        title="Refunds"
        description="Refund amount can never exceed the refundable balance. Each refund writes reversing ledger entries; originals stay immutable."
        actions={
          <button className="rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground">
            New refund
          </button>
        }
      />
      <SectionCard padded={false} title="Refund requests">
        <DataTable columns={columns} rows={refunds} caption="Refund requests" />
      </SectionCard>
    </>
  );
}
