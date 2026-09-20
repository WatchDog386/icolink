import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { DataTable, type Column } from "@/components/app/DataTable";
import { NewItemDialog } from "@/components/app/NewItemDialog";
import { PageHeader, SectionCard } from "@/components/app/PageHeader";
import { subaccounts } from "@/lib/mock";
import { toast } from "@/lib/actions";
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
  const [rows, setRows] = useState(subaccounts);
  const [dialogOpen, setDialogOpen] = useState(false);

  const createSubaccount = (v: Record<string, string>) => {
    setRows((prev) => [
      {
        id: `sub_${Date.now().toString(36).slice(-3)}`,
        name: v["name"]!,
        email: v["email"]!,
        status: "PENDING",
        created: new Date().toISOString().slice(0, 10),
      },
      ...prev,
    ]);
    toast.success(`Subaccount "${v["name"]}" created — pending verification`);
  };

  const newButton = (className: string) => (
    <button
      onClick={() => setDialogOpen(true)}
      className={`bg-[#00b87a] hover:bg-[#00a36d] text-white rounded text-sm font-medium flex items-center transition-colors focus:outline-none focus:ring-2 focus:ring-[#00b87a] ${className}`}
    >
      <Plus size={14} className="mr-2" />
      New Subaccount
    </button>
  );

  return (
    <div className="flex flex-col h-full bg-white p-6">
      <PageHeader
        title="Subaccounts"
        description="Subaccounts let you split payouts and manage separate merchant identities under your account."
        actions={newButton("px-4 py-2 focus:ring-offset-1")}
      />

      {rows.length > 0 ? (
        <SectionCard padded={false} title="All subaccounts">
          <DataTable columns={columns} rows={rows} caption="Subaccounts" />
        </SectionCard>
      ) : (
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
          {newButton("px-5 py-2.5 focus:ring-offset-2 shadow-sm mx-auto")}
        </div>
      )}

      <NewItemDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="New subaccount"
        description="Split incoming payments across branches or business units."
        fields={[
          { id: "name", label: "Subaccount name", placeholder: "Duka Fresh - Nakuru" },
          { id: "email", label: "Settlement email", type: "email", placeholder: "branch@business.co.ke" },
        ]}
        submitLabel="Create subaccount"
        onSubmit={createSubaccount}
      />
    </div>
  );
}