import { createFileRoute, Link } from "@tanstack/react-router";
import { CircleHelp } from "lucide-react";
import { useMemo, useState } from "react";
import { ButtonLink } from "@/components/app/Button";
import { BarChart, Donut } from "@/components/app/Charts";
import { Page } from "@/components/app/PageHeader";
import { ToolbarSelect } from "@/components/app/Toolbar";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { balances, dailyVolume, formatMoney, paymentIssues, payouts } from "@/lib/mock";
import { dayMonth } from "@/lib/format";

export const Route = createFileRoute("/dashboard/")({
  head: () => ({
    meta: [
      { title: "Home — TrioPay Dashboard" },
      {
        name: "description",
        content:
          "Revenue, success rate, payment issues and your next payout across M-Pesa, Airtel Money and cards.",
      },
      { property: "og:title", content: "Home — TrioPay Dashboard" },
      {
        property: "og:description",
        content: "Unified dashboard for M-Pesa, Airtel Money and card payments in Kenya.",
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
  { value: "revenue", label: "KES Revenue" },
  { value: "count", label: "Transactions" },
] as const;
type Metric = (typeof METRICS)[number]["value"];

/** Share of attempts that end in a successful payment (fixture assumption). */
const SUCCESS_SHARE = 0.86;

function Help({ children }: { children: string }) {
  return (
    <Tooltip>
      <TooltipTrigger
        aria-label="More information"
        className="text-dash-faint hover:text-dash-text"
      >
        <CircleHelp size={15} strokeWidth={1.6} />
      </TooltipTrigger>
      <TooltipContent className="max-w-[260px] bg-dash-nav text-[13px] leading-[18px]">
        {children}
      </TooltipContent>
    </Tooltip>
  );
}

function Home() {
  const [period, setPeriod] = useState<Period>("30");
  const [metric, setMetric] = useState<Metric>("revenue");

  const stats = useMemo(() => {
    const days = dailyVolume.slice(-Number(period));
    const revenue = days.reduce((s, d) => s + d.volume, 0);
    const attempts = days.reduce((s, d) => s + d.count, 0);
    const scale = Number(period) / 30;
    const issues = paymentIssues.map((i) => ({
      ...i,
      count: Math.max(1, Math.round(i.count * scale)),
    }));
    const failed = issues.reduce((s, i) => s + i.count, 0);
    const successful = Math.round(attempts * SUCCESS_SHARE);
    const abandoned = Math.max(0, attempts - successful - failed);
    return { days, revenue, attempts, issues, failed, successful, abandoned };
  }, [period]);

  const next = payouts.find((p) => p.status === "PROCESSING" || p.status === "REQUESTED");
  const kes = balances.find((b) => b.currency === "KES");
  const successRate = Math.round((stats.successful / Math.max(stats.attempts, 1)) * 100);
  const maxIssue = Math.max(...stats.issues.map((i) => i.count), 1);

  const figure =
    metric === "revenue"
      ? (stats.revenue / 100).toLocaleString("en-KE", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })
      : stats.attempts.toLocaleString("en-KE");

  return (
    <Page
      title="Dashboard"
      help="How your business has performed over the selected period. Figures are in Kenyan shillings."
      surface="white"
      padded={false}
      filters={
        <ToolbarSelect label="Period" value={period} onChange={setPeriod} options={[...PERIODS]} />
      }
      railTitle="KES"
      rail={
        <div className="flex flex-col">
          <div className="border-b border-dash-line px-[20px] py-[40px] text-center">
            <p className="text-[15px] text-dash-text">Next Payout</p>
            <p className="numeric mt-[14px] text-[20px] font-semibold text-dash-text">
              {next ? formatMoney(next.amount) : formatMoney(0)}
            </p>
            <p className="mt-[6px] text-[14px] text-dash-muted">
              {next ? "Due Tomorrow, September 18" : "Nothing scheduled"}
            </p>
            <ButtonLink to="/dashboard/payouts" variant="secondary" className="mt-[22px]">
              View past payouts
            </ButtonLink>
          </div>
          <div className="px-[20px] py-[40px] text-center">
            <p className="text-[15px] text-dash-text">Balance</p>
            <p className="numeric mt-[14px] text-[20px] font-semibold text-dash-text">
              {formatMoney(kes?.available ?? 0)}
            </p>
            <p className="mt-[6px] text-[14px] text-dash-muted">Available</p>
            <p className="numeric mt-[14px] text-[14px] text-dash-muted">
              {formatMoney(kes?.pending ?? 0)} pending settlement
            </p>
          </div>
        </div>
      }
    >
      <section className="border-b border-dash-line px-[16px] pb-[20px] pt-[36px] sm:px-[30px]">
        <div className="text-center">
          <ToolbarSelect
            label="Chart metric"
            value={metric}
            onChange={setMetric}
            options={[...METRICS]}
          />
          <p className="numeric mt-[10px] text-[28px] font-medium text-dash-green">{figure}</p>
        </div>
        <div className="mx-auto mt-[24px] max-w-[900px]">
          <BarChart
            label={`Daily ${metric === "revenue" ? "revenue" : "transactions"}, ${PERIODS.find((p) => p.value === period)?.label}`}
            data={stats.days.map((d) => ({
              label: dayMonth(d.date),
              value: metric === "revenue" ? Math.round(d.volume / 100) : d.count,
            }))}
            format={(v) =>
              metric === "revenue" ? `KES ${v.toLocaleString("en-KE")}` : `${v} transactions`
            }
          />
        </div>
      </section>

      <div className="grid md:grid-cols-2">
        <section className="border-b border-dash-line px-[16px] py-[28px] sm:px-[30px] md:border-r">
          <h2 className="flex items-center gap-[8px] text-[15px] text-dash-text">
            Success Rate
            <Help>How many attempted transactions became successful payments.</Help>
          </h2>
          <div className="mt-[24px] flex flex-wrap items-center gap-[30px]">
            <Donut percent={successRate} />
            <ul className="space-y-[10px] text-[14px] text-dash-text">
              <li className="flex items-center gap-[10px]">
                <span className="size-[8px] rounded-full bg-dash-green" />
                Successful: <span className="numeric font-semibold">{stats.successful}</span>
              </li>
              <li className="flex items-center gap-[10px]">
                <span className="size-[8px] rounded-full bg-dash-red" />
                Processing errors: <span className="numeric font-semibold">{stats.failed}</span>
              </li>
              <li className="flex items-center gap-[10px]">
                <span className="size-[8px] rounded-full bg-[#c9c9c4]" />
                Abandoned: <span className="numeric font-semibold">{stats.abandoned}</span>
              </li>
            </ul>
          </div>
        </section>

        <section className="border-b border-dash-line px-[16px] py-[28px] sm:px-[30px]">
          <h2 className="flex items-center gap-[8px] text-[15px] text-dash-text">
            Payment Issues
            <Help>
              Why transactions failed, grouped by the result code M-Pesa, Airtel or the bank
              returned.
            </Help>
          </h2>
          <ul className="mt-[22px] space-y-[14px]">
            {stats.issues.map((i) => (
              <li key={i.code}>
                <div className="flex items-baseline justify-between gap-3 text-[14px] text-dash-text">
                  <span className="min-w-0 truncate">
                    {i.reason}{" "}
                    <span className="numeric text-[12px] text-dash-muted">({i.code})</span>
                  </span>
                  <span className="numeric font-semibold">{i.count}</span>
                </div>
                <div className="mt-[6px] h-[4px] overflow-hidden rounded-full bg-[#f1f1f1]">
                  <div
                    className="h-full rounded-full bg-dash-red/70"
                    style={{ width: `${(i.count / maxIssue) * 100}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <p className="px-[16px] py-[20px] text-center text-[14px] text-dash-muted">
        <Link to="/dashboard/transactions" className="hover:text-dash-blue hover:underline">
          <span className="numeric">{stats.attempts.toLocaleString("en-KE")}</span> transactions
        </Link>{" "}
        •{" "}
        <Link
          to="/dashboard/transactions"
          search={{ status: "abandoned" }}
          className="hover:text-dash-blue hover:underline"
        >
          <span className="numeric">{stats.abandoned}</span> abandoned
        </Link>
      </p>
    </Page>
  );
}
