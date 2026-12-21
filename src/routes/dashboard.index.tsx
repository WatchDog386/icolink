import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ButtonLink } from "@/components/app/Button";
import { BarChart } from "@/components/app/Charts";
import { InsightsHealth } from "@/components/app/live/InsightsPanel";
import { useLiveQuery } from "@/components/app/live/ui";
import { Page } from "@/components/app/PageHeader";
import { ToolbarSelect } from "@/components/app/Toolbar";
import { useBalance, useSettlements } from "@/lib/classic-data";
import { dayMonth } from "@/lib/format";
import { liveApi } from "@/lib/live-api";
import { formatMoney } from "@/lib/mock";

export const Route = createFileRoute("/dashboard/")({
  head: () => ({
    meta: [
      { title: "ICOLINK Dashboard" },
      {
        name: "description",
        content:
          "Internet bill collections, connection growth, payment issues and your next payout across M-Pesa, Airtel Money and cards.",
      },
      { property: "og:title", content: "ICOLINK Dashboard" },
      {
        property: "og:description",
        content: "Unified dashboard for ICOLINK internet bill payments in Kenya.",
      },
    ],
  }),
  component: Home,
});

const PERIODS = [
  { value: "7", label: "Last 7 Days" },
  { value: "30", label: "Last 30 Days" },
] as const;
type Period = (typeof PERIODS)[number]["value"];

const METRICS = [
  { value: "revenue", label: "KES Bill collections" },
  { value: "count", label: "Successful bill payments" },
] as const;
type Metric = (typeof METRICS)[number]["value"];

/** "2026-09-25" for each of the last `days` days, oldest first. */
function lastDays(days: number) {
  const today = new Date();
  return Array.from({ length: days }, (_, i) => {
    const d = new Date(
      Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - (days - 1 - i)),
    );
    return d.toISOString().slice(0, 10);
  });
}

/**
 * The main dashboard's home: the day-by-day revenue chart in the middle,
 * then success rate, payment issues and abandonment, with the next payout
 * and balance on the right. All of it from the same API as the Command Center.
 */
function Home() {
  const [period, setPeriod] = useState<Period>("30");
  const [metric, setMetric] = useState<Metric>("revenue");
  const days = Number(period);

  const insights = useLiveQuery(["insights", days, "KES"], () =>
    liveApi.insights({ days, currency: "KES" }),
  );
  const { balance, loading: balanceLoading } = useBalance("KES");
  const settlements = useSettlements();
  const pending = settlements.rows.filter(
    (s) => s.currency === "KES" && (s.status === "PENDING" || s.status === "PROCESSING"),
  );
  const nextPayout = pending.reduce((sum, s) => sum + s.amount, 0);

  // Successful payments per day, every channel together.
  const daily = useMemo(() => {
    const totals = new Map<string, { amount: number; count: number }>();
    for (const row of insights.data?.revenue_series ?? []) {
      const t = totals.get(row.day) ?? { amount: 0, count: 0 };
      t.amount += row.amount;
      t.count += row.count;
      totals.set(row.day, t);
    }
    return lastDays(days).map((day) => ({ day, ...(totals.get(day) ?? { amount: 0, count: 0 }) }));
  }, [insights.data, days]);

  const revenue = daily.reduce((sum, d) => sum + d.amount, 0);
  const payments = daily.reduce((sum, d) => sum + d.count, 0);
  const figure = insights.isLoading
    ? "…"
    : metric === "revenue"
      ? (revenue / 100).toLocaleString("en-KE", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })
      : payments.toLocaleString("en-KE");

  return (
    <Page
      title="Overview"
      help="How ICOLINK bill collections have performed over the selected period. Figures are in Kenyan shillings."
      surface="white"
      padded={false}
      filters={
        <div data-merchant-tour="payment-period">
          <ToolbarSelect
            label="Period"
            value={period}
            onChange={setPeriod}
            options={[...PERIODS]}
          />
        </div>
      }
      railTitle="KES"
      rail={
        <div className="flex flex-col">
          <div
            data-merchant-tour="next-payout"
            className="border-b border-dash-line px-[20px] py-[40px] text-center"
          >
            <p className="text-[15px] text-dash-text">Next Payout</p>
            <p className="numeric mt-[14px] text-[20px] font-semibold text-dash-text">
              {settlements.loading ? "…" : formatMoney(nextPayout)}
            </p>
            <p className="mt-[6px] text-[14px] text-dash-muted">
              {settlements.loading
                ? " "
                : pending.length
                  ? "Waiting to settle"
                  : "Nothing scheduled"}
            </p>
            <ButtonLink to="/dashboard/payouts" variant="secondary" className="mt-[22px]">
              View past payouts
            </ButtonLink>
          </div>
          <div data-merchant-tour="available-balance" className="px-[20px] py-[40px] text-center">
            <p className="text-[15px] text-dash-text">Balance</p>
            <p className="numeric mt-[14px] text-[20px] font-semibold text-dash-text">
              {balanceLoading ? "…" : formatMoney(balance)}
            </p>
            <p className="mt-[6px] text-[14px] text-dash-muted">Available</p>
          </div>
        </div>
      }
    >
      <section
        data-merchant-tour="revenue-chart"
        className="border-b border-dash-line px-[16px] pb-[20px] pt-[36px] sm:px-[30px]"
      >
        <div className="text-center">
          <ToolbarSelect
            label="Chart metric"
            value={metric}
            onChange={setMetric}
            options={[...METRICS]}
          />
          <p className="numeric mt-[10px] text-[28px] font-medium text-black">{figure}</p>
        </div>
        <div className="mx-auto mt-[24px] max-w-[900px]">
          <BarChart
            label={`Daily ${metric === "revenue" ? "bill collections" : "successful bill payments"}, ${PERIODS.find((p) => p.value === period)?.label}`}
            data={daily.map((d) => ({
              label: dayMonth(d.day),
              value: metric === "revenue" ? Math.round(d.amount / 100) : d.count,
            }))}
            format={(v) =>
              metric === "revenue" ? `KES ${v.toLocaleString("en-KE")}` : `${v} bill payments`
            }
          />
        </div>
      </section>

      <InsightsHealth insights={insights.data} loading={insights.isLoading} />
    </Page>
  );
}
