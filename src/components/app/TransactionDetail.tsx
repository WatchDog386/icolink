import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Avatar, Card, DetailRow, Page, Tabs } from "@/components/app/PageHeader";
import { NewItemDialog } from "@/components/app/NewItemDialog";
import { StatusPill, StatusText, statusLabel } from "@/components/app/StatusPill";
import { useDisputes, useRefunds } from "@/lib/classic-data";
import { ApiError } from "@/lib/api";
import { liveApi } from "@/lib/live-api";
import { channelLabel, customerName, formatMoney, type Payment } from "@/lib/mock";
import { dateTime } from "@/lib/format";
import { toast } from "@/lib/actions";
import { cn } from "@/lib/utils";

type Tab = "timeline" | "refunds" | "disputes";

/** Human outcome, as in Paystack's "Message" row. */
function message(p: Payment) {
  switch (p.status) {
    case "SUCCESS":
      return "Approved";
    case "REFUNDED":
    case "PARTIALLY_REFUNDED":
      return "Approved · Refunded";
    case "FAILED":
      return "Failed";
    case "PENDING":
    case "PROCESSING":
      return "Waiting for the customer";
    default:
      return "Abandoned";
  }
}

/** The status Paystack shows for anything that never completed. */
function displayStatus(p: Payment) {
  if (p.status === "EXPIRED" || p.status === "CANCELLED" || p.status === "CREATED") {
    return "ABANDONED";
  }
  if (p.status === "REFUNDED" || p.status === "PARTIALLY_REFUNDED") return "REVERSED";
  return p.status;
}

/**
 * What is known about the checkout, from the payment record alone: when it
 * started, on which channel, and how it ended.
 */
function timeline(p: Payment): { at: string | null; text: string; error?: boolean }[] {
  const channel = channelLabel(p.provider);
  const events: { at: string | null; text: string; error?: boolean }[] = [
    { at: p.created_at || null, text: `Checkout started on ${channel}` },
  ];
  const status = displayStatus(p);
  if (status === "SUCCESS" || status === "REVERSED") {
    events.push({ at: null, text: `Paid with ${channel}` });
    if (status === "REVERSED") events.push({ at: null, text: "Refunded to the customer" });
  } else if (status === "FAILED") {
    events.push({ at: null, text: `Error: ${channel} did not complete the payment`, error: true });
  } else if (status === "PENDING" || status === "PROCESSING") {
    events.push({ at: null, text: "Waiting for the customer to confirm" });
  } else {
    events.push({ at: null, text: "The customer left before paying" });
  }
  return events;
}

/**
 * Transaction detail, laid out like Paystack's: amount and status on top,
 * label/value rows, the customer card; a grey panel with the timeline and
 * this payment's refunds and disputes on the right. Opens in place of the list.
 */
export function TransactionDetail({
  payment: p,
  onBack,
}: {
  payment: Payment;
  onBack: () => void;
}) {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<Tab>("timeline");
  const [refundOpen, setRefundOpen] = useState(false);
  const refunds = useRefunds().rows.filter((r) => r.payment === p.reference);
  const disputes = useDisputes().rows.filter((d) => d.payment === p.reference);
  const status = displayStatus(p);
  const name = customerName(p.customer);
  const refunded = refunds.reduce((sum, r) => sum + r.amount, 0);
  const refundable = p.status === "SUCCESS" && refunded < p.amount;

  const rail = (
    <div className="px-[16px] pb-[40px] sm:px-[30px]">
      <Tabs<Tab>
        tabs={[
          { id: "timeline", label: "Timeline" },
          { id: "refunds", label: `Refunds${refunds.length ? ` (${refunds.length})` : ""}` },
          { id: "disputes", label: `Disputes${disputes.length ? ` (${disputes.length})` : ""}` },
        ]}
        value={tab}
        onChange={setTab}
        className="mt-[14px]"
      />

      {tab === "timeline" ? (
        <ol className="max-w-[560px] py-[20px]">
          {timeline(p).map((e, i) => (
            <li key={i} className="relative flex gap-[18px] py-[8px]">
              <span className="numeric w-[120px] shrink-0 text-right text-[14px] text-dash-muted">
                {e.at ? dateTime(e.at) : ""}
              </span>
              <span className="relative w-[10px] shrink-0">
                <span className="absolute inset-y-[-8px] left-1/2 w-px -translate-x-1/2 bg-dash-line" />
                <span
                  className={cn(
                    "absolute left-1/2 top-[6px] size-[7px] -translate-x-1/2 rounded-full",
                    e.error ? "bg-dash-red" : "bg-dash-blue",
                  )}
                />
              </span>
              <span className={cn("text-[15px]", e.error ? "text-dash-red" : "text-dash-text")}>
                {e.text}
              </span>
            </li>
          ))}
        </ol>
      ) : tab === "refunds" ? (
        <Card padded={false} className="mt-[24px] max-w-[560px]">
          {refunds.map((r) => (
            <div
              key={r.id}
              className="flex items-center justify-between gap-4 border-b border-dash-row px-[24px] py-[20px]"
            >
              <span>
                <span className="numeric block text-[15px] font-medium text-dash-text">
                  {formatMoney(r.amount)}
                </span>
                <span className="block text-[13px] text-dash-muted">
                  {r.merchantNote !== "—" ? r.merchantNote : statusLabel(r.type)}
                </span>
              </span>
              <StatusText status={r.status} />
            </div>
          ))}
          <div className="flex items-center justify-between gap-4 px-[24px] py-[20px]">
            <span className="text-[15px] text-dash-muted">
              {refunds.length === 0 ? "No refund attempts" : `${formatMoney(refunded)} refunded`}
            </span>
            {refundable ? (
              <button
                onClick={() => setRefundOpen(true)}
                className="text-[15px] font-medium text-dash-blue hover:underline"
              >
                New Refund
              </button>
            ) : null}
          </div>
        </Card>
      ) : (
        <Card padded={false} className="mt-[24px] max-w-[560px]">
          {disputes.length === 0 ? (
            <p className="px-[24px] py-[26px] text-[15px] text-dash-muted">
              No disputes on this transaction
            </p>
          ) : (
            disputes.map((d) => (
              <div
                key={d.id}
                className="flex items-center justify-between gap-4 border-b border-dash-row px-[24px] py-[20px] last:border-0"
              >
                <span>
                  <span className="numeric block text-[15px] font-medium text-dash-text">
                    {formatMoney(d.amount)}
                  </span>
                  <span className="block text-[13px] text-dash-muted">{d.reason}</span>
                </span>
                <StatusText status={d.status} />
              </div>
            ))
          )}
        </Card>
      )}
    </div>
  );

  return (
    <Page
      title="Transactions"
      crumbs={[{ label: "Transactions", onClick: onBack }, { label: p.reference }]}
      rail={rail}
      railWidth="half"
      surface="white"
      className="gap-0"
    >
      <div className="max-w-[640px]">
        <div className="flex items-start justify-between gap-4 px-[8px] pb-[26px]">
          <div>
            <p className="text-[15px] text-dash-muted">Amount</p>
            <p className="numeric mt-[6px] text-[26px] leading-[32px] text-dash-text">
              {formatMoney(p.amount, p.currency)}
            </p>
          </div>
          <StatusPill status={status} label={statusLabel(status)} />
        </div>

        <div className="border-t border-dash-line px-[8px]">
          <DetailRow label="Reference" value={p.reference} copy={p.reference} />
          <DetailRow
            label="Receipt Number"
            value={p.provider_reference ?? "—"}
            {...(p.provider_reference ? { copy: p.provider_reference } : {})}
          />
          <DetailRow label="Channel" value={channelLabel(p.provider)} />
          <DetailRow label="Fees" value={formatMoney(p.fee_amount, p.currency)} />
          <DetailRow label="Net Amount" value={formatMoney(p.net_amount, p.currency)} />
          <DetailRow label="Created At" value={p.created_at ? dateTime(p.created_at) : "—"} />
          <DetailRow label="Message" value={message(p)} />
        </div>

        {p.customer ? (
          <Card padded={false} className="mt-[30px]">
            <div className="flex items-center gap-[16px] px-[24px] py-[20px]">
              <Avatar name={name} size={48} />
              <div className="min-w-0">
                <p className="truncate text-[16px] font-medium text-dash-text">{name}</p>
                <p className="truncate text-[15px] text-dash-text">{p.customer}</p>
              </div>
            </div>
          </Card>
        ) : null}
      </div>

      <NewItemDialog
        open={refundOpen}
        onOpenChange={setRefundOpen}
        title="New Refund"
        description={`Refund ${p.reference}. M-Pesa and Airtel Money refunds arrive in minutes; card refunds take 5–10 business days.`}
        initialValues={{ amount: ((p.amount - refunded) / 100).toFixed(2), reason: "" }}
        fields={[
          {
            id: "amount",
            label: `Refund amount (${p.currency})`,
            type: "number",
            hint: `Up to ${formatMoney(p.amount - refunded, p.currency)}`,
          },
          {
            id: "reason",
            label: "Reason",
            placeholder: "Order cancelled",
            required: false,
          },
        ]}
        submitLabel="Refund"
        onSubmit={(v) => {
          const minor = Math.round(parseFloat(v["amount"] ?? "0") * 100);
          const left = p.amount - refunded;
          if (!(minor >= 100 && minor <= left)) {
            toast.error(`Enter an amount between 1.00 and ${formatMoney(left, p.currency)}`);
            return false;
          }
          void liveApi
            .createRefund({
              payment: p.reference,
              amount: minor,
              type: minor === p.amount ? "full" : "partial",
              ...(v["reason"] ? { reason: v["reason"] } : {}),
            })
            .then(
              () => {
                void queryClient.invalidateQueries({ queryKey: ["live", "refunds"] });
                setRefundOpen(false);
                setTab("refunds");
                toast.success(
                  `Refund of ${formatMoney(minor, p.currency)} queued for ${p.reference}`,
                );
              },
              (err: unknown) =>
                toast.error(err instanceof ApiError ? err.message : "Couldn't queue the refund"),
            );
          // Stays open until the API answers.
          return false;
        }}
      />
    </Page>
  );
}
