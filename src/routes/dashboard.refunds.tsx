import { createFileRoute } from "@tanstack/react-router";
import { DataTable, type Column } from "@/components/app/DataTable";
import { PageHeader, SectionCard } from "@/components/app/PageHeader";
import { refunds, formatMoney } from "@/lib/mock";
import { Plus, FolderX } from "lucide-react";

export const Route = createFileRoute("/dashboard/refunds")({
  head: () => ({
    meta: [
      { title: "Refunds — PesaFlow" },
      { name: "description", content: "Manage refunds and partial refunds." },
      { property: "og:title", content: "Refunds — PesaFlow" },
      { property: "og:description", content: "View and process refunds for completed payments." },
    ],
  }),
  component: Refunds,
});

type Refund = (typeof refunds)[number];

const columns: Column<Refund>[] = [
  { key: "id", header: "Refund ID", cell: (r) => <span className="font-mono text-xs">{r.id}</span> },
  { key: "payment", header: "Payment", cell: (r) => <span className="font-mono text-xs">{r.payment}</span> },
  { key: "amount", header: "Amount", align: "right", cell: (r) => <span className="numeric font-medium">{formatMoney(r.amount)}</span> },
  { key: "type", header: "Type", cell: (r) => r.type },
  { key: "status", header: "Status", cell: (r) => <span className="capitalize">{r.status.toLowerCase()}</span> },
  { key: "created", header: "Created", cell: (r) => r.created },
];

function Refunds() {
  return (
    <div className="flex flex-col h-full bg-white p-6">
      <PageHeader
        title="Refunds"
        description="Refunds for completed payments. Full or partial refunds are processed asynchronously."
        actions={
          <button className="bg-[#00b87a] hover:bg-[#00a36d] text-white px-4 py-2 rounded text-sm font-medium flex items-center transition-colors focus:outline-none focus:ring-2 focus:ring-[#00b87a] focus:ring-offset-1">
            <Plus size={14} className="mr-2" />
            New Refund
          </button>
        }
      />

      <div className="flex-1 flex flex-col items-center justify-center max-w-md mx-auto text-center py-16">
        <div className="text-[#00b87a] mb-6">
          <FolderX size={72} strokeWidth={1.5} />
        </div>
        <h2 className="text-2xl font-medium text-gray-800 mb-3 tracking-tight">
          No refunds found
        </h2>
        <p className="text-gray-500 text-sm leading-relaxed mb-8">
          Refunds appear here when you process full or partial refunds for completed payments.
        </p>
        <button className="bg-[#00b87a] hover:bg-[#00a36d] text-white px-5 py-2.5 rounded text-sm font-medium flex items-center transition-colors focus:outline-none focus:ring-2 focus:ring-[#00b87a] focus:ring-offset-2 shadow-sm mx-auto">
          <Plus size={14} className="mr-2" />
          New Refund
        </button>
      </div>

      {/* <SectionCard padded={false} title="All refunds">
        <DataTable columns={columns} rows={refunds} caption="Refunds" />
      </SectionCard> */}
    </div>
  );
}