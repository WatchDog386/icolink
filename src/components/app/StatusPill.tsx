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
  success: "border-[#bfe9d4] bg-[#e6f9f0] text-[#0a7a55]",
  warning: "border-[#f5dfa8] bg-[#fef6e0] text-[#8a6100]",
  danger: "border-[#f5c6c6] bg-[#fdecec] text-[#b42318]",
  info: "border-[#bfe6f2] bg-[#e6f6fb] text-[#0a7ea4]",
  neutral: "border-[#dbe2ec] bg-[#eef2f7] text-[#5b6b82]",
};

export function StatusPill({ status, className }: { status: string; className?: string }) {
  const tone = TONE_BY_STATUS[status] ?? "neutral";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-bold capitalize leading-none",
        toneClass[tone],
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {status.replaceAll("_", " ").toLowerCase()}
    </span>
  );
}
