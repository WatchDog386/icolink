import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { DataTable, type Column } from "@/components/app/DataTable";
import { NewItemDialog } from "@/components/app/NewItemDialog";
import { PageHeader, SectionCard } from "@/components/app/PageHeader";
import { customers, formatMoney } from "@/lib/mock";
import { toast } from "@/lib/actions";
import { Plus, FolderX } from "lucide-react";

export const Route = createFileRoute("/dashboard/customers")({
  head: () => ({
    meta: [
      { title: "Customers — PesaFlow" },
      { name: "description", content: "Customer records scoped to your merchant account, with lifetime spend and payment counts." },
      { property: "og:title", content: "Customers — PesaFlow" },
      { property: "og:description", content: "Customer records with lifetime spend and payment history." },
    ],
  }),
  component: Customers,
});

type Customer = (typeof customers)[number];

const columns: Column<Customer>[] = [
  { key: "email", header: "Customer", cell: (r) => r.email },
  { key: "phone", header: "Phone", cell: (r) => <span className="numeric text-xs">{r.phone}</span> },
  { key: "first", header: "First seen", cell: (r) => r.first },
  { key: "count", header: "Payments", align: "right", cell: (r) => r.payments },
  { key: "spend", header: "Lifetime spend", align: "right", cell: (r) => <span className="numeric font-medium">{formatMoney(r.spend)}</span> },
];

function Customers() {
  const [rows, setRows] = useState(customers);
  const [dialogOpen, setDialogOpen] = useState(false);

  const createCustomer = (v: Record<string, string>) => {
    setRows((prev) => [
      {
        id: `cus_${Date.now().toString(36)}`,
        email: v["email"]!,
        phone: v["phone"] || "—",
        payments: 0,
        spend: 0,
        first: new Date().toISOString().slice(0, 10),
      },
      ...prev,
    ]);
    toast.success(`Customer ${v["email"]} created`);
  };

  const newButton = (className: string) => (
    <button
      onClick={() => setDialogOpen(true)}
      className={`bg-[#00b87a] hover:bg-[#00a36d] text-white rounded text-sm font-medium flex items-center transition-colors focus:outline-none focus:ring-2 focus:ring-[#00b87a] ${className}`}
    >
      <Plus size={14} className="mr-2" />
      New Customer
    </button>
  );

  return (
    <div className="flex flex-col h-full bg-white p-6">
      <PageHeader
        title="Customers"
        description="Customers are tenant-scoped by merchant_id on the server. Phone numbers are masked in list views."
        actions={newButton("px-4 py-2 focus:ring-offset-1")}
      />

      {rows.length > 0 ? (
        <SectionCard padded={false} title="Customer directory">
          <DataTable columns={columns} rows={rows} caption="Customer directory" />
        </SectionCard>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center max-w-md mx-auto text-center py-16">
          <div className="text-[#00b87a] mb-6">
            <FolderX size={72} strokeWidth={1.5} />
          </div>
          <h2 className="text-2xl font-medium text-gray-800 mb-3 tracking-tight">
            No customers found
          </h2>
          <p className="text-gray-500 text-sm leading-relaxed mb-8">
            Customers appear here after their first successful payment.
          </p>
          {newButton("px-5 py-2.5 focus:ring-offset-2 shadow-sm mx-auto")}
        </div>
      )}

      <NewItemDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="New customer"
        description="Create a customer record. They can check out immediately with M-Pesa, Airtel Money or card."
        fields={[
          { id: "email", label: "Email address", type: "email", placeholder: "customer@example.co.ke" },
          { id: "phone", label: "Phone number", placeholder: "+254 7XX XXX XXX", required: false },
        ]}
        submitLabel="Create customer"
        onSubmit={createCustomer}
      />
    </div>
  );
}