import { createFileRoute } from "@tanstack/react-router";
import { DataTable, type Column } from "@/components/app/DataTable";
import { PageHeader, SectionCard } from "@/components/app/PageHeader";
import { subscribers } from "@/lib/mock";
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
  return (
    <div className="flex flex-col h-full bg-white p-6">
      <PageHeader
        title="Subscribers"
        description="Customers with active recurring payment mandates. Manage subscriptions and billing cycles."
        actions={
          <button className="bg-[#00b87a] hover:bg-[#00a36d] text-white px-4 py-2 rounded text-sm font-medium flex items-center transition-colors focus:outline-none focus:ring-2 focus:ring-[#00b87a] focus:ring-offset-1">
            <Plus size={14} className="mr-2" />
            New Subscriber
          </button>
        }
      />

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
        <button className="bg-[#00b87a] hover:bg-[#00a36d] text-white px-5 py-2.5 rounded text-sm font-medium flex items-center transition-colors focus:outline-none focus:ring-2 focus:ring-[#00b87a] focus:ring-offset-2 shadow-sm mx-auto">
          <Plus size={14} className="mr-2" />
          New Subscriber
        </button>
      </div>

      {/* <SectionCard padded={false} title="All subscribers">
        <DataTable columns={columns} rows={subscribers} caption="Subscribers" />
      </SectionCard> */}
    </div>
  );
}