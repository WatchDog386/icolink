import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { DataTable, type Column } from "@/components/app/DataTable";
import { NewItemDialog } from "@/components/app/NewItemDialog";
import { PageHeader, SectionCard } from "@/components/app/PageHeader";
import { products } from "@/lib/mock";
import { toast } from "@/lib/actions";
import { Plus, FolderX } from "lucide-react";

export const Route = createFileRoute("/dashboard/products")({
  head: () => ({
    meta: [
      { title: "Products — PesaFlow" },
      { name: "description", content: "Manage products for payment links and invoices." },
      { property: "og:title", content: "Products — PesaFlow" },
      { property: "og:description", content: "Create and manage products for checkout." },
    ],
  }),
  component: Products,
});

type Product = (typeof products)[number];

const columns: Column<Product>[] = [
  { key: "id", header: "Product", cell: (r) => <span className="font-mono text-xs">{r.id}</span> },
  { key: "name", header: "Name", cell: (r) => r.name },
  { key: "description", header: "Description", cell: (r) => r.description },
  { key: "price", header: "Price", align: "right", cell: (r) => <span className="numeric font-medium">{r.price}</span> },
  { key: "currency", header: "Currency", cell: (r) => r.currency },
  { key: "active", header: "Active", cell: (r) => r.active ? "Yes" : "No" },
];

function Products() {
  const [rows, setRows] = useState(products);
  const [dialogOpen, setDialogOpen] = useState(false);

  const createProduct = (v: Record<string, string>) => {
    const priceKes = Math.max(1, Math.round(Number(v["price"]) || 0));
    setRows((prev) => [
      {
        id: `prod_${Date.now().toString(36).slice(-3)}`,
        name: v["name"]!,
        description: v["description"] || "—",
        price: `KES ${priceKes.toLocaleString("en-KE", { minimumFractionDigits: 2 })}`,
        currency: "KES",
        active: true,
      },
      ...prev,
    ]);
    toast.success(`Product "${v["name"]}" created`);
  };

  const newButton = (className: string) => (
    <button
      onClick={() => setDialogOpen(true)}
      className={`bg-[#00b87a] hover:bg-[#00a36d] text-white rounded text-sm font-medium flex items-center transition-colors focus:outline-none focus:ring-2 focus:ring-[#00b87a] ${className}`}
    >
      <Plus size={14} className="mr-2" />
      New Product
    </button>
  );

  return (
    <div className="flex flex-col h-full bg-white p-6">
      <PageHeader
        title="Products"
        description="Products represent goods or services you sell. Use them in payment links, invoices, and the storefront."
        actions={newButton("px-4 py-2 focus:ring-offset-1")}
      />

      {rows.length > 0 ? (
        <SectionCard padded={false} title="All products">
          <DataTable columns={columns} rows={rows} caption="Products" />
        </SectionCard>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center max-w-md mx-auto text-center py-16">
          <div className="text-[#00b87a] mb-6">
            <FolderX size={72} strokeWidth={1.5} />
          </div>
          <h2 className="text-2xl font-medium text-gray-800 mb-3 tracking-tight">
            No products found
          </h2>
          <p className="text-gray-500 text-sm leading-relaxed mb-8">
            Create products to represent goods or services you sell. Use them in payment links, invoices, and the storefront.
          </p>
          {newButton("px-5 py-2.5 focus:ring-offset-2 shadow-sm mx-auto")}
        </div>
      )}

      <NewItemDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="New product"
        description="Products can be attached to payment links, invoices and storefronts."
        fields={[
          { id: "name", label: "Product name", placeholder: "Website Development" },
          { id: "description", label: "Description", placeholder: "Custom business website with CMS", required: false },
          { id: "price", label: "Price (KES)", type: "number", placeholder: "150000" },
        ]}
        submitLabel="Create product"
        onSubmit={createProduct}
      />
    </div>
  );
}