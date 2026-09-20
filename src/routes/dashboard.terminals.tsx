import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { DataTable, type Column } from "@/components/app/DataTable";
import { NewItemDialog } from "@/components/app/NewItemDialog";
import { PageHeader, SectionCard } from "@/components/app/PageHeader";
import { terminals } from "@/lib/mock";
import { toast } from "@/lib/actions";
import { Plus, FolderX } from "lucide-react";

export const Route = createFileRoute("/dashboard/terminals")({
  head: () => ({
    meta: [
      { title: "Terminals — PesaFlow" },
      { name: "description", content: "Manage physical payment terminals." },
      { property: "og:title", content: "Terminals — PesaFlow" },
      { property: "og:description", content: "View and configure payment terminals." },
    ],
  }),
  component: Terminals,
});

type Terminal = (typeof terminals)[number];

const columns: Column<Terminal>[] = [
  { key: "id", header: "Terminal ID", cell: (r) => <span className="font-mono text-xs">{r.id}</span> },
  { key: "label", header: "Label", cell: (r) => r.label },
  { key: "location", header: "Location", cell: (r) => r.location },
  { key: "status", header: "Status", cell: (r) => <span className="capitalize">{r.status.toLowerCase()}</span> },
  { key: "lastSeen", header: "Last seen", cell: (r) => r.lastSeen },
];

function Terminals() {
  const [rows, setRows] = useState(terminals);
  const [dialogOpen, setDialogOpen] = useState(false);

  const createTerminal = (v: Record<string, string>) => {
    setRows((prev) => [
      {
        id: `trm_${Date.now().toString(36).slice(-3)}`,
        label: v["label"]!,
        location: v["location"]!,
        status: "ONLINE",
        lastSeen: "Just now",
      },
      ...prev,
    ]);
    toast.success(`Terminal "${v["label"]}" registered and online`);
  };

  const newButton = (className: string) => (
    <button
      onClick={() => setDialogOpen(true)}
      className={`bg-[#00b87a] hover:bg-[#00a36d] text-white rounded text-sm font-medium flex items-center transition-colors focus:outline-none focus:ring-2 focus:ring-[#00b87a] ${className}`}
    >
      <Plus size={14} className="mr-2" />
      New Terminal
    </button>
  );

  return (
    <div className="flex flex-col h-full bg-white p-6">
      <PageHeader
        title="Terminals"
        description="Manage your physical payment terminals. Assign to locations and monitor connectivity."
        actions={newButton("px-4 py-2 focus:ring-offset-1")}
      />

      {rows.length > 0 ? (
        <SectionCard padded={false} title="All terminals">
          <DataTable columns={columns} rows={rows} caption="Terminals" />
        </SectionCard>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center max-w-md mx-auto text-center py-16">
          <div className="text-[#00b87a] mb-6">
            <FolderX size={72} strokeWidth={1.5} />
          </div>
          <h2 className="text-2xl font-medium text-gray-800 mb-3 tracking-tight">
            No terminals found
          </h2>
          <p className="text-gray-500 text-sm leading-relaxed mb-8">
            Register your physical payment terminals to track their status, location, and connectivity.
          </p>
          {newButton("px-5 py-2.5 focus:ring-offset-2 shadow-sm mx-auto")}
        </div>
      )}

      <NewItemDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="New terminal"
        description="Register a physical POS terminal to a location."
        fields={[
          { id: "label", label: "Terminal label", placeholder: "Shop Counter #2" },
          { id: "location", label: "Location", placeholder: "Nairobi CBD" },
        ]}
        submitLabel="Register terminal"
        onSubmit={createTerminal}
      />
    </div>
  );
}