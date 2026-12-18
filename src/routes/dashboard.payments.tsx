import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Button } from "@/components/app/Button";
import { DataTable, type Column } from "@/components/app/DataTable";
import { NewItemDialog } from "@/components/app/NewItemDialog";
import { Page, SectionCard } from "@/components/app/PageHeader";
import { PaymentDrawer } from "@/components/app/PaymentDrawer";
import { StatCard } from "@/components/app/StatCard";
import { StatusText } from "@/components/app/StatusPill";
import { ApiError } from "@/lib/api";
import { usePayments } from "@/lib/classic-data";
import { liveApi } from "@/lib/live-api";
import { formatMoney, type Payment } from "@/lib/mock";
import { toast } from "@/lib/actions";
import { CheckCircle2, Clock, Plus, TimerOff, XCircle } from "lucide-react";

export const Route = createFileRoute("/dashboard/payments")({
  head: () => ({
    meta: [
      { title: "Payments — ICOLINK" },
      {
        name: "description",
        content: "Create, verify and inspect payments across M-Pesa, Airtel Money and card rails.",
      },
      { property: "og:title", content: "Payments — ICOLINK" },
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
  const queryClient = useQueryClient();
  const { rows, loading, error } = usePayments();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selected, setSelected] = useState<Payment | null>(null);

  /** Counted from the payments below, which are this business's real ones. */
  const counts = useMemo(() => {
    const base = { SUCCESS: 0, PENDING: 0, FAILED: 0, EXPIRED: 0 };
    for (const r of rows) {
      if (r.status in base) base[r.status as keyof typeof base] += 1;
    }
    return base;
  }, [rows]);

  /**
   * Starts a real payment: M-Pesa and Airtel Money send the customer a prompt,
   * card opens checkout. The idempotency key makes a double click harmless.
   */
  const createPayment = (v: Record<string, string>) => {
    const amount = Math.round((Number(v["amount"]) || 0) * 100);
    if (amount < 100) {
      toast.error("The amount must be at least KES 1.00");
      return false;
    }
    const method = (v["method"] ?? "mpesa") as "mpesa" | "airtel" | "card";
    const phone = v["phone"]?.trim();
    if (method !== "card" && !phone) {
      toast.error("Add the customer's phone number to send the prompt");
      return false;
    }
    void liveApi
      .createPayment(
        {
          amount,
          email: (v["customer"] ?? "").trim(),
          payment_method: method,
          ...(phone ? { phone } : {}),
        },
        crypto.randomUUID(),
      )
      .then(
        (res) => {
          void queryClient.invalidateQueries({ queryKey: ["live", "payments"] });
          setDialogOpen(false);
          toast.success(`Payment ${res.data.reference} started`);
        },
        (err: unknown) =>
          toast.error(err instanceof ApiError ? err.message : "Couldn't start the payment"),
      );
    // Closes once the API accepts it.
    return false;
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
            void liveApi.verifyPayment(r.reference).then(
              (res) => {
                void queryClient.invalidateQueries({ queryKey: ["live", "payments"] });
                toast.success(`${r.reference}: ${res.data.status}`);
              },
              (err: unknown) =>
                toast.error(err instanceof ApiError ? err.message : "Couldn't verify the payment"),
            );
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
          loading={loading}
          emptyTitle={error ? "Couldn't load payments" : "No payments found"}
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
            id: "phone",
            label: "Customer phone",
            placeholder: "+254 712 345 678",
            required: false,
            hint: "Needed for M-Pesa and Airtel Money.",
          },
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
