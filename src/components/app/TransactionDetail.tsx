import { Avatar, Card, DetailRow, Page } from "@/components/app/PageHeader";
import { StatusPill, statusLabel } from "@/components/app/StatusPill";
import { channelLabel, customerName, formatMoney, type Payment } from "@/lib/mock";
import { dateTime } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Human outcome, as in Paystack's "Message" row. */
function message(p: Payment) {
  switch (p.status) {
    case "SUCCESS":
      return "Approved";
    case "REFUNDED":
    case "PARTIALLY_REFUNDED":
      return "Approved · Reversed";
    case "FAILED":
      return "Failed";
    case "PENDING":
    case "PROCESSING":
      return "Waiting for the customer";
    default:
      return "Abandoned";
  }
}

/** The status shown for anything that never completed. */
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
    if (status === "REVERSED") events.push({ at: null, text: "Payment was reversed" });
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
 * Bill payment detail: amount and status on top, label/value rows and the
 * customer card; a grey panel with the checkout timeline on the right.
 * Opens in place of the list.
 */
export function TransactionDetail({
  payment: p,
  onBack,
}: {
  payment: Payment;
  onBack: () => void;
}) {
  const status = displayStatus(p);
  const name = customerName(p.customer);

  const rail = (
    <div className="px-[16px] pb-[40px] sm:px-[30px]">
      <h2 className="mt-[20px] text-[15px] font-medium text-dash-text">Timeline</h2>
      <ol className="max-w-[560px] py-[14px]">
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
    </div>
  );

  return (
    <Page
      title="Bill payments"
      crumbs={[{ label: "Bill payments", onClick: onBack }, { label: p.reference }]}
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
    </Page>
  );
}