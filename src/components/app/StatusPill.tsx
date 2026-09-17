import { cn } from "@/lib/utils";

type Tone = "success" | "warning" | "danger" | "info" | "neutral";

const TONE_BY_STATUS: Record<string, Tone> = {
  SUCCESS: "success",
  SETTLED: "success",
  DELIVERED: "success",
  APPROVED: "success",
  ACTIVE: "success",
  MATCHED: "success",
  PENDING: "warning",
  PROCESSING: "info",
  REQUESTED: "info",
  RETRYING: "warning",
  REVIEW: "warning",
  PARTIALLY_REFUNDED: "warning",
  REFUNDED: "info",
  CREATED: "neutral",
  EXPIRED: "neutral",
  CANCELLED: "neutral",
  REVOKED: "neutral",
  FAILED: "danger",
  REJECTED: "danger",
  EXHAUSTED: "danger",
  REVERSED: "danger",
  MISSING_PROVIDER: "danger",
  MISSING_INTERNAL: "danger",
  AMOUNT_MISMATCH: "danger",
  STATUS_MISMATCH: "warning",
  DUPLICATE: "warning",
  HIGH: "danger",
  MEDIUM: "warning",
  LOW: "success",
};

const toneClass: Record<Tone, string> = {
  success: "bg-success/12 text-success border-success/25",
  warning: "bg-warning/15 text-warning-foreground border-warning/35",
  danger: "bg-destructive/10 text-destructive border-destructive/25",
  info: "bg-info/12 text-info border-info/25",
  neutral: "bg-muted text-muted-foreground border-border",
};

export function StatusPill({ status, className }: { status: string; className?: string }) {
  const tone = TONE_BY_STATUS[status] ?? "neutral";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide",
        toneClass[tone],
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {status.replaceAll("_", " ").toLowerCase()}
    </span>
  );
}
