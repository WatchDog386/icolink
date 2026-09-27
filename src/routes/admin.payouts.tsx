import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  AdminPageHeader,
  FilterChips,
  kes,
  TableCard,
  tdCls,
  thCls,
  when,
} from "@/components/app/admin/AdminUi";
import {
  DialogActions,
  fieldCls,
  modalCls,
  modalDescCls,
  modalTitleCls,
} from "@/components/app/NewItemDialog";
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
  const [kind, setKind] = useState("");
  const [acting, setActing] = useState<AdminDisbursement | null>(null);
  const [reviewing, setReviewing] = useState<AdminPaymentReview | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin", "disbursements"],
    queryFn: () => adminApi.disbursements(),
    refetchInterval: 60_000,
  });

  const rows = (data?.data ?? []).filter((d) => !kind || d.kind === kind);
  const reviews = data?.reviews ?? [];

  return (
    <div className="mx-auto max-w-[1280px] px-[16px] py-[26px] sm:px-[26px]">
      <AdminPageHeader
        title="Money out"
        lead={
          data
            ? `${data.data.length} payout${data.data.length === 1 ? "" : "s"} to send by hand · ${reviews.length} payment${reviews.length === 1 ? "" : "s"} held for review`
            : "Payouts to send by hand, and payments held for review"
        }
      />

      <div className="mt-[20px] flex flex-wrap items-center gap-[10px]">
        <FilterChips options={KINDS} value={kind} onChange={setKind} />
      </div>

      <TableCard
        isLoading={isLoading}
        error={error}
        isEmpty={rows.length === 0}
        emptyText="Nothing to send. Every live payout has gone out on its own."
        page={1}
        onPage={() => {}}
      >
        <thead>
          <tr>
            <th className={thCls}>Type</th>
            <th className={thCls}>Merchant</th>
            <th className={cn(thCls, "text-right")}>Amount</th>
            <th className={thCls}>Send to</th>
            <th className={thCls}>Why it's here</th>
            <th className={thCls}>Since</th>
            <th className={thCls} />
          </tr>
        </thead>
        <tbody>
          {rows.map((d) => (
            <tr key={`${d.kind}-${d.id}`}>
              <td className={tdCls}>
                <span className="block font-medium text-dash-text">{KIND_LABEL[d.kind]}</span>
                <span className="numeric block text-[12px] text-dash-muted">{d.id}</span>
              </td>
              <td className={tdCls}>
                {d.merchant.id ? (
                  <Link
                    to="/admin/merchants/$id"
                    params={{ id: d.merchant.id }}
                    className="text-dash-blue hover:underline"
                  >
                    {d.merchant.name ?? d.merchant.id}
                  </Link>
                ) : (
                  "—"
                )}
              </td>
              <td className={cn(tdCls, "numeric text-right font-semibold text-dash-text")}>
                {d.currency} {kes(d.amount)}
              </td>
              <td className={tdCls}>
                <span className="block max-w-[320px] text-dash-text">{d.destination ?? "—"}</span>
                {d.note ? (
                  <span className="block max-w-[320px] text-[12px] text-dash-muted">{d.note}</span>
                ) : null}
              </td>
              <td className={tdCls}>
                <span
                  className={cn(
                    "rounded-full px-[10px] py-[3px] text-[12px] font-semibold",
                    d.why === "send_by_hand"
                      ? "bg-dash-amber/15 text-dash-amber"
                      : "bg-dash-red/12 text-dash-red",
                  )}
                >
                  {d.why === "send_by_hand" ? "Send by hand" : "No answer from rail"}
                </span>
              </td>
              <td className={cn(tdCls, "text-dash-muted")}>
                {d.created_at ? when(d.created_at) : "—"}
              </td>
              <td className={cn(tdCls, "text-right")}>
                <button
                  onClick={() => setActing(d)}
                  className="rounded-[5px] px-[12px] py-[6px] text-[13px] font-semibold text-dash-text ring-1 ring-[#dedede] transition-colors hover:bg-[#fafafa]"
                >
                  Record outcome
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </TableCard>

      <h2 className="mt-[36px] text-[17px] font-semibold text-dash-text">Held for review</h2>
      <p className="mt-[4px] text-[14px] text-dash-muted">
        The customer paid, but not what was asked. Nothing is credited until you decide.
      </p>
      <TableCard
        isLoading={isLoading}
        error={error}
        isEmpty={reviews.length === 0}
        emptyText="No payments are held."
        page={1}
        onPage={() => {}}
      >
        <thead>
          <tr>
            <th className={thCls}>Payment</th>
            <th className={thCls}>Merchant</th>
            <th className={cn(thCls, "text-right")}>Asked</th>
            <th className={cn(thCls, "text-right")}>Paid</th>
            <th className={thCls}>Why it was held</th>
            <th className={thCls}>Since</th>
            <th className={thCls} />
          </tr>
        </thead>
        <tbody>
          {reviews.map((r) => (
            <tr key={r.reference}>
              <td className={tdCls}>
                <span className="numeric block font-medium text-dash-text">{r.reference}</span>
                <span className="numeric block text-[12px] text-dash-muted">
                  {r.receipt ?? "No receipt"}
                  {r.livemode ? "" : " · test"}
                </span>
              </td>
              <td className={tdCls}>{r.merchant.name ?? r.merchant.id ?? "—"}</td>
              <td className={cn(tdCls, "numeric text-right text-dash-text")}>
                {r.currency} {kes(r.amount)}
              </td>
              <td className={cn(tdCls, "numeric text-right font-semibold text-dash-text")}>
                {r.paid_amount === null ? "—" : `${r.currency} ${kes(r.paid_amount)}`}
              </td>
              <td className={cn(tdCls, "max-w-[280px] text-dash-text")}>{r.reason ?? "—"}</td>
              <td className={cn(tdCls, "text-dash-muted")}>
                {r.created_at ? when(r.created_at) : "—"}
              </td>
              <td className={cn(tdCls, "text-right")}>
                <button
                  onClick={() => setReviewing(r)}
                  className="rounded-[5px] px-[12px] py-[6px] text-[13px] font-semibold text-dash-text ring-1 ring-[#dedede] transition-colors hover:bg-[#fafafa]"
                >
                  Decide
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </TableCard>

      <OutcomeDialog item={acting} onClose={() => setActing(null)} />
      <ReviewDialog payment={reviewing} onClose={() => setReviewing(null)} />
    </div>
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
