import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Download, FileSpreadsheet, FileText, Plus } from "lucide-react";
import { NewItemDialog } from "@/components/app/NewItemDialog";
import { PageHeader, SectionCard } from "@/components/app/PageHeader";
import { formatMoney, payments, payouts, refunds, settlements, volumeSeries } from "@/lib/mock";
import { downloadCsv, toast } from "@/lib/actions";

export const Route = createFileRoute("/dashboard/reports")({
  head: () => ({
    meta: [
      { title: "Reports — PesaFlow" },
      { name: "description", content: "Queue CSV and PDF exports for transactions, revenue, fees, payouts, refunds and settlements." },
      { property: "og:title", content: "Reports — PesaFlow" },
      { property: "og:description", content: "Background-generated CSV and PDF financial exports." },
    ],
  }),
  component: Reports,
});

const reports = [
  { name: "Transactions", desc: "Every payment attempt with fees and net amounts" },
  { name: "Revenue", desc: "Gross and net revenue by day, method and currency" },
  { name: "Fees", desc: "Gateway, provider and merchant fee breakdown" },
  { name: "Payouts", desc: "Payout requests, states and destinations" },
  { name: "Refunds", desc: "Full and partial refunds with reasons" },
  { name: "Settlements", desc: "Settlement batches and their payout links" },
];

const stamp = () => new Date().toISOString().slice(0, 10);

function datasetFor(name: string): { headers: string[]; rows: (string | number)[][] } {
  switch (name) {
    case "Payouts":
      return {
        headers: ["Payout", "Channel", "Requested", "Status", "Amount (KES)"],
        rows: payouts.map((p) => [p.id, p.channel, p.requested, p.status, (p.amount / 100).toFixed(2)]),
      };
    case "Refunds":
      return {
        headers: ["Refund", "Payment", "Type", "Status", "Amount (KES)", "Created"],
        rows: refunds.map((r) => [r.id, r.payment, r.type, r.status, (r.amount / 100).toFixed(2), r.created]),
      };
    case "Settlements":
      return {
        headers: ["Settlement", "Period", "Gross (KES)", "Fees (KES)", "Net (KES)", "Status"],
        rows: settlements.map((s) => [
          s.id, s.period, (s.gross / 100).toFixed(2), (s.fees / 100).toFixed(2), (s.net / 100).toFixed(2), s.status,
        ]),
      };
    case "Revenue":
      return {
        headers: ["Day", "Volume (KES)", "Count"],
        rows: volumeSeries.map((d) => [d.day, (d.volume / 100).toFixed(2), d.count]),
      };
    case "Fees":
      return {
        headers: ["Reference", "Customer", "Fee (KES)", "Net (KES)"],
        rows: payments.map((p) => [p.reference, p.customer, (p.fee_amount / 100).toFixed(2), (p.net_amount / 100).toFixed(2)]),
      };
    case "Transactions":
    default:
      return {
        headers: ["Reference", "Customer", "Method", "Status", "Amount (KES)", "Created at"],
        rows: payments.map((p) => [p.reference, p.customer, p.provider, p.status, (p.amount / 100).toFixed(2), p.created_at]),
      };
  }
}

interface ExportJob {
  id: string;
  filename: string;
  kind: string;
  format: "CSV" | "PDF";
  status: "Processing" | "Ready";
}

function Reports() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [exports, setExports] = useState<ExportJob[]>([
    { id: "exp_1", filename: "transactions_2026-09-01_2026-09-16.csv", kind: "Transactions", format: "CSV", status: "Ready" },
  ]);

  const downloadDataset = (kind: string, filename: string) => {
    const { headers, rows } = datasetFor(kind);
    downloadCsv(filename, headers, rows);
  };

  const queueExport = (kind: string, format: "CSV" | "PDF") => {
    const id = `exp_${Date.now().toString(36)}`;
    const filename = `${kind.toLowerCase()}_${stamp()}.${format.toLowerCase()}`;
    if (format === "CSV") {
      downloadDataset(kind, filename);
      setExports((prev) => [{ id, filename, kind, format, status: "Ready" }, ...prev]);
    } else {
      setExports((prev) => [{ id, filename, kind, format, status: "Processing" }, ...prev]);
      toast.success(`${kind} PDF queued — download starts when rendering finishes`);
      setTimeout(() => {
        setExports((prev) => prev.map((e) => (e.id === id ? { ...e, status: "Ready" as const } : e)));
        downloadDataset(kind, filename.replace(/\.pdf$/, ".csv"));
      }, 2500);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white p-6">
      <PageHeader
        title="Reports"
        description="Large exports run as queued jobs and notify you when the file is ready to download."
        actions={
          <button
            onClick={() => setDialogOpen(true)}
            className="bg-[#00b87a] hover:bg-[#00a36d] text-white px-4 py-2 rounded text-sm font-medium flex items-center transition-colors focus:outline-none focus:ring-2 focus:ring-[#00b87a] focus:ring-offset-1"
          >
            <Plus size={14} className="mr-2" />
            New Report
          </button>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {reports.map((r) => (
          <div key={r.name} className="rounded-lg border border-gray-200 bg-white p-5 flex flex-col gap-3">
            <h2 className="text-sm font-semibold text-gray-900">{r.name}</h2>
            <p className="flex-1 text-xs text-gray-500">{r.desc}</p>
            <div className="flex gap-2">
              <button
                onClick={() => queueExport(r.name, "CSV")}
                className="inline-flex items-center gap-1.5 rounded-md border border-gray-300 px-2.5 py-1.5 text-xs font-medium hover:bg-gray-50"
              >
                <FileSpreadsheet size={14} /> CSV
              </button>
              <button
                onClick={() => queueExport(r.name, "PDF")}
                className="inline-flex items-center gap-1.5 rounded-md border border-gray-300 px-2.5 py-1.5 text-xs font-medium hover:bg-gray-50"
              >
                <FileText size={14} /> PDF
              </button>
            </div>
          </div>
        ))}
      </div>

      <SectionCard title="Recent exports" description="Generated by queued jobs">
        <div className="space-y-2">
          {exports.map((e) => (
            <div key={e.id} className="flex items-center justify-between rounded-lg border border-gray-200 px-4 py-3 text-sm">
              <span className="flex min-w-0 items-center gap-2">
                <span className="truncate">{e.filename}</span>
                <span
                  className={
                    e.status === "Ready"
                      ? "rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700"
                      : "rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700"
                  }
                >
                  {e.status}
                </span>
              </span>
              <button
                onClick={() => {
                  if (e.status !== "Ready") {
                    toast.info("Still rendering — download starts automatically");
                    return;
                  }
                  downloadDataset(e.kind, e.filename.replace(/\.pdf$/, ".csv"));
                }}
                className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-gray-700 hover:text-gray-900"
              >
                <Download size={14} /> Download
              </button>
            </div>
          ))}
        </div>
      </SectionCard>

      <NewItemDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="New report"
        description="Queue a custom export. Large jobs notify you when ready."
        fields={[
          {
            id: "kind",
            label: "Report type",
            placeholder: "Select report",
            options: reports.map((r) => ({ value: r.name, label: r.name })),
          },
          {
            id: "format",
            label: "Format",
            placeholder: "Select format",
            options: [
              { value: "CSV", label: "CSV" },
              { value: "PDF", label: "PDF" },
            ],
          },
        ]}
        submitLabel="Queue export"
        onSubmit={(v) => queueExport(v["kind"]!, (v["format"] as "CSV" | "PDF") ?? "CSV")}
      />
    </div>
  );
}