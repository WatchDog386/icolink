import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { DataTable, type Column } from "@/components/app/DataTable";
import { NewItemDialog } from "@/components/app/NewItemDialog";
import { PageHeader, SectionCard } from "@/components/app/PageHeader";
import { disputes, formatMoney } from "@/lib/mock";
import { toast } from "@/lib/actions";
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
  const [rows, setRows] = useState(disputes);
  const [dialogOpen, setDialogOpen] = useState(false);

  const createDispute = (v: Record<string, string>) => {
    const id = `dsp_${Date.now().toString(36).slice(-3)}`;
    setRows((prev) => [
      {
        id,
        payment: v["payment"]!,
        customer: v["customer"]!,
        amount: Math.max(1, Math.round(Number(v["amount"]) || 0)) * 100,
        status: "NEEDS_RESPONSE",
        reason: v["reason"]!,
        created: new Date().toISOString().slice(0, 10),
      },
      ...prev,
    ]);
    toast.success(`Dispute ${id} recorded — response due in 7 days`);
  };

  const newButton = (className: string) => (
    <button
      onClick={() => setDialogOpen(true)}
      className={`bg-[#00b87a] hover:bg-[#00a36d] text-white rounded text-sm font-medium flex items-center transition-colors focus:outline-none focus:ring-2 focus:ring-[#00b87a] ${className}`}
    >
      <Plus size={14} className="mr-2" />
      New Dispute
    </button>
  );

  return (
    <div className="flex flex-col h-full bg-white p-6">
      <PageHeader
        title="Disputes"
        description="Card disputes and chargebacks raised by customers. Respond before the deadline to contest."
        actions={newButton("px-4 py-2 focus:ring-offset-1")}
      />

      {rows.length > 0 ? (
        <SectionCard padded={false} title="All disputes">
          <DataTable columns={columns} rows={rows} caption="Disputes" />
        </SectionCard>
      ) : (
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
          {newButton("px-5 py-2.5 focus:ring-offset-2 shadow-sm mx-auto")}
        </div>
      )}

      <NewItemDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="New dispute"
        description="Record a customer inquiry or chargeback to track it through resolution."
        fields={[
          { id: "payment", label: "Payment reference", placeholder: "ORDER-10240" },
          { id: "customer", label: "Customer email", type: "email", placeholder: "customer@example.co.ke" },
          { id: "amount", label: "Disputed amount (KES)", type: "number", placeholder: "2500" },
          { id: "reason", label: "Reason", placeholder: "Product not received" },
        ]}
        submitLabel="Record dispute"
        onSubmit={createDispute}
      />
    </div>
  );
}