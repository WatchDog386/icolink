import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { DataTable, type Column } from "@/components/app/DataTable";
import { NewItemDialog } from "@/components/app/NewItemDialog";
import { PageHeader, SectionCard } from "@/components/app/PageHeader";
import { plans, subscribers } from "@/lib/mock";
import { toast } from "@/lib/actions";
import { Plus, FolderX } from "lucide-react";

export const Route = createFileRoute("/dashboard/subscribers")({
  head: () => ({
    meta: [
      { title: "Subscribers — PesaFlow" },
      { name: "description", content: "Manage recurring payment subscribers." },
      { property: "og:title", content: "Subscribers — PesaFlow" },
      { property: "og:description", content: "View and manage subscribers for recurring billing." },
    ],
  }),
  component: Subscribers,
});

type Subscriber = (typeof subscribers)[number];

const columns: Column<Subscriber>[] = [
  { key: "id", header: "Subscriber", cell: (r) => <span className="font-mono text-xs">{r.id}</span> },
  { key: "customer", header: "Customer", cell: (r) => r.customer },
  { key: "email", header: "Email", cell: (r) => r.email },
  { key: "plan", header: "Plan", cell: (r) => r.plan },
  { key: "status", header: "Status", cell: (r) => <span className="capitalize">{r.status.toLowerCase()}</span> },
  { key: "nextBilling", header: "Next billing", cell: (r) => r.nextBilling },
];

function Subscribers() {
  const [rows, setRows] = useState(subscribers);
  const [dialogOpen, setDialogOpen] = useState(false);

  const createSubscriber = (v: Record<string, string>) => {
    setRows((prev) => [
      {
        id: `sub_${Date.now().toString(36).slice(-3)}`,
        customer: v["email"]!,
        email: v["email"]!,
        plan: v["plan"]!,
        status: "ACTIVE",
        nextBilling: new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10),
      },
      ...prev,
    ]);
    toast.success(`${v["email"]} subscribed to ${v["plan"]}`);
  };

  const newButton = (className: string) => (
    <button
      onClick={() => setDialogOpen(true)}
      className={`bg-[#00b87a] hover:bg-[#00a36d] text-white rounded text-sm font-medium flex items-center transition-colors focus:outline-none focus:ring-2 focus:ring-[#00b87a] ${className}`}
    >
      <Plus size={14} className="mr-2" />
      New Subscriber
    </button>
  );

  return (
    <div className="flex flex-col h-full bg-white p-6">
      <PageHeader
        title="Subscribers"
        description="Customers with active recurring payment mandates. Manage subscriptions and billing cycles."
        actions={newButton("px-4 py-2 focus:ring-offset-1")}
      />

      {rows.length > 0 ? (
        <SectionCard padded={false} title="All subscribers">
          <DataTable columns={columns} rows={rows} caption="Subscribers" />
        </SectionCard>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center max-w-md mx-auto text-center py-16">
          <div className="text-[#00b87a] mb-6">
            <FolderX size={72} strokeWidth={1.5} />
          </div>
          <h2 className="text-2xl font-medium text-gray-800 mb-3 tracking-tight">
            No subscribers found
          </h2>
          <p className="text-gray-500 text-sm leading-relaxed mb-8">
            Subscribers appear here when customers sign up for recurring payment plans.
          </p>
          {newButton("px-5 py-2.5 focus:ring-offset-2 shadow-sm mx-auto")}
        </div>
      )}

      <NewItemDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="New subscriber"
        description="Attach a customer to a recurring billing plan."
        fields={[
          { id: "email", label: "Customer email", type: "email", placeholder: "customer@example.co.ke" },
          {
            id: "plan",
            label: "Plan",
            placeholder: "Select plan",
            options: plans.map((p) => ({ value: p.name, label: `${p.name} — ${p.amount}` })),
          },
        ]}
        submitLabel="Add subscriber"
        onSubmit={createSubscriber}
      />
    </div>
  );
}