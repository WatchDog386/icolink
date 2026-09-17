import { createFileRoute } from "@tanstack/react-router";
import { DataTable, type Column } from "@/components/app/DataTable";
import { PageHeader, SectionCard } from "@/components/app/PageHeader";
import { StatusPill } from "@/components/app/StatusPill";
import { formatMoney, settlements } from "@/lib/mock";

export const Route = createFileRoute("/_merchant/settlements")({
  head: () => ({
    meta: [
      { title: "Settlements — PesaFlow" },
      { name: "description", content: "Daily settlement batches showing gross volume, fees deducted and net amount owed to the merchant." },
      { property: "og:title", content: "Settlements — PesaFlow" },
      { property: "og:description", content: "Daily settlement batches with gross, fees and net." },
    ],
  }),
  component: Settlements,
});

type Settlement = (typeof settlements)[number];

const columns: Column<Settlement>[] = [
  { key: "id", header: "Settlement", cell: (r) => <span className="numeric text-xs">{r.id}</span> },
  { key: "period", header: "Period", cell: (r) => r.period },
  { key: "status", header: "Status", cell: (r) => <StatusPill status={r.status} /> },
  { key: "gross", header: "Gross", align: "right", cell: (r) => <span className="numeric text-xs">{formatMoney(r.gross)}</span> },
  { key: "fees", header: "Fees", align: "right", cell: (r) => <span className="numeric text-xs text-muted-foreground">-{formatMoney(r.fees)}</span> },
  { key: "net", header: "Net", align: "right", cell: (r) => <span className="numeric font-medium">{formatMoney(r.net)}</span> },
];

function Settlements() {
  return (
    <>
      <PageHeader
        title="Settlements"
        description="A settlement groups captured payments for a period, nets off fees and links to the payout that discharges it."
      />
      <SectionCard padded={false} title="Settlement batches">
        <DataTable columns={columns} rows={settlements} caption="Settlement batches" />
      </SectionCard>
    </>
  );
}
