import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { DataTable, type Column } from "@/components/app/DataTable";
import { NewItemDialog } from "@/components/app/NewItemDialog";
import { PageHeader, SectionCard } from "@/components/app/PageHeader";
import { PaymentDrawer } from "@/components/app/PaymentDrawer";
import { StatCard } from "@/components/app/StatCard";
import { StatusPill } from "@/components/app/StatusPill";
import { formatMoney, payments, type Payment, type Provider } from "@/lib/mock";
import { toast } from "@/lib/actions";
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
  const [rows, setRows] = useState(payments.slice(0, 14));
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selected, setSelected] = useState<Payment | null>(null);

  const createPayment = (v: Record<string, string>) => {
    const amountKes = Math.max(1, Math.round(Number(v["amount"]) || 0));
    const amount = amountKes * 100;
    const fee = Math.round(amount * 0.015) + 1000;
    const n = rows.length + 10248;
    const payment: Payment = {
      id: `pay_01J${Date.now().toString(36).toUpperCase().slice(-6)}`,
      reference: `ORDER-${n}`,
      provider_reference: null,
      customer: v["customer"]!,
      amount,
      currency: "KES",
      fee_amount: fee,
      net_amount: amount - fee,
      provider: (v["method"] as Provider) ?? "mpesa",
      status: "PENDING",
      created_at: new Date().toISOString(),
    };
    setRows((prev) => [payment, ...prev]);
    toast.success(`Payment ${payment.reference} initialized — STK push sent`);
  };

  const verifyColumns: Column<Payment>[] = columns.map((c) =>
    c.key === "act"
      ? {
          ...c,
          cell: (r: Payment) => (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setSelected(r);
                toast.success(`${r.reference} verified — status ${r.status.toLowerCase()}`);
              }}
              className="rounded-md border border-gray-300 px-2.5 py-1 text-xs font-medium hover:bg-gray-50"
            >
              Verify
            </button>
          ),
        }
      : c,
  );

  const newButton = (className: string) => (
    <button
      onClick={() => setDialogOpen(true)}
      className={`bg-[#00b87a] hover:bg-[#00a36d] text-white rounded text-sm font-medium flex items-center transition-colors focus:outline-none focus:ring-2 focus:ring-[#00b87a] ${className}`}
    >
      <Plus size={14} className="mr-2" />
      New Payment
    </button>
  );

  return (
    <div className="flex flex-col h-full bg-white p-6">
      <PageHeader
        title="Payments"
        description="POST /api/v1/payments requires an Idempotency-Key header. Duplicate keys return the original payment instead of charging twice."
        actions={newButton("px-4 py-2 focus:ring-offset-1")}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Successful" value="1,284" delta={8.1} />
        <StatCard label="Pending" value="37" hint="Awaiting STK confirmation" />
        <StatCard label="Failed" value="52" delta={-3.2} />
        <StatCard label="Expired" value="11" hint="Checkout session timeout" />
      </div>

      {rows.length > 0 ? (
        <SectionCard padded={false} title="Payment log">
          <div
            onClick={(e) => {
              const tr = (e.target as HTMLElement).closest("tr[data-pay]");
              if (tr) {
                const p = rows.find((x) => x.id === tr.getAttribute("data-pay"));
                if (p) setSelected(p);
              }
            }}
          >
            <DataTable
              columns={verifyColumns}
              rows={rows}
              caption="Payment log"
              rowAttrs={(r) => ({ "data-pay": r.id })}
            />
          </div>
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
          {newButton("px-5 py-2.5 focus:ring-offset-2 shadow-sm mx-auto")}
        </div>
      )}

      <NewItemDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="New payment"
        description="Initialize a payment and send an M-Pesa STK push, Airtel Money prompt or card checkout."
        fields={[
          { id: "customer", label: "Customer email", type: "email", placeholder: "customer@example.co.ke" },
          { id: "amount", label: "Amount (KES)", type: "number", placeholder: "5000" },
          {
            id: "method",
            label: "Payment method",
            placeholder: "Select method",
            options: [
              { value: "mpesa", label: "M-Pesa" },
              { value: "airtel", label: "Airtel Money" },
              { value: "card", label: "Card" },
            ],
          },
        ]}
        submitLabel="Send payment request"
        onSubmit={createPayment}
      />
      <PaymentDrawer payment={selected} onClose={() => setSelected(null)} />
    </div>
  );
}