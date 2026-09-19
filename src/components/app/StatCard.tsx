import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  delta,
  hint,
  icon: Icon,
  emphasis,
}: {
  label: string;
  value: string;
  delta?: number;
  hint?: string;
  icon?: LucideIcon;
  emphasis?: boolean;
}) {
  const positive = (delta ?? 0) >= 0;
  return (
    <div
      className={cn(
        "rounded-xl border p-5 shadow-[0_1px_2px_rgb(1_27_51/0.05)]",
        emphasis ? "border-[#011b33] bg-[#011b33] text-white" : "border-[#e3e9f1] bg-white",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p
          className={cn(
            "text-[11.5px] font-bold uppercase tracking-[0.12em]",
            emphasis ? "text-white/60" : "text-[#8a9bb0]",
          )}
        >
          {label}
        </p>
        {Icon ? (
          <span
            className={cn(
              "grid size-8 place-items-center rounded-lg",
              emphasis ? "bg-white/10 text-emerald-300" : "bg-[#f1f5f9] text-[#5b6b82]",
            )}
          >
            <Icon className="size-4" aria-hidden />
          </span>
        ) : null}
      </div>
      <p
        className={cn(
          "numeric mt-3 text-[26px] font-extrabold tracking-tight",
          emphasis ? "text-white" : "text-[#011b33]",
        )}
      >
        {value}
      </p>
      <div className="mt-2 flex items-center gap-2 text-[12.5px]">
        {delta !== undefined ? (
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-bold",
              positive
                ? emphasis
                  ? "bg-emerald-400/15 text-emerald-300"
                  : "bg-[#e6f9f0] text-[#0a7a55]"
                : "bg-[#fdecec] text-[#b42318]",
            )}
          >
            {positive ? (
              <ArrowUpRight className="size-3.5" />
            ) : (
              <ArrowDownRight className="size-3.5" />
            )}
            {Math.abs(delta)}%
          </span>
        ) : null}
        {hint ? (
          <span className={emphasis ? "text-white/60" : "text-[#8a9bb0]"}>{hint}</span>
        ) : null}
      </div>
    </div>
  );
}
