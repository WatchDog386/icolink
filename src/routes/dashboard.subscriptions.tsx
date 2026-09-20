import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { DataTable, type Column } from "@/components/app/DataTable";
import { NewItemDialog } from "@/components/app/NewItemDialog";
import { PageHeader, SectionCard } from "@/components/app/PageHeader";
import { plans, subscriptions } from "@/lib/mock";
import { toast } from "@/lib/actions";
import { Plus, FolderX } from "lucide-react";

export const Route = createFileRoute("/dashboard/subscriptions")({
  head: () => ({
    meta: [
      { title: "Subscriptions — PesaFlow" },
      { name: "description", content: "View and manage active subscriptions." },
      { property: "og:title", content: "Subscriptions — PesaFlow" },
      { property: "og:description", content: "Active subscription instances with billing details." },
    ],
  }),
  component: Subscriptions,
});

type Subscription = (typeof subscriptions)[number];

const columns: Column<Subscription>[] = [
  { key: "id", header: "Subscription", cell: (r) => <span className="font-mono text-xs">{r.id}</span> },
  { key: "customer", header: "Customer", cell: (r) => r.customer },
  { key: "plan", header: "Plan", cell: (r) => r.plan },
  { key: "status", header: "Status", cell: (r) => <span className="capitalize">{r.status.toLowerCase()}</span> },
  { key: "currentPeriodEnd", header: "Current period ends", cell: (r) => r.currentPeriodEnd },
  { key: "cancelAt", header: "Cancels at", cell: (r) => r.cancelAt || "—" },
];

function Subscriptions() {
  const [rows, setRows] = useState(subscriptions);
  const [dialogOpen, setDialogOpen] = useState(false);

  const createSubscription = (v: Record<string, string>) => {
    const end = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10);
    setRows((prev) => [
      {
        id: `subs_${Date.now().toString(36).slice(-3)}`,
        customer: v["email"]!,
        plan: v["plan"]!,
        status: "ACTIVE",
        currentPeriodEnd: end,
        cancelAt: null,
      },
      ...prev,
    ]);
    toast.success(`Subscription started for ${v["email"]} on ${v["plan"]}`);
  };

  const newButton = (className: string) => (
    <button
      onClick={() => setDialogOpen(true)}
      className={`bg-[#00b87a] hover:bg-[#00a36d] text-white rounded text-sm font-medium flex items-center transition-colors focus:outline-none focus:ring-2 focus:ring-[#00b87a] ${className}`}
    >
      <Plus size={14} className="mr-2" />
      New Subscription
    </button>
  );

  return (
    <div className="flex flex-col h-full bg-white p-6">
      <PageHeader
        title="Subscriptions"
        description="Individual subscription instances linking customers to plans. Each subscription has its own billing cycle."
        actions={newButton("px-4 py-2 focus:ring-offset-1")}
      />

      {rows.length > 0 ? (
        <SectionCard padded={false} title="All subscriptions">
          <DataTable columns={columns} rows={rows} caption="Subscriptions" />
        </SectionCard>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center max-w-md mx-auto text-center py-16">
          <div className="text-[#00b87a] mb-6">
            <FolderX size={72} strokeWidth={1.5} />
          </div>
          <h2 className="text-2xl font-medium text-gray-800 mb-3 tracking-tight">
            No subscriptions found
          </h2>
          <p className="text-gray-500 text-sm leading-relaxed mb-8">
            Subscriptions appear here when customers are attached to recurring billing plans.
          </p>
          {newButton("px-5 py-2.5 focus:ring-offset-2 shadow-sm mx-auto")}
        </div>
      )}

      <NewItemDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="New subscription"
        description="Start billing a customer on a recurring plan."
        fields={[
          { id: "email", label: "Customer email", type: "email", placeholder: "customer@example.co.ke" },
          {
            id: "plan",
            label: "Plan",
            placeholder: "Select plan",
            options: plans.map((p) => ({ value: p.name, label: `${p.name} — ${p.amount}` })),
          },
        ]}
        submitLabel="Start subscription"
        onSubmit={createSubscription}
      />
    </div>
  );
}