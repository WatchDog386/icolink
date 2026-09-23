import { cn } from "@/lib/utils";

export type Tone = "success" | "warning" | "danger" | "info" | "neutral";

const TONE_BY_STATUS: Record<string, Tone> = {
  SUCCESS: "success",
  SETTLED: "success",
  DELIVERED: "success",
  APPROVED: "success",
  ACTIVE: "success",
  MATCHED: "success",
  LIVE: "success",
  ONLINE: "success",
  WON: "success",
  VERIFIED: "success",
  PAID: "success",
  PROCESSED: "success",
  PUBLISHED: "success",
  RESOLVED: "success",
  COMPLETED: "success",
  PENDING: "warning",
  PROCESSING: "info",
  REQUESTED: "info",
  RETRYING: "warning",
  REVIEW: "warning",
  UNDER_REVIEW: "warning",
  NEEDS_RESPONSE: "warning",
  AWAITING_RESPONSE: "warning",
  PAST_DUE: "warning",
  NON_RENEWING: "warning",
  PARTIAL: "warning",
  PARTIALLY_REFUNDED: "warning",
  REFUNDED: "info",
  REVERSED: "info",
  FULL: "info",
  CREATED: "neutral",
  DRAFT: "neutral",
  EXPIRED: "neutral",
  ABANDONED: "neutral",
  CANCELLED: "neutral",
  CANCELED: "neutral",
  REVOKED: "neutral",
  OFFLINE: "neutral",
  INACTIVE: "neutral",
  ARCHIVED: "neutral",
  UNPUBLISHED: "neutral",
  NEEDS_ATTENTION: "neutral",
  FAILED: "danger",
  LOST: "danger",
  REJECTED: "danger",
  EXHAUSTED: "danger",
  ATTENTION: "danger",
  OVERDUE: "danger",
  OUT_OF_STOCK: "danger",
  MISSING_PROVIDER: "danger",
  MISSING_INTERNAL: "danger",
  AMOUNT_MISMATCH: "danger",
  STATUS_MISMATCH: "warning",
  DUPLICATE: "warning",
  HIGH: "danger",
  MEDIUM: "warning",
  LOW: "success",
};

export function toneOf(status: string): Tone {
  return TONE_BY_STATUS[status.toUpperCase()] ?? "neutral";
}

/** "NEEDS_RESPONSE" → "Needs response". */
export function statusLabel(status: string) {
  const s = status.replaceAll("_", " ").toLowerCase();
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const DOT: Record<Tone, string> = {
  success: "bg-dash-green",
  warning: "bg-dash-amber",
  danger: "bg-dash-red",
  info: "bg-dash-blue",
  neutral: "bg-[#c9c9c4]",
};

const TEXT: Record<Tone, string> = {
  success: "text-dash-text",
  warning: "text-dash-amber",
  danger: "text-dash-red",
  info: "text-dash-blue",
  neutral: "text-dash-muted",
};

/* Paystack's detail pills are solid: green "Success", taupe "Needs Attention". */
const SOLID: Record<Tone, string> = {
  success: "bg-dash-green text-white",
  warning: "bg-dash-amber text-white",
  danger: "bg-dash-red text-white",
  info: "bg-dash-blue text-white",
  neutral: "bg-[#b9b1a9] text-white",
};

/** The dot in the first column of every Paystack list. */
export function StatusDot({ status, className }: { status: string; className?: string }) {
  return (
    <span
      role="img"
      aria-label={statusLabel(status)}
      title={statusLabel(status)}
      className={cn(
        "inline-block size-[8px] shrink-0 rounded-full",
        DOT[toneOf(status)],
        className,
      )}
    />
  );
}

/** Plain status text for a list column; only problems get colour. */
export function StatusText({ status, label }: { status: string; label?: string | undefined }) {
  return <span className={TEXT[toneOf(status)]}>{label ?? statusLabel(status)}</span>;
}

/** Solid pill for detail headers ("Success", "Processed"). */
export function StatusPill({
  status,
  label,
  className,
}: {
  status: string;
  label?: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-[26px] shrink-0 items-center rounded-full px-[14px] text-[14px] leading-none",
        SOLID[toneOf(status)],
        className,
      )}
    >
      {label ?? statusLabel(status)}
    </span>
  );
}

/** Outlined type tag: "Payment", "Card", "Mobile Money". */
export function TypePill({ children, className }: { children: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-[24px] items-center whitespace-nowrap rounded-full border border-[#d9d9d5] px-[10px] text-[12px] font-semibold text-dash-text",
        className,
      )}
    >
      {children}
    </span>
  );
}
