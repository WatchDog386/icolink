import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { DataTable, type Column } from "@/components/app/DataTable";
import { PageHeader, SectionCard } from "@/components/app/PageHeader";
import { settlements, formatMoney } from "@/lib/mock";
import { downloadCsv } from "@/lib/actions";
import { Plus, FolderX } from "lucide-react";

export const Route = createFileRoute("/dashboard/settlements")({
  head: () => ({
    meta: [
      { title: "Settlements — PesaFlow" },
      { name: "description", content: "View settlement batches and payout schedules." },
      { property: "og:title", content: "Settlements — PesaFlow" },
      { property: "og:description", content: "Settlement batches with gross, fees, net and status." },
    ],
  }),
  component: Settlements,
});

type Settlement = (typeof settlements)[number];

const columns: Column<Settlement>[] = [
  { key: "id", header: "Settlement", cell: (r) => <span className="font-mono text-xs">{r.id}</span> },
  { key: "period", header: "Period", cell: (r) => r.period },
  { key: "gross", header: "Gross", align: "right", cell: (r) => <span className="numeric font-medium">{formatMoney(r.gross)}</span> },
  { key: "fees", header: "Fees", align: "right", cell: (r) => <span className="numeric font-medium">{formatMoney(r.fees)}</span> },
  { key: "net", header: "Net", align: "right", cell: (r) => <span className="numeric font-medium">{formatMoney(r.net)}</span> },
  { key: "status", header: "Status", cell: (r) => <span className="capitalize">{r.status.toLowerCase()}</span> },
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

  const exportButton = (className: string, disabled = false) => (
    <button
      onClick={exportSettlements}
      disabled={disabled}
      className={`bg-[#00b87a] hover:bg-[#00a36d] text-white rounded text-sm font-medium flex items-center transition-colors focus:outline-none focus:ring-2 focus:ring-[#00b87a] disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
    >
      <Plus size={14} className="mr-2" />
      Export
    </button>
  );

  return (
    <div className="flex flex-col h-full bg-white p-6">
      <PageHeader
        title="Settlements"
        description="Settlement batches show gross volume, fees and net payouts. T+1 settlement cycle."
        actions={exportButton("px-4 py-2 focus:ring-offset-1")}
      />

      {rows.length > 0 ? (
        <SectionCard padded={false} title="All settlements">
          <DataTable columns={columns} rows={rows} caption="Settlements" />
        </SectionCard>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center max-w-md mx-auto text-center py-16">
          <div className="text-[#00b87a] mb-6">
            <FolderX size={72} strokeWidth={1.5} />
          </div>
          <h2 className="text-2xl font-medium text-gray-800 mb-3 tracking-tight">
            No settlements found
          </h2>
          <p className="text-gray-500 text-sm leading-relaxed mb-8">
            Settlements appear here after payments are processed and batched for T+1 payout.
          </p>
          {exportButton("px-5 py-2.5 focus:ring-offset-2 shadow-sm mx-auto", true)}
        </div>
      )}
    </div>
  );
}