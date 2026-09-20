import { createFileRoute } from "@tanstack/react-router";
import { DataTable, type Column } from "@/components/app/DataTable";
import { PageHeader, SectionCard } from "@/components/app/PageHeader";
import { subaccounts } from "@/lib/mock";
import { Plus, FolderX } from "lucide-react";

export const Route = createFileRoute("/dashboard/subaccounts")({
  head: () => ({
    meta: [
      { title: "Subaccounts — PesaFlow" },
      { name: "description", content: "Manage subaccounts and their payment settings." },
      { property: "og:title", content: "Subaccounts — PesaFlow" },
      { property: "og:description", content: "View and configure subaccounts." },
    ],
  }),
  component: Subaccounts,
});

type Subaccount = (typeof subaccounts)[number];

const columns: Column<Subaccount>[] = [
  { key: "id", header: "Subaccount", cell: (r) => <span className="font-mono text-xs">{r.id}</span> },
  { key: "name", header: "Name", cell: (r) => r.name },
  { key: "email", header: "Email", cell: (r) => r.email },
  { key: "status", header: "Status", cell: (r) => <span className="capitalize">{r.status.toLowerCase()}</span> },
  { key: "created", header: "Created", cell: (r) => r.created },
];

function Subaccounts() {
  return (
    <div className="flex flex-col h-full bg-white p-6">
      <PageHeader
        title="Subaccounts"
        description="Subaccounts let you split payouts and manage separate merchant identities under your account."
        actions={
          <button className="bg-[#00b87a] hover:bg-[#00a36d] text-white px-4 py-2 rounded text-sm font-medium flex items-center transition-colors focus:outline-none focus:ring-2 focus:ring-[#00b87a] focus:ring-offset-1">
            <Plus size={14} className="mr-2" />
            New Subaccount
          </button>
        }
      />

      {/* Empty State - shown when no subaccounts exist */}
      <div className="flex-1 flex flex-col items-center justify-center max-w-md mx-auto text-center py-16">
        <div className="text-[#00b87a] mb-6">
          <FolderX size={72} strokeWidth={1.5} />
        </div>
        <h2 className="text-2xl font-medium text-gray-800 mb-3 tracking-tight">
          No subaccounts found
        </h2>
        <p className="text-gray-500 text-sm leading-relaxed mb-8">
          The Split Payments feature on PesaFlow allows you to split money received from a transaction across multiple accounts. We call these accounts "subaccounts".
        </p>
        <button className="bg-[#00b87a] hover:bg-[#00a36d] text-white px-5 py-2.5 rounded text-sm font-medium flex items-center transition-colors focus:outline-none focus:ring-2 focus:ring-[#00b87a] focus:ring-offset-2 shadow-sm mx-auto">
          <Plus size={14} className="mr-2" />
          New Subaccount
        </button>
      </div>

      {/* Data Table - shown when subaccounts exist */}
      {/* <SectionCard padded={false} title="All subaccounts">
        <DataTable columns={columns} rows={subaccounts} caption="Subaccounts" />
      </SectionCard> */}
    </div>
  );
}