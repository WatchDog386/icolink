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
        "surface p-5",
        emphasis && "ink-panel border-sidebar-border shadow-pop",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p
          className={cn(
            "text-xs font-semibold uppercase tracking-[0.14em]",
            emphasis ? "text-sidebar-foreground/70" : "text-muted-foreground",
          )}
        >
          {label}
        </p>
        {Icon ? (
          <Icon
            className={cn("size-4", emphasis ? "text-sidebar-primary" : "text-muted-foreground")}
            aria-hidden
          />
        ) : null}
      </div>
      <p className={cn("numeric mt-3 text-2xl font-semibold", emphasis && "text-sidebar-accent-foreground")}>
        {value}
      </p>
      <div className="mt-2 flex items-center gap-2 text-xs">
        {delta !== undefined ? (
          <span
            className={cn(
              "inline-flex items-center gap-1 font-semibold",
              positive ? "text-success" : "text-destructive",
            )}
          >
            {positive ? <ArrowUpRight className="size-3.5" /> : <ArrowDownRight className="size-3.5" />}
            {Math.abs(delta)}%
          </span>
        ) : null}
        {hint ? (
          <span className={emphasis ? "text-sidebar-foreground/60" : "text-muted-foreground"}>{hint}</span>
        ) : null}
      </div>
    </div>
  );
}
