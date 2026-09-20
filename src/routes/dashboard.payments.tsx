import { createFileRoute } from "@tanstack/react-router";
import { DataTable, type Column } from "@/components/app/DataTable";
import { PageHeader, SectionCard } from "@/components/app/PageHeader";
import { StatCard } from "@/components/app/StatCard";
import { StatusPill } from "@/components/app/StatusPill";
import { formatMoney, payments, type Payment } from "@/lib/mock";
import { Plus, FolderX } from "lucide-react";

export const Route = createFileRoute("/dashboard/payments")({
  head: () => ({
    meta: [
      { title: "Payments — PesaFlow" },
      { name: "description", content: "Create, verify and inspect payments across M-Pesa, Airtel Money and card rails." },
      { property: "og:title", content: "Payments — PesaFlow" },
      { property: "og:description", content: "Create, verify and inspect payments in one place." },
    ],
  }),
  component: Payments,
});

const columns: Column<Payment>[] = [
  { key: "ref", header: "Reference", cell: (r) => <span className="font-mono text-xs">{r.reference}</span> },
  { key: "cust", header: "Customer", cell: (r) => r.customer },
  { key: "method", header: "Method", cell: (r) => <span className="capitalize">{r.provider}</span> },
  { key: "status", header: "Status", cell: (r) => <StatusPill status={r.status} /> },
  { key: "amt", header: "Amount", align: "right", cell: (r) => <span className="numeric font-medium">{formatMoney(r.amount)}</span> },
  {
    key: "act",
    header: "",
    align: "right",
    cell: () => (
      <button className="rounded-md border border-gray-300 px-2.5 py-1 text-xs font-medium hover:bg-gray-50">
        Verify
      </button>
    ),
  },
];

function Payments() {
  return (
    <div className="flex flex-col h-full bg-white p-6">
      <PageHeader
        title="Payments"
        description="POST /api/v1/payments requires an Idempotency-Key header. Duplicate keys return the original payment instead of charging twice."
        actions={
          <button className="bg-[#00b87a] hover:bg-[#00a36d] text-white px-4 py-2 rounded text-sm font-medium flex items-center transition-colors focus:outline-none focus:ring-2 focus:ring-[#00b87a] focus:ring-offset-1">
            <Plus size={14} className="mr-2" />
            New Payment
          </button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Successful" value="1,284" delta={8.1} />
        <StatCard label="Pending" value="37" hint="Awaiting STK confirmation" />
        <StatCard label="Failed" value="52" delta={-3.2} />
        <StatCard label="Expired" value="11" hint="Checkout session timeout" />
      </div>

      {payments.length > 0 ? (
        <SectionCard padded={false} title="Payment log">
          <DataTable columns={columns} rows={payments.slice(0, 14)} caption="Payment log" />
        </SectionCard>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center max-w-md mx-auto text-center py-16">
          <div className="text-[#00b87a] mb-6">
            <FolderX size={72} strokeWidth={1.5} />
          </div>
          <h2 className="text-2xl font-medium text-gray-800 mb-3 tracking-tight">
            No payments found
          </h2>
          <p className="text-gray-500 text-sm leading-relaxed mb-8">
            Payments appear here when customers complete checkout via M-Pesa, Airtel Money or card.
          </p>
          <button className="bg-[#00b87a] hover:bg-[#00a36d] text-white px-5 py-2.5 rounded text-sm font-medium flex items-center transition-colors focus:outline-none focus:ring-2 focus:ring-[#00b87a] focus:ring-offset-2 shadow-sm mx-auto">
            <Plus size={14} className="mr-2" />
            New Payment
          </button>
        </div>
      )}
    </div>
  );
}