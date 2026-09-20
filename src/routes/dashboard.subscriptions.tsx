import { createFileRoute } from "@tanstack/react-router";
import { DataTable, type Column } from "@/components/app/DataTable";
import { PageHeader, SectionCard } from "@/components/app/PageHeader";
import { subscriptions } from "@/lib/mock";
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
  return (
    <div className="flex flex-col h-full bg-white p-6">
      <PageHeader
        title="Subscriptions"
        description="Individual subscription instances linking customers to plans. Each subscription has its own billing cycle."
        actions={
          <button className="bg-[#00b87a] hover:bg-[#00a36d] text-white px-4 py-2 rounded text-sm font-medium flex items-center transition-colors focus:outline-none focus:ring-2 focus:ring-[#00b87a] focus:ring-offset-1">
            <Plus size={14} className="mr-2" />
            New Subscription
          </button>
        }
      />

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
        <button className="bg-[#00b87a] hover:bg-[#00a36d] text-white px-5 py-2.5 rounded text-sm font-medium flex items-center transition-colors focus:outline-none focus:ring-2 focus:ring-[#00b87a] focus:ring-offset-2 shadow-sm mx-auto">
          <Plus size={14} className="mr-2" />
          New Subscription
        </button>
      </div>

      {/* <SectionCard padded={false} title="All subscriptions">
        <DataTable columns={columns} rows={subscriptions} caption="Subscriptions" />
      </SectionCard> */}
    </div>
  );
}