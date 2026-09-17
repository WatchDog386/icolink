import { createFileRoute } from "@tanstack/react-router";
import { DataTable, type Column } from "@/components/app/DataTable";
import { PageHeader, SectionCard } from "@/components/app/PageHeader";
import { StatCard } from "@/components/app/StatCard";
import { StatusPill } from "@/components/app/StatusPill";
import { formatMoney, payouts } from "@/lib/mock";

export const Route = createFileRoute("/_merchant/payouts")({
  head: () => ({
    meta: [
      { title: "Payouts — PesaFlow" },
      { name: "description", content: "Request settlements to M-Pesa B2C or bank, with balance checks, risk rules and payout state tracking." },
      { property: "og:title", content: "Payouts — PesaFlow" },
      { property: "og:description", content: "Move settled balances to M-Pesa B2C or bank accounts." },
    ],
  }),
  component: Payouts,
});

type Payout = (typeof payouts)[number];

const columns: Column<Payout>[] = [
  { key: "id", header: "Payout", cell: (r) => <span className="numeric text-xs">{r.id}</span> },
  { key: "channel", header: "Destination", cell: (r) => r.channel },
  { key: "req", header: "Requested", cell: (r) => r.requested },
  { key: "status", header: "Status", cell: (r) => <StatusPill status={r.status} /> },
  { key: "amt", header: "Amount", align: "right", cell: (r) => <span className="numeric font-medium">{formatMoney(r.amount)}</span> },
];

function Payouts() {
  return (
    <>
      <PageHeader
        title="Payouts"
        description="Balance check → limits → risk rules → provider dispatch → callback → ledger update. Every step is queued and auditable."
        actions={
          <button className="rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground">
            Request payout
          </button>
        }
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard emphasis label="Payable now" value={formatMoney(18_123_700)} hint="Available balance" />
        <StatCard label="In flight" value={formatMoney(4_850_000)} hint="1 payout processing" />
        <StatCard label="Reserved" value={formatMoney(950_000)} hint="Rolling reserve 5%" />
      </div>
      <SectionCard padded={false} title="Payout history">
        <DataTable columns={columns} rows={payouts} caption="Payout history" />
      </SectionCard>
    </>
  );
}
