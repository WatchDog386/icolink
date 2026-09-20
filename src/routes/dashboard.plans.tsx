import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { DataTable, type Column } from "@/components/app/DataTable";
import { NewItemDialog } from "@/components/app/NewItemDialog";
import { PageHeader, SectionCard } from "@/components/app/PageHeader";
import { plans } from "@/lib/mock";
import { toast } from "@/lib/actions";
import { Plus, FolderX } from "lucide-react";

export const Route = createFileRoute("/dashboard/plans")({
  head: () => ({
    meta: [
      { title: "Plans — PesaFlow" },
      { name: "description", content: "Manage recurring billing plans." },
      { property: "og:title", content: "Plans — PesaFlow" },
      { property: "og:description", content: "Create and manage subscription plans." },
    ],
  }),
  component: Plans,
});

type Plan = (typeof plans)[number];

const columns: Column<Plan>[] = [
  { key: "id", header: "Plan ID", cell: (r) => <span className="font-mono text-xs">{r.id}</span> },
  { key: "name", header: "Name", cell: (r) => r.name },
  { key: "amount", header: "Amount", align: "right", cell: (r) => <span className="numeric font-medium">{r.amount}</span> },
  { key: "interval", header: "Interval", cell: (r) => r.interval },
  { key: "currency", header: "Currency", cell: (r) => r.currency },
  { key: "subscribers", header: "Subscribers", align: "right", cell: (r) => r.subscribers },
  { key: "status", header: "Status", cell: (r) => <span className="capitalize">{r.status.toLowerCase()}</span> },
];

function Plans() {
  const [rows, setRows] = useState(plans);
  const [dialogOpen, setDialogOpen] = useState(false);

  const createPlan = (v: Record<string, string>) => {
    const amountKes = Math.max(1, Math.round(Number(v["amount"]) || 0));
    setRows((prev) => [
      {
        id: `plan_${Date.now().toString(36).slice(-3)}`,
        name: v["name"]!,
        amount: `KES ${amountKes.toLocaleString("en-KE", { minimumFractionDigits: 2 })}`,
        interval: v["interval"]!,
        currency: "KES",
        subscribers: 0,
        status: "ACTIVE",
      },
      ...prev,
    ]);
    toast.success(`Plan "${v["name"]}" created`);
  };

  const newButton = (className: string) => (
    <button
      onClick={() => setDialogOpen(true)}
      className={`bg-[#00b87a] hover:bg-[#00a36d] text-white rounded text-sm font-medium flex items-center transition-colors focus:outline-none focus:ring-2 focus:ring-[#00b87a] ${className}`}
    >
      <Plus size={14} className="mr-2" />
      New Plan
    </button>
  );

  return (
    <div className="flex flex-col h-full bg-white p-6">
      <PageHeader
        title="Plans"
        description="Recurring billing plans define amount, interval and currency. Attach subscribers to plans to automate billing."
        actions={newButton("px-4 py-2 focus:ring-offset-1")}
      />

      {rows.length > 0 ? (
        <SectionCard padded={false} title="All plans">
          <DataTable columns={columns} rows={rows} caption="Plans" />
        </SectionCard>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center max-w-md mx-auto text-center py-16">
          <div className="text-[#00b87a] mb-6">
            <FolderX size={72} strokeWidth={1.5} />
          </div>
          <h2 className="text-2xl font-medium text-gray-800 mb-3 tracking-tight">
            No plans found
          </h2>
          <p className="text-gray-500 text-sm leading-relaxed mb-8">
            Create plans to define recurring billing amounts, intervals and currencies for your subscribers.
          </p>
          {newButton("px-5 py-2.5 focus:ring-offset-2 shadow-sm mx-auto")}
        </div>
      )}

      <NewItemDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="New plan"
        description="Define a recurring amount, interval and currency."
        fields={[
          { id: "name", label: "Plan name", placeholder: "Monthly Retainer" },
          { id: "amount", label: "Amount (KES)", type: "number", placeholder: "4500" },
          {
            id: "interval",
            label: "Billing interval",
            placeholder: "Select interval",
            options: [
              { value: "monthly", label: "Monthly" },
              { value: "quarterly", label: "Quarterly" },
              { value: "yearly", label: "Yearly" },
            ],
          },
        ]}
        submitLabel="Create plan"
        onSubmit={createPlan}
      />
    </div>
  );
}