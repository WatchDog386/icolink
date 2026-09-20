import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { DataTable, type Column } from "@/components/app/DataTable";
import { NewItemDialog } from "@/components/app/NewItemDialog";
import { PageHeader, SectionCard } from "@/components/app/PageHeader";
import { storefronts } from "@/lib/mock";
import { toast } from "@/lib/actions";
import { Plus, FolderX } from "lucide-react";

export const Route = createFileRoute("/dashboard/storefronts")({
  head: () => ({
    meta: [
      { title: "Storefronts — PesaFlow" },
      { name: "description", content: "Manage your hosted storefront pages." },
      { property: "og:title", content: "Storefronts — PesaFlow" },
      { property: "og:description", content: "Create and customize hosted checkout pages." },
    ],
  }),
  component: Storefronts,
});

type Storefront = (typeof storefronts)[number];

const columns: Column<Storefront>[] = [
  { key: "id", header: "Storefront", cell: (r) => <span className="font-mono text-xs">{r.id}</span> },
  { key: "name", header: "Name", cell: (r) => r.name },
  { key: "slug", header: "Slug", cell: (r) => <span className="font-mono text-xs">{r.slug}</span> },
  { key: "status", header: "Status", cell: (r) => <span className="capitalize">{r.status.toLowerCase()}</span> },
  { key: "products", header: "Products", align: "right", cell: (r) => r.products },
  { key: "created", header: "Created", cell: (r) => r.created },
];

function Storefronts() {
  const [rows, setRows] = useState(storefronts);
  const [dialogOpen, setDialogOpen] = useState(false);

  const createStorefront = (v: Record<string, string>) => {
    const slug = v["name"]!.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || `store-${Date.now().toString(36).slice(-4)}`;
    setRows((prev) => [
      {
        id: `store_${Date.now().toString(36).slice(-3)}`,
        name: v["name"]!,
        slug,
        status: "DRAFT",
        products: 0,
        created: new Date().toISOString().slice(0, 10),
      },
      ...prev,
    ]);
    toast.success(`Storefront "${v["name"]}" created as draft`);
  };

  const newButton = (className: string) => (
    <button
      onClick={() => setDialogOpen(true)}
      className={`bg-[#00b87a] hover:bg-[#00a36d] text-white rounded text-sm font-medium flex items-center transition-colors focus:outline-none focus:ring-2 focus:ring-[#00b87a] ${className}`}
    >
      <Plus size={14} className="mr-2" />
      New Storefront
    </button>
  );

  return (
    <div className="flex flex-col h-full bg-white p-6">
      <PageHeader
        title="Storefronts"
        description="Hosted checkout pages for your products. Share the link or embed on your site."
        actions={newButton("px-4 py-2 focus:ring-offset-1")}
      />

      {rows.length > 0 ? (
        <SectionCard padded={false} title="All storefronts">
          <DataTable columns={columns} rows={rows} caption="Storefronts" />
        </SectionCard>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center max-w-md mx-auto text-center py-16">
          <div className="text-[#00b87a] mb-6">
            <FolderX size={72} strokeWidth={1.5} />
          </div>
          <h2 className="text-2xl font-medium text-gray-800 mb-3 tracking-tight">
            No storefronts found
          </h2>
          <p className="text-gray-500 text-sm leading-relaxed mb-8">
            Create hosted checkout pages for your products. Share the link or embed on your site.
          </p>
          {newButton("px-5 py-2.5 focus:ring-offset-2 shadow-sm mx-auto")}
        </div>
      )}

      <NewItemDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="New storefront"
        description="Spin up a hosted checkout page in seconds."
        fields={[{ id: "name", label: "Storefront name", placeholder: "Duka Fresh Shop" }]}
        submitLabel="Create storefront"
        onSubmit={createStorefront}
      />
    </div>
  );
}