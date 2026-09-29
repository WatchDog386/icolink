import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { kes, when } from "@/components/app/admin/AdminUi";
import { Button } from "@/components/app/Button";
import { DataTable, type Column } from "@/components/app/DataTable";
import {
  DialogActions,
  fieldCls,
  modalCls,
  modalDescCls,
  modalTitleCls,
} from "@/components/app/NewItemDialog";
import { Card, Page, SectionCard } from "@/components/app/PageHeader";
import { StatusText } from "@/components/app/StatusPill";
import { FilterMenu } from "@/components/app/Toolbar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "@/lib/actions";
import { adminApi, ApiError, type AdminDisbursement, type AdminPaymentReview } from "@/lib/api";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/payouts")({
  component: AdminPayoutsPage,
});

const KIND_LABEL: Record<AdminDisbursement["kind"], string> = {
  transfer: "Transfer",
  refund: "Refund",
  settlement: "Settlement",
};

const KINDS = [
  { value: "", label: "Everything" },
  { value: "settlement", label: "Settlements" },
  { value: "transfer", label: "Transfers" },
  { value: "refund", label: "Refunds" },
];

const failed = (err: unknown, fallback: string) =>
  toast.error(err instanceof ApiError ? err.message : fallback);

/**
 * Money out that needs a person: live settlements, transfers and refunds
 * with no automatic rail (bank accounts, Paybills, Tills, card refunds) or
 * whose rail never answered, plus payments held because what arrived didn't
 * match what was asked.
 */
function AdminPayoutsPage() {
  const [filters, setFilters] = useState<Record<string, string>>({ kind: "" });
  const [acting, setActing] = useState<AdminDisbursement | null>(null);
  const [reviewing, setReviewing] = useState<AdminPaymentReview | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin", "disbursements"],
    queryFn: () => adminApi.disbursements(),
    refetchInterval: 60_000,
  });

  const kind = filters["kind"] ?? "";
  // Public ids (po_…, rfd_…, stl_…) are unique across kinds, so they key the rows.
  const rows = (data?.data ?? []).filter((d) => !kind || d.kind === kind);
  const reviews = (data?.reviews ?? []).map((r) => ({ ...r, id: r.reference }));

  const payoutColumns: Column<AdminDisbursement>[] = [
    {
      key: "type",
      header: "Type",
      cell: (d) => (
        <>
          <span className="block font-medium">{KIND_LABEL[d.kind]}</span>
          <span className="numeric block text-[12px] text-dash-muted">{d.id}</span>
        </>
      ),
    },
    {
      key: "merchant",
      header: "Merchant",
      cell: (d) =>
        d.merchant.id ? (
          <Link
            to="/admin/merchants/$id"
            params={{ id: d.merchant.id }}
            className="text-dash-blue hover:underline"
          >
            {d.merchant.name ?? d.merchant.id}
          </Link>
        ) : (
          "—"
        ),
    },
    {
      key: "amount",
      header: "Amount",
      align: "right",
      cell: (d) => (
        <span className="numeric font-semibold">
          {d.currency} {kes(d.amount)}
        </span>
      ),
    },
    {
      key: "destination",
      header: "Send to",
      cell: (d) => (
        <>
          <span className="block max-w-[320px]">{d.destination ?? "—"}</span>
          {d.note ? (
            <span className="block max-w-[320px] text-[12px] text-dash-muted">{d.note}</span>
          ) : null}
        </>
      ),
    },
    {
      key: "why",
      header: "Why it's here",
      cell: (d) =>
        d.why === "send_by_hand" ? (
          <StatusText status="PENDING" label="Send by hand" />
        ) : (
          <StatusText status="ATTENTION" label="No answer from rail" />
        ),
    },
    {
      key: "since",
      header: "Since",
      cell: (d) => (
        <span className="whitespace-nowrap text-dash-muted">
          {d.created_at ? when(d.created_at) : "—"}
        </span>
      ),
    },
    {
      key: "act",
      header: "",
      align: "right",
      cell: (d) => (
        <Button variant="outline" onClick={() => setActing(d)}>
          Record outcome
        </Button>
      ),
    },
  ];

  const reviewColumns: Column<AdminPaymentReview & { id: string }>[] = [
    {
      key: "payment",
      header: "Payment",
      cell: (r) => (
        <>
          <span className="numeric block font-medium">{r.reference}</span>
          <span className="numeric block text-[12px] text-dash-muted">
            {r.receipt ?? "No receipt"}
            {r.livemode ? "" : " · test"}
          </span>
        </>
      ),
    },
    { key: "merchant", header: "Merchant", cell: (r) => r.merchant.name ?? r.merchant.id ?? "—" },
    {
      key: "asked",
      header: "Asked",
      align: "right",
      cell: (r) => (
        <span className="numeric">
          {r.currency} {kes(r.amount)}
        </span>
      ),
    },
    {
      key: "paid",
      header: "Paid",
      align: "right",
      cell: (r) => (
        <span className="numeric font-semibold">
          {r.paid_amount === null ? "—" : `${r.currency} ${kes(r.paid_amount)}`}
        </span>
      ),
    },
    {
      key: "reason",
      header: "Why it was held",
      cell: (r) => <span className="block max-w-[280px]">{r.reason ?? "—"}</span>,
    },
    {
      key: "since",
      header: "Since",
      cell: (r) => (
        <span className="whitespace-nowrap text-dash-muted">
          {r.created_at ? when(r.created_at) : "—"}
        </span>
      ),
    },
    {
      key: "decide",
      header: "",
      align: "right",
      cell: (r) => (
        <Button variant="outline" onClick={() => setReviewing(r)}>
          Decide
        </Button>
      ),
    },
  ];

  return (
    <Page
      title="Money out"
      count={rows.length}
      help="Payouts to send by hand, and payments held because what arrived didn't match what was asked."
      filters={
        <FilterMenu
          fields={[{ id: "kind", label: "Type", options: KINDS }]}
          values={filters}
          onApply={setFilters}
        />
      }
    >
      {error ? (
        <Card>
          <p className="text-[14px] text-dash-red">
            Could not load this. Check the API is reachable.
          </p>
        </Card>
      ) : (
        <div className="space-y-[16px]">
          <SectionCard
            title="To send by hand"
            description="Live payouts with no automatic rail, or whose rail never answered."
            padded={false}
          >
            <DataTable
              card={false}
              columns={payoutColumns}
              rows={rows}
              loading={isLoading}
              emptyTitle="Nothing to send"
              emptyDescription="Every live payout has gone out on its own."
            />
          </SectionCard>

          <SectionCard
            title="Held for review"
            description="The customer paid, but not what was asked. Nothing is credited until you decide."
            padded={false}
          >
            <DataTable
              card={false}
              columns={reviewColumns}
              rows={reviews}
              loading={isLoading}
              emptyTitle="No payments are held"
              emptyDescription="Payments that arrive short or twice show up here."
            />
          </SectionCard>
        </div>
      )}

      <OutcomeDialog item={acting} onClose={() => setActing(null)} />
      <ReviewDialog payment={reviewing} onClose={() => setReviewing(null)} />
    </Page>
  );
}

function Choice({
  checked,
  onSelect,
  title,
  detail,
}: {
  checked: boolean;
  onSelect: () => void;
  title: string;
  detail: string;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={checked}
      onClick={onSelect}
      className={cn(
        "w-full rounded-[4px] border px-[14px] py-[10px] text-left transition-colors",
        checked
          ? "border-dash-green bg-dash-green-soft"
          : "border-dash-line hover:border-[#d6d6d6]",
      )}
    >
      <span className="block text-[14px] font-medium text-dash-text">{title}</span>
      <span className="block text-[13px] text-dash-muted">{detail}</span>
    </button>
  );
}

function OutcomeDialog({ item, onClose }: { item: AdminDisbursement | null; onClose: () => void }) {
  const queryClient = useQueryClient();
  const [outcome, setOutcome] = useState<"success" | "failed">("success");
  const [text, setText] = useState("");

  const record = useMutation({
    mutationFn: (d: AdminDisbursement) =>
      adminApi.completeDisbursement(
        d.kind,
        d.id,
        outcome === "success"
          ? { outcome, reference: text.trim() }
          : { outcome, reason: text.trim() },
      ),
    onSuccess: (res, d) => {
      toast.success(
        outcome === "success"
          ? `${KIND_LABEL[d.kind]} ${res.id} marked as sent`
          : `${KIND_LABEL[d.kind]} ${res.id} marked as failed; the money is back in the merchant's balance`,
      );
      void queryClient.invalidateQueries({ queryKey: ["admin"] });
      close();
    },
    onError: (err) => failed(err, "Could not record that."),
  });

  const close = () => {
    setOutcome("success");
    setText("");
    onClose();
  };

  const ready = outcome === "success" ? text.trim().length > 0 : text.trim().length >= 5;

  return (
    <Dialog open={item !== null} onOpenChange={(o) => !o && !record.isPending && close()}>
      <DialogContent className={modalCls}>
        <DialogHeader>
          <DialogTitle className={modalTitleCls}>
            {item ? `${KIND_LABEL[item.kind]} of ${item.currency} ${kes(item.amount)}` : ""}
          </DialogTitle>
          <DialogDescription className={modalDescCls}>
            {item?.destination ?? ""}
            {item?.merchant.name ? ` · for ${item.merchant.name}` : ""}
          </DialogDescription>
        </DialogHeader>
        <div role="radiogroup" aria-label="Outcome" className="grid gap-[8px]">
          <Choice
            checked={outcome === "success"}
            onSelect={() => setOutcome("success")}
            title="I sent it"
            detail="Record the bank or M-Pesa reference of the transfer you made."
          />
          <Choice
            checked={outcome === "failed"}
            onSelect={() => setOutcome("failed")}
            title="It couldn't be sent"
            detail="The money goes back to the merchant's balance, and they see your reason."
          />
        </div>
        <label className="block">
          <span className="text-[14px] text-dash-muted">
            {outcome === "success" ? "Reference" : "Why it couldn't be sent"}
          </span>
          {outcome === "success" ? (
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="e.g. FT26279XK4Q or SJK4H7T2LM"
              className={cn(fieldCls, "h-[40px]")}
            />
          ) : (
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={3}
              placeholder="e.g. The bank rejected the account number. Please check it in your payout settings."
              className={cn(fieldCls, "py-[8px]")}
            />
          )}
        </label>
        <DialogActions
          onCancel={close}
          onConfirm={() => item && record.mutate(item)}
          confirmLabel={record.isPending ? "Saving…" : "Record outcome"}
          disabled={!ready || record.isPending}
          danger={outcome === "failed"}
        />
      </DialogContent>
    </Dialog>
  );
}

function ReviewDialog({
  payment,
  onClose,
}: {
  payment: AdminPaymentReview | null;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [decision, setDecision] = useState<"credit" | "reject">("credit");
  const [note, setNote] = useState("");

  const decide = useMutation({
    mutationFn: (p: AdminPaymentReview) =>
      adminApi.reviewPayment(p.reference, { decision, note: note.trim() }),
    onSuccess: (res) => {
      toast.success(`${res.reference} is now ${res.status}`);
      void queryClient.invalidateQueries({ queryKey: ["admin"] });
      close();
    },
    onError: (err) => failed(err, "Could not record that decision."),
  });

  const close = () => {
    setDecision("credit");
    setNote("");
    onClose();
  };

  return (
    <Dialog open={payment !== null} onOpenChange={(o) => !o && !decide.isPending && close()}>
      <DialogContent className={modalCls}>
        <DialogHeader>
          <DialogTitle className={modalTitleCls}>{payment?.reference ?? ""}</DialogTitle>
          <DialogDescription className={modalDescCls}>
            {payment
              ? `Asked ${payment.currency} ${kes(payment.amount)}${payment.paid_amount === null ? "" : `, paid ${payment.currency} ${kes(payment.paid_amount)}`}`
              : ""}
          </DialogDescription>
        </DialogHeader>
        <div role="radiogroup" aria-label="Decision" className="grid gap-[8px]">
          <Choice
            checked={decision === "credit"}
            onSelect={() => setDecision("credit")}
            title="Credit it"
            detail="Mark the payment successful and credit the merchant the amount asked, as for any payment. Settle any difference with the customer first."
          />
          <Choice
            checked={decision === "reject"}
            onSelect={() => setDecision("reject")}
            title="Reject it"
            detail="Mark the payment failed. Return the customer's money outside TrioPay."
          />
        </div>
        <label className="block">
          <span className="text-[14px] text-dash-muted">Note for the audit trail</span>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            placeholder="e.g. Customer confirmed by phone they meant to pay the full amount."
            className={cn(fieldCls, "py-[8px]")}
          />
        </label>
        <DialogActions
          onCancel={close}
          onConfirm={() => payment && decide.mutate(payment)}
          confirmLabel={decide.isPending ? "Saving…" : "Record decision"}
          disabled={note.trim().length < 5 || decide.isPending}
          danger={decision === "reject"}
        />
      </DialogContent>
    </Dialog>
  );
}
