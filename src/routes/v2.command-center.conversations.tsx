import { createFileRoute } from "@tanstack/react-router";
import { BarChart3 } from "lucide-react";
import { useState } from "react";
import { LogoMark } from "@/components/app/Logo";
import { ChatPanel } from "@/components/app/live/Chat";
import { INSIGHT_PERIODS, InsightsPanel } from "@/components/app/live/InsightsPanel";
import { usePreferences } from "@/components/app/live/preferences";
import { periodOf, useLiveQuery } from "@/components/app/live/ui";
import { liveApi } from "@/lib/live-api";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/v2/command-center/conversations")({
  validateSearch: (search: Record<string, unknown>): { period?: string; currency?: string } => ({
    ...(INSIGHT_PERIODS.some((p) => p.value === search["period"])
      ? { period: search["period"] as string }
      : {}),
    ...(typeof search["currency"] === "string" && /^[A-Z]{3}$/.test(search["currency"])
      ? { currency: search["currency"] }
      : {}),
  }),
  head: () => ({ meta: [{ title: "Command Center — ICOLINK" }] }),
  component: CommandCenter,
});

function CommandCenter() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { user } = useAuth();
  const [view, setView] = useState<"insights" | "chat">("insights");

  const period = periodOf(search.period);
  const [system] = usePreferences("system");
  const currency = search.currency ?? system.currency;
  const days = period.days ?? 30;

  const insights = useLiveQuery(["insights", days, currency], () =>
    liveApi.insights({ days, currency }),
  );

  const ctx = {
    business: user?.merchant?.trading_name ?? "your business",
    insights: insights.data,
    period: period.label.toLowerCase().replace(/^last/, "the last"),
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Below xl there is room for one panel at a time. */}
      <div
        role="tablist"
        className="flex shrink-0 gap-[4px] border-b border-lv-line bg-white px-[16px] py-[8px] xl:hidden"
      >
        {(
          [
            ["insights", "Overview", BarChart3],
            ["chat", "Ask Command Center", null],
          ] as const
        ).map(([value, label, Icon]) => (
          <button
            key={value}
            role="tab"
            aria-selected={view === value}
            onClick={() => setView(value)}
            className={cn(
              "flex h-[30px] items-center gap-[6px] rounded-[8px] px-[12px] text-[13px] transition-colors",
              view === value ? "bg-lv-soft font-medium text-lv-text" : "text-lv-muted",
            )}
          >
            {Icon ? <Icon size={14} aria-hidden /> : <LogoMark className="h-[14px] w-auto" />}{" "}
            {label}
          </button>
        ))}
      </div>

      <div className="flex min-h-0 flex-1">
        <InsightsPanel
          title="Command Center"
          links={{
            revenue: { to: "/v2/transactions", search: { period: period.value } },
            plans: { to: "/v2/plans" },
            subscribers: { to: "/v2/subscribers" },
            average: { to: "/v2/transactions", search: { period: period.value } },
          }}
          className={cn(view === "chat" && "hidden xl:flex")}
          insights={insights.data}
          loading={insights.isLoading}
          error={insights.error}
          onRetry={() => void insights.refetch()}
          periodValue={period.value}
          onPeriod={(value) =>
            void navigate({ search: (prev) => ({ ...prev, period: value }), replace: true })
          }
          currency={currency}
          onCurrency={(value) =>
            void navigate({ search: (prev) => ({ ...prev, currency: value }), replace: true })
          }
          days={days}
        />
        <ChatPanel
          ctx={ctx}
          className={cn(
            "flex-1 xl:w-[440px] xl:flex-none 2xl:w-[500px]",
            view === "insights" && "hidden xl:flex",
          )}
        />
      </div>
    </div>
  );
}
