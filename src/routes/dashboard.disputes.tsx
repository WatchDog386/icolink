import { createFileRoute } from "@tanstack/react-router";
import { DataTable, type Column } from "@/components/app/DataTable";
import { PageHeader, SectionCard } from "@/components/app/PageHeader";
import { disputes, formatMoney } from "@/lib/mock";
import { Plus, FolderX } from "lucide-react";

export const Route = createFileRoute("/dashboard/disputes")({
  head: () => ({
    meta: [
      { title: "Disputes — PesaFlow" },
      { name: "description", content: "Dispute cases and chargeback management." },
      { property: "og:title", content: "Disputes — PesaFlow" },
      { property: "og:description", content: "View and manage payment disputes and chargebacks." },
    ],
  }),
  component: Disputes,
});

type Dispute = (typeof disputes)[number];

const columns: Column<Dispute>[] = [
  { key: "id", header: "Dispute ID", cell: (r) => <span className="font-mono text-xs">{r.id}</span> },
  { key: "payment", header: "Payment", cell: (r) => <span className="font-mono text-xs">{r.payment}</span> },
  { key: "customer", header: "Customer", cell: (r) => r.customer },
  { key: "amount", header: "Amount", align: "right", cell: (r) => <span className="numeric font-medium">{formatMoney(r.amount)}</span> },
  { key: "status", header: "Status", cell: (r) => <span className="capitalize">{r.status.toLowerCase()}</span> },
  { key: "reason", header: "Reason", cell: (r) => r.reason },
  { key: "created", header: "Created", cell: (r) => r.created },
];

function Disputes() {
  return (
    <div className="flex flex-col h-full bg-white p-6">
      <PageHeader
        title="Disputes"
        description="Card disputes and chargebacks raised by customers. Respond before the deadline to contest."
        actions={
          <button className="bg-[#00b87a] hover:bg-[#00a36d] text-white px-4 py-2 rounded text-sm font-medium flex items-center transition-colors focus:outline-none focus:ring-2 focus:ring-[#00b87a] focus:ring-offset-1">
            <Plus size={14} className="mr-2" />
            New Dispute
          </button>
        }
      />

      <div className="flex-1 flex flex-col items-center justify-center max-w-md mx-auto text-center py-16">
        <div className="text-[#00b87a] mb-6">
          <FolderX size={72} strokeWidth={1.5} />
        </div>
        <h2 className="text-2xl font-medium text-gray-800 mb-3 tracking-tight">
          No disputes found
        </h2>
        <p className="text-gray-500 text-sm leading-relaxed mb-8">
          Disputes appear here when customers raise chargebacks or inquiries. You can respond with evidence before the deadline.
        </p>
        <button className="bg-[#00b87a] hover:bg-[#00a36d] text-white px-5 py-2.5 rounded text-sm font-medium flex items-center transition-colors focus:outline-none focus:ring-2 focus:ring-[#00b87a] focus:ring-offset-2 shadow-sm mx-auto">
          <Plus size={14} className="mr-2" />
          New Dispute
        </button>
      </div>

      {/* <SectionCard padded={false} title="All disputes">
        <DataTable columns={columns} rows={disputes} caption="Disputes" />
      </SectionCard> */}
    </div>
  );
}