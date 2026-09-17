import { createFileRoute } from "@tanstack/react-router";
import { DataTable, type Column } from "@/components/app/DataTable";
import { PageHeader, SectionCard } from "@/components/app/PageHeader";
import { customers, formatMoney } from "@/lib/mock";

export const Route = createFileRoute("/_merchant/customers")({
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
  return (
    <>
      <PageHeader
        title="Customers"
        description="Customers are tenant-scoped by merchant_id on the server. Phone numbers are masked in list views."
      />
      <SectionCard padded={false} title="Customer directory">
        <DataTable columns={columns} rows={customers} caption="Customer directory" />
      </SectionCard>
    </>
  );
}
