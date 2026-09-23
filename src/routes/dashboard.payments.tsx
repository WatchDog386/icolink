import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Button } from "@/components/app/Button";
import { DataTable, type Column } from "@/components/app/DataTable";
import { NewItemDialog } from "@/components/app/NewItemDialog";
import { Page, SectionCard } from "@/components/app/PageHeader";
import { PaymentDrawer } from "@/components/app/PaymentDrawer";
import { StatCard } from "@/components/app/StatCard";
import { StatusText } from "@/components/app/StatusPill";
import { formatMoney, payments, type Payment, type Provider } from "@/lib/mock";
import { toast } from "@/lib/actions";
import { CheckCircle2, Clock, Plus, TimerOff, XCircle } from "lucide-react";

export const Route = createFileRoute("/dashboard/payments")({
  head: () => ({
    meta: [
      { title: "Payments — TrioPay" },
      {
        name: "description",
        content: "Create, verify and inspect payments across M-Pesa, Airtel Money and card rails.",
      },
      { property: "og:title", content: "Payments — TrioPay" },
      { property: "og:description", content: "Create, verify and inspect payments in one place." },
    ],
  }),
  component: Payments,
});

const columns: Column<Payment>[] = [
  {
    key: "ref",
    header: "Reference",
    cell: (r) => <span className="font-mono text-xs">{r.reference}</span>,
  },
  { key: "cust", header: "Customer", cell: (r) => r.customer },
  {
    key: "method",
    header: "Method",
    cell: (r) => <span className="capitalize">{r.provider}</span>,
  },
  { key: "status", header: "Status", cell: (r) => <StatusText status={r.status} /> },
  {
    key: "amt",
    header: "Amount",
    align: "right",
    cell: (r) => <span className="numeric font-medium">{formatMoney(r.amount)}</span>,
  },
];

function Payments() {
  const [rows, setRows] = useState(payments.slice(0, 14));
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selected, setSelected] = useState<Payment | null>(null);

  /**
   * Derived from the rows the table below actually renders. These tiles used
   * to be hardcoded ("1,284", "37", "52", "11") and contradicted the 14-row
   * fixture rendered underneath them.
   */
  const counts = useMemo(() => {
    const base = { SUCCESS: 0, PENDING: 0, FAILED: 0, EXPIRED: 0 };
    for (const r of rows) {
      if (r.status in base) base[r.status as keyof typeof base] += 1;
    }
    return base;
  }, [rows]);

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

  const verifyColumns: Column<Payment>[] = [
    ...columns,
    {
      key: "act",
      header: "",
      align: "right",
      cell: (r: Payment) => (
        <Button
          size="sm"
          variant="outline"
          onClick={(e) => {
            e.stopPropagation();
            setSelected(r);
            toast.success(`${r.reference} verified — status ${r.status.toLowerCase()}`);
          }}
        >
          Verify
        </Button>
      ),
    },
  ];

  const actionButton = (
    <Button icon={Plus} onClick={() => setDialogOpen(true)}>
      New Payment
    </Button>
  );

  return (
    <Page
      title="Payments"
      help="POST /api/v1/payments requires an Idempotency-Key header. Duplicate keys return the original payment instead of charging twice."
      actions={actionButton}
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Successful" value={String(counts.SUCCESS)} icon={CheckCircle2} />
        <StatCard
          label="Pending"
          value={String(counts.PENDING)}
          hint="Awaiting STK confirmation"
          icon={Clock}
        />
        <StatCard label="Failed" value={String(counts.FAILED)} icon={XCircle} />
        <StatCard
          label="Expired"
          value={String(counts.EXPIRED)}
          hint="Checkout session timeout"
          icon={TimerOff}
        />
      </div>

      <SectionCard padded={false} title="Payment log">
        <DataTable
          columns={verifyColumns}
          rows={rows}
          caption="Payment log"
          onRowClick={setSelected}
          emptyTitle="No payments found"
          emptyDescription="Payments appear here when customers complete checkout via M-Pesa, Airtel Money or card."
          emptyAction={actionButton}
        />
      </SectionCard>

      <NewItemDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="New payment"
        description="Initialize a payment and send an M-Pesa STK push, Airtel Money prompt or card checkout."
        fields={[
          {
            id: "customer",
            label: "Customer email",
            type: "email",
            placeholder: "customer@example.co.ke",
          },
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
    </Page>
  );
}
