import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/app/Button";
import { DataTable, type Column } from "@/components/app/DataTable";
import { Page, SectionCard } from "@/components/app/PageHeader";
import { StatusText } from "@/components/app/StatusPill";
import { useSettlements, type Payout } from "@/lib/classic-data";
import { formatMoney } from "@/lib/mock";
import { downloadCsv } from "@/lib/actions";
import { Download } from "lucide-react";

export const Route = createFileRoute("/dashboard/settlements")({
  head: () => ({
    meta: [
      { title: "Settlements — ICOLINK" },
      { name: "description", content: "View settlement batches and payout schedules." },
      { property: "og:title", content: "Settlements — ICOLINK" },
      {
        property: "og:description",
        content: "Settlement batches with gross, fees, net and status.",
      },
    ],
  }),
  component: Settlements,
});

type Settlement = Payout;

const columns: Column<Settlement>[] = [
  {
    key: "id",
    header: "Settlement",
    cell: (r) => <span className="font-mono text-xs">{r.id}</span>,
  },
  { key: "period", header: "Period", cell: (r) => r.requested || "—" },
  {
    key: "gross",
    header: "Gross",
    align: "right",
    cell: (r) => <span className="numeric font-medium">{formatMoney(r.gross)}</span>,
  },
  {
    key: "fees",
    header: "Fees",
    align: "right",
    cell: (r) => <span className="numeric font-medium">{formatMoney(r.fees)}</span>,
  },
  {
    key: "net",
    header: "Net",
    align: "right",
    cell: (r) => <span className="numeric font-medium">{formatMoney(r.amount, r.currency)}</span>,
  },
  { key: "status", header: "Status", cell: (r) => <StatusText status={r.status} /> },
];

function Settlements() {
  const { rows, loading, error } = useSettlements();

  const exportSettlements = () =>
    downloadCsv(
      "settlements.csv",
      ["Settlement", "Period", "Gross (KES)", "Fees (KES)", "Net (KES)", "Status"],
      rows.map((s) => [
        s.id,
        s.requested,
        (s.gross / 100).toFixed(2),
        (s.fees / 100).toFixed(2),
        (s.amount / 100).toFixed(2),
        s.status,
      ]),
    );

  const actionButton = (
    <Button icon={Download} onClick={exportSettlements}>
      Export
    </Button>
  );

  return (
    <Page
      title="Settlements"
      help="Settlement batches show gross volume, fees and net payouts. T+1 settlement cycle."
      actions={actionButton}
    >
      <SectionCard padded={false} title="All settlements">
        <DataTable
          columns={columns}
          rows={rows}
          caption="Settlements"
          loading={loading}
          emptyTitle={error ? "Couldn't load settlements" : "No settlements found"}
          emptyDescription={
            error
              ? "Check your connection and try again."
              : "Settlements appear here after payments are processed and batched for T+1 payout."
          }
        />
      </SectionCard>
    </Page>
  );
}
