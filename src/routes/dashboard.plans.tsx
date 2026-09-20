import { createFileRoute } from "@tanstack/react-router";
import { DataTable, type Column } from "@/components/app/DataTable";
import { PageHeader, SectionCard } from "@/components/app/PageHeader";
import { plans } from "@/lib/mock";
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
  return (
    <div className="flex flex-col h-full bg-white p-6">
      <PageHeader
        title="Plans"
        description="Recurring billing plans define amount, interval and currency. Attach subscribers to plans to automate billing."
        actions={
          <button className="bg-[#00b87a] hover:bg-[#00a36d] text-white px-4 py-2 rounded text-sm font-medium flex items-center transition-colors focus:outline-none focus:ring-2 focus:ring-[#00b87a] focus:ring-offset-1">
            <Plus size={14} className="mr-2" />
            New Plan
          </button>
        }
      />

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
        <button className="bg-[#00b87a] hover:bg-[#00a36d] text-white px-5 py-2.5 rounded text-sm font-medium flex items-center transition-colors focus:outline-none focus:ring-2 focus:ring-[#00b87a] focus:ring-offset-2 shadow-sm mx-auto">
          <Plus size={14} className="mr-2" />
          New Plan
        </button>
      </div>

      {/* <SectionCard padded={false} title="All plans">
        <DataTable columns={columns} rows={plans} caption="Plans" />
      </SectionCard> */}
    </div>
  );
}