import { createFileRoute } from "@tanstack/react-router";
import { DataTable, type Column } from "@/components/app/DataTable";
import { PageHeader, SectionCard } from "@/components/app/PageHeader";
import { products } from "@/lib/mock";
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
  return (
    <div className="flex flex-col h-full bg-white p-6">
      <PageHeader
        title="Products"
        description="Products represent goods or services you sell. Use them in payment links, invoices, and the storefront."
        actions={
          <button className="bg-[#00b87a] hover:bg-[#00a36d] text-white px-4 py-2 rounded text-sm font-medium flex items-center transition-colors focus:outline-none focus:ring-2 focus:ring-[#00b87a] focus:ring-offset-1">
            <Plus size={14} className="mr-2" />
            New Product
          </button>
        }
      />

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
        <button className="bg-[#00b87a] hover:bg-[#00a36d] text-white px-5 py-2.5 rounded text-sm font-medium flex items-center transition-colors focus:outline-none focus:ring-2 focus:ring-[#00b87a] focus:ring-offset-2 shadow-sm mx-auto">
          <Plus size={14} className="mr-2" />
          New Product
        </button>
      </div>

      {/* <SectionCard padded={false} title="All products">
        <DataTable columns={columns} rows={products} caption="Products" />
      </SectionCard> */}
    </div>
  );
}