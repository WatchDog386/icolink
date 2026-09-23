import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/app/Button";
import { DataTable, type Column } from "@/components/app/DataTable";
import { Page, SectionCard } from "@/components/app/PageHeader";
import { StatusText } from "@/components/app/StatusPill";
import { settlements, formatMoney } from "@/lib/mock";
import { downloadCsv } from "@/lib/actions";
import { Download } from "lucide-react";

export const Route = createFileRoute("/dashboard/settlements")({
  head: () => ({
    meta: [
      { title: "Settlements — TrioPay" },
      { name: "description", content: "View settlement batches and payout schedules." },
      { property: "og:title", content: "Settlements — TrioPay" },
      {
        property: "og:description",
        content: "Settlement batches with gross, fees, net and status.",
      },
    ],
  }),
  component: Settlements,
});

type Settlement = (typeof settlements)[number];

const columns: Column<Settlement>[] = [
  {
    key: "id",
    header: "Settlement",
    cell: (r) => <span className="font-mono text-xs">{r.id}</span>,
  },
  { key: "period", header: "Period", cell: (r) => r.period },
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
    cell: (r) => <span className="numeric font-medium">{formatMoney(r.net)}</span>,
  },
  { key: "status", header: "Status", cell: (r) => <StatusText status={r.status} /> },
];

function Settlements() {
  const [rows] = useState(settlements);

  const exportSettlements = () =>
    downloadCsv(
      "settlements.csv",
      ["Settlement", "Period", "Gross (KES)", "Fees (KES)", "Net (KES)", "Status"],
      rows.map((s) => [
        s.id,
        s.period,
        (s.gross / 100).toFixed(2),
        (s.fees / 100).toFixed(2),
        (s.net / 100).toFixed(2),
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
          emptyTitle="No settlements found"
          emptyDescription="Settlements appear here after payments are processed and batched for T+1 payout."
        />
      </SectionCard>
    </Page>
  );
}
