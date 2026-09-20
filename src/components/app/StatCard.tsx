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
        "rounded-md border border-gray-200 bg-white p-4",
        emphasis && "border-gray-200",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-semibold text-gray-500">{label}</p>
        {Icon ? (
          <span className="grid size-7 place-items-center rounded-md bg-gray-50 text-gray-400">
            <Icon className="size-3.5" strokeWidth={1.8} aria-hidden />
          </span>
        ) : null}
      </div>
      <p className="numeric mt-1.5 text-2xl font-semibold tracking-tight text-gray-900">{value}</p>
      <div className="mt-1.5 flex items-center gap-2 text-sm">
        {delta !== undefined ? (
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2 py-px font-medium",
              positive ? "bg-gray-50 text-gray-600" : "bg-gray-50 text-gray-600",
            )}
          >
            {positive ? (
              <ArrowUpRight className="size-3" />
            ) : (
              <ArrowDownRight className="size-3" />
            )}
            {Math.abs(delta)}%
          </span>
        ) : null}
        {hint ? <span className="text-gray-500">{hint}</span> : null}
      </div>
    </div>
  );
}
