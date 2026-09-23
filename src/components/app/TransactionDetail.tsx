import { History, Info, Monitor, Smartphone } from "lucide-react";
import { useState } from "react";
import { Avatar, Card, DetailRow, Page, Tabs } from "@/components/app/PageHeader";
import { NewItemDialog } from "@/components/app/NewItemDialog";
import { StatusPill, statusLabel } from "@/components/app/StatusPill";
import { channelLabel, customerName, formatMoney, type Payment } from "@/lib/mock";
import { dateTime } from "@/lib/format";
import { toast } from "@/lib/actions";
import { cn } from "@/lib/utils";

type Tab = "analytics" | "refunds" | "disputes";

/** Human outcome, as in Paystack's "Message" row. */
function message(p: Payment) {
  switch (p.status) {
    case "SUCCESS":
      return "Approved";
    case "REFUNDED":
    case "PARTIALLY_REFUNDED":
      return "Approved · Refunded";
    case "FAILED":
      return p.provider === "card" ? "Declined by the bank" : "Customer cancelled the prompt";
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

/** Deterministic checkout analytics for the fixture payment. */
function analytics(p: Payment, index: number) {
  const failed = p.status === "FAILED";
  const abandoned = displayStatus(p) === "ABANDONED";
  const wallet = p.provider === "mpesa" ? "M-Pesa" : "Airtel Money";
  const phone = p.provider === "mpesa" ? "0712 ••• 204" : "0733 ••• 418";
  const events: [string, string][] =
    p.provider === "card"
      ? [
          ["00:01", "Set payment method to: card"],
          ["00:06", "Filled in card details"],
          ["00:11", "Completed 3D Secure authentication"],
        ]
      : [
          ["00:01", `Set payment method to: ${p.provider}`],
          ["00:03", `Sent a ${wallet} prompt to ${phone}`],
          ["00:09", `Customer entered their ${wallet} PIN`],
        ];
  if (failed) {
    events[2] = [
      events[2]![0],
      p.provider === "card"
        ? "Error: Card declined by the bank (05)"
        : "Error: The customer cancelled the prompt (1032)",
    ];
  } else if (abandoned) {
    events.splice(2, 1, ["00:40", "Customer closed checkout"]);
  } else if (p.status === "PENDING" || p.status === "PROCESSING") {
    events.splice(2, 1, ["00:05", "Waiting for the customer to confirm"]);
  }
  return {
    seconds: 6 + ((index * 7) % 38),
    device: index % 3 === 0 ? "Mobile" : "Desktop",
    attempts: failed ? 2 : 1,
    errors: failed ? 1 : 0,
    account:
      p.provider === "card"
        ? { label: "Card", value: "•••• 4081 (Visa)" }
        : { label: "Mobile Money Number", value: phone },
    bank:
      p.provider === "card"
        ? "Equity Bank (KE)"
        : p.provider === "mpesa"
          ? "M-PESA (KE)"
          : "Airtel (KE)",
    authorization: `AUTH_${p.id.slice(-6).toLowerCase()}`,
    ip: `41.90.${(index * 13 + 64) % 255}.${(index * 29 + 17) % 255}`,
    events,
  };
}

/**
 * Transaction detail, laid out like Paystack's: amount and status on top,
 * label/value rows, the customer card; a grey panel with Analytics, Refunds
 * and Disputes tabs on the right. Opens in place of the list.
 */
export function TransactionDetail({
  payment: p,
  index,
  onBack,
}: {
  payment: Payment;
  index: number;
  onBack: () => void;
}) {
  const [tab, setTab] = useState<Tab>("analytics");
  const [refundOpen, setRefundOpen] = useState(false);
  const [refunds, setRefunds] = useState<{ amount: number; reason: string }[]>([]);
  const a = analytics(p, index);
  const status = displayStatus(p);
  const name = customerName(p.customer);
  const refundable = p.status === "SUCCESS" && refunds.length === 0;

  const rail = (
    <div className="px-[16px] pb-[40px] sm:px-[30px]">
      <Tabs<Tab>
        tabs={[
          { id: "analytics", label: "Analytics" },
          { id: "refunds", label: "Refunds" },
          { id: "disputes", label: "Disputes" },
        ]}
        value={tab}
        onChange={setTab}
        className="mt-[14px]"
      />

      {tab === "analytics" ? (
        <div className="max-w-[560px]">
          <dl className="grid grid-cols-2 gap-x-[30px] gap-y-[22px] border-b border-dash-line py-[26px]">
            {(
              [
                [a.account.label, a.account.value],
                ["Authorization", a.authorization],
                ["Bank and Country", a.bank],
                ["IP Address", a.ip],
              ] as const
            ).map(([k, v]) => (
              <div key={k}>
                <dt className="text-[15px] font-medium text-dash-text">{k}</dt>
                <dd className="mt-[6px] text-[16px] text-dash-text">{v}</dd>
              </div>
            ))}
          </dl>

          <div className="grid grid-cols-2 items-center gap-[20px] border-b border-dash-line py-[26px]">
            <p className="text-center text-dash-text">
              <span className="numeric block text-[34px] leading-none">{a.seconds}</span>
              <span className="mt-[4px] block text-[18px]">seconds</span>
            </p>
            <ul className="space-y-[16px]">
              {(
                [
                  [a.device === "Mobile" ? Smartphone : Monitor, "Device type", a.device, false],
                  [History, "Attempts", `${a.attempts} attempt${a.attempts > 1 ? "s" : ""}`, false],
                  [Info, "Errors", `${a.errors} error${a.errors === 1 ? "" : "s"}`, true],
                ] as const
              ).map(([Icon, k, v, danger]) => (
                <li key={k} className="flex items-center gap-[14px]">
                  <Icon size={22} strokeWidth={1.4} className="shrink-0 text-dash-text" />
                  <span>
                    <span
                      className={cn(
                        "block text-[12px] font-medium uppercase tracking-[0.08em]",
                        danger ? "text-dash-red" : "text-dash-blue",
                      )}
                    >
                      {k}
                    </span>
                    <span className="block text-[15px] text-dash-text">{v}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <ol className="py-[20px]">
            {a.events.map(([t, e], i) => (
              <li key={`${t}-${i}`} className="relative flex gap-[18px] py-[8px]">
                <span className="numeric w-[44px] shrink-0 text-right text-[14px] text-dash-text">
                  {t}
                </span>
                <span className="relative w-[10px] shrink-0">
                  <span className="absolute inset-y-[-8px] left-1/2 w-px -translate-x-1/2 bg-dash-line" />
                  <span
                    className={cn(
                      "absolute left-1/2 top-[6px] size-[7px] -translate-x-1/2 rounded-full",
                      e.startsWith("Error") ? "bg-dash-red" : "bg-dash-blue",
                    )}
                  />
                </span>
                <span
                  className={cn(
                    "text-[15px]",
                    e.startsWith("Error") ? "text-dash-red" : "text-dash-text",
                  )}
                >
                  {e}
                </span>
              </li>
            ))}
          </ol>
        </div>
      ) : tab === "refunds" ? (
        <Card padded={false} className="mt-[24px] max-w-[560px]">
          {refunds.length === 0 ? (
            <div className="flex items-center justify-between gap-4 px-[24px] py-[26px]">
              <span className="text-[15px] text-dash-muted">No refund attempts</span>
              {refundable ? (
                <button
                  onClick={() => setRefundOpen(true)}
                  className="text-[15px] font-medium text-dash-blue hover:underline"
                >
                  New Refund
                </button>
              ) : null}
            </div>
          ) : (
            refunds.map((r, i) => (
              <div
                key={i}
                className="flex items-center justify-between gap-4 border-b border-dash-row px-[24px] py-[20px] last:border-0"
              >
                <span>
                  <span className="numeric block text-[15px] font-medium text-dash-text">
                    {formatMoney(r.amount)}
                  </span>
                  <span className="block text-[13px] text-dash-muted">{r.reason}</span>
                </span>
                <span className="text-[14px] text-dash-amber">Pending</span>
              </div>
            ))
          )}
        </Card>
      ) : (
        <Card padded={false} className="mt-[24px] max-w-[560px]">
          <p className="px-[24px] py-[26px] text-[15px] text-dash-muted">
            No disputes on this transaction
          </p>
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
              {formatMoney(p.amount)}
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
          <DetailRow label="Fees" value={formatMoney(p.fee_amount)} />
          <DetailRow label="Net Amount" value={formatMoney(p.net_amount)} />
          <DetailRow
            label={p.status === "SUCCESS" || status === "REVERSED" ? "Paid At" : "Created At"}
            value={dateTime(p.created_at)}
          />
          <DetailRow label="Message" value={message(p)} />
        </div>

        <Card padded={false} className="mt-[30px]">
          <div className="flex items-center gap-[16px] px-[24px] py-[20px]">
            <Avatar name={name} size={48} />
            <div className="min-w-0">
              <p className="truncate text-[16px] font-medium text-dash-text">{name}</p>
              <p className="truncate text-[15px] text-dash-text">{p.customer}</p>
            </div>
          </div>
          <div className="flex justify-end border-t border-dash-line px-[24px] py-[16px]">
            <button
              onClick={() =>
                toast.success(`${name} is blacklisted — future payments will be blocked`)
              }
              className="text-[15px] text-dash-muted transition-colors hover:text-dash-red"
            >
              Blacklist customer
            </button>
          </div>
        </Card>
      </div>

      <NewItemDialog
        open={refundOpen}
        onOpenChange={setRefundOpen}
        title="New Refund"
        description={`Refund ${name} for ${p.reference}. M-Pesa and Airtel Money refunds arrive in minutes; card refunds take 5–10 business days.`}
        initialValues={{ amount: (p.amount / 100).toFixed(2), reason: "" }}
        fields={[
          {
            id: "amount",
            label: "Refund amount (KES)",
            type: "number",
            hint: `Up to ${formatMoney(p.amount)}`,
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
          if (!(minor > 0 && minor <= p.amount)) {
            toast.error(`Enter an amount up to ${formatMoney(p.amount)}`);
            return false;
          }
          setRefunds([{ amount: minor, reason: v["reason"] || "No reason given" }]);
          toast.success(`Refund of ${formatMoney(minor)} queued for ${p.reference}`);
          return true;
        }}
      />
    </Page>
  );
}
