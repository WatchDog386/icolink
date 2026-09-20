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

/* Quiet pills — soft gray tints, medium weight, no saturated fills */
const toneClass: Record<Tone, string> = {
  success: "bg-[#f0fdf4] text-[#047857] border border-emerald-100",
  warning: "bg-[#fffbeb] text-[#92400e] border border-amber-100",
  danger: "bg-[#fef2f2] text-[#b91c1c] border border-red-100",
  info: "bg-[#f8fafc] text-[#475569] border border-gray-200",
  neutral: "bg-[#f9fafb] text-[#4b5563] border border-gray-200",
};

export function StatusPill({ status, className }: { status: string; className?: string }) {
  const tone = TONE_BY_STATUS[status] ?? "neutral";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-[3px] text-xs font-medium capitalize leading-4",
        toneClass[tone],
        className,
      )}
    >
      <span className="size-1 rounded-full bg-current" />
      {status.replaceAll("_", " ").toLowerCase()}
    </span>
  );
}
