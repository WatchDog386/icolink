import {
  ChartPie,
  Check,
  ChevronDown,
  CircleAlert,
  Layers,
  RefreshCw,
  Users,
  Wallet,
} from "lucide-react";
import type { ReactNode } from "react";
import { ColorStat, type StatLink } from "@/components/app/ColorStat";
import { RevenueChart } from "@/components/app/live/RevenueChart";
import {
  EmptyNote,
  LiveButton,
  PeriodFilter,
  PERIODS,
  channelName,
  errorText,
  money,
  pageTitleCls,
  sectionTitleCls,
  useLiveQuery,
} from "@/components/app/live/ui";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { liveApi, type Insights } from "@/lib/live-api";
import { cn } from "@/lib/utils";

/*
 * The business at a glance: four coloured stat cards, revenue by channel, and
 * success, failures and abandonment. The Command Center and the main
 * dashboard's home both show this panel, from the same /v1/insights data.
 */

/** Insights go back a year at most; "All time" belongs to the lists. */
export const INSIGHT_PERIODS = PERIODS.filter((p) => p.days !== null);

export type { StatLink };

function Section({
  title,
  children,
  className,
  tourTarget,
}: {
  title: string;
  children: ReactNode;
  className?: string;
  tourTarget?: string;
}) {
  return (
    <section
      {...(tourTarget ? { "data-merchant-tour": tourTarget } : {})}
      className={cn("flex min-w-0 flex-col px-[16px] py-[18px] sm:px-[20px]", className)}
    >
      <h2 className={sectionTitleCls}>{title}</h2>
      {children}
    </section>
  );
}

function BigFigure({ value, caption }: { value: string; caption: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col justify-center py-[18px]">
      <p className="numeric text-[30px] font-semibold leading-none text-lv-text">{value}</p>
      <p className="mt-[8px] text-[13px] leading-[19px] text-lv-muted">{caption}</p>
    </div>
  );
}

const count = (n: number) => n.toLocaleString("en-KE");
const pct = (v: number | null) => (v === null ? "—" : `${v.toLocaleString("en-KE")}%`);

/**
 * Success rate, payment issues and abandonment, side by side. The Command
 * Center shows it under its revenue breakdown; the main dashboard's home
 * under its revenue chart.
 */
export function InsightsHealth({
  insights: i,
  loading,
}: {
  insights: Insights | undefined;
  loading: boolean;
}) {
  const noAttempts = !i || i.transactions === 0;
  const waiting = !i && loading;
  const placeholder = (height: string) => (
    <div aria-hidden className={cn("mt-[16px] animate-pulse rounded-[10px] bg-lv-soft", height)} />
  );

  return (
    <div className="grid md:grid-cols-3">
      <Section
        title="Success rate"
        className="border-lv-line md:border-r"
        tourTarget="success-rate"
      >
        {waiting ? (
          placeholder("h-[120px]")
        ) : noAttempts ? (
          <EmptyNote compact title="No bill payments">
            There are no bill payment attempts in this date range.
          </EmptyNote>
        ) : (
          <>
            <BigFigure
              value={pct(i.success_rate)}
              caption={`${count(i.successful)} of ${count(i.transactions)} attempts were paid.`}
            />
            <ul className="space-y-[6px] text-[13px]">
              {(
                [
                  ["Successful", i.successful, "bg-lv-green"],
                  ["Failed", i.failed, "bg-lv-red"],
                  ["Abandoned", i.abandoned, "bg-lv-faint"],
                ] as const
              ).map(([label, n, dot]) => (
                <li key={label} className="flex items-center justify-between gap-[8px]">
                  <span className="flex items-center gap-[8px] text-lv-muted">
                    <span className={cn("size-[8px] rounded-full", dot)} aria-hidden />
                    {label}
                  </span>
                  <span className="numeric font-medium text-lv-text">{count(n)}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </Section>

      <Section
        title="Bill payment issues"
        className="border-lv-line md:border-r"
        tourTarget="payment-issues"
      >
        {waiting ? (
          placeholder("h-[120px]")
        ) : noAttempts ? (
          <EmptyNote compact title="No bill payments">
            There are no bill payment attempts in this date range.
          </EmptyNote>
        ) : i.payment_issues.length === 0 ? (
          <EmptyNote compact title="No failed bill payments">
            Nothing failed in this date range.
          </EmptyNote>
        ) : (
          <ul className="mt-[16px] space-y-[14px]">
            {i.payment_issues.map((p) => {
              const max = Math.max(...i.payment_issues.map((x) => x.count), 1);
              return (
                <li key={p.provider}>
                  <div className="flex items-baseline justify-between gap-[8px] text-[13px]">
                    <span className="text-lv-body">{channelName(p.provider)}</span>
                    <span className="numeric font-medium text-lv-text">
                      {count(p.count)} failed
                    </span>
                  </div>
                  <div className="mt-[6px] h-[6px] overflow-hidden rounded-full bg-lv-soft">
                    <div
                      className="h-full rounded-full bg-[#9ea3ad]"
                      style={{ width: `${(p.count / max) * 100}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Section>

      <Section title="Abandonment rate" tourTarget="abandonment-rate">
        {waiting ? (
          placeholder("h-[120px]")
        ) : noAttempts ? (
          <EmptyNote compact title="No bill payments">
            There are no bill payment attempts in this date range.
          </EmptyNote>
        ) : (
          <BigFigure
            value={pct(i.abandonment_rate)}
            caption={`${count(i.abandoned)} of ${count(i.transactions)} checkouts were left unpaid for more than 30 minutes.`}
          />
        )}
      </Section>
    </div>
  );
}

export function InsightsPanel({
  title,
  links,
  insights: i,
  loading,
  error,
  onRetry,
  periodValue,
  onPeriod,
  currency,
  onCurrency,
  days,
  className,
}: {
  /** Shown as the panel's heading; left out where the page title is elsewhere. */
  title?: string;
  /** Where each stat card's "More info" goes, in this dashboard. */
  links: { revenue: StatLink; plans: StatLink; subscribers: StatLink; average: StatLink };
  insights: Insights | undefined;
  loading: boolean;
  error: unknown;
  onRetry: () => void;
  periodValue: string;
  onPeriod: (value: string) => void;
  currency: string;
  onCurrency: (value: string) => void;
  days: number;
  className?: string;
}) {
  const plans = useLiveQuery(["plans", "summary"], () => liveApi.plans({ per_page: 1 }));
  const subscribers = useLiveQuery(["subscribers", "summary"], () => liveApi.subscribers({ per_page: 1 }));
  const currencies = i?.currencies.length ? i.currencies : [currency];
  const value = (v: ReactNode) => (loading && !i ? "…" : error && !i ? "—" : v);
  const noAttempts = !i || i.transactions === 0;
  // First load: hold the space rather than claim there is no data.
  const waiting = !i && loading;
  const placeholder = (height: string) => (
    <div aria-hidden className={cn("mt-[16px] animate-pulse rounded-[10px] bg-lv-soft", height)} />
  );

  return (
    <section
      className={cn("flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-white", className)}
    >
      {title ? (
        <header className="flex h-[72px] shrink-0 items-center px-[16px] sm:px-[20px]">
          <h1 className={pageTitleCls}>{title}</h1>
        </header>
      ) : null}

      <div className="custom-scrollbar min-h-0 flex-1 overflow-y-auto">
        <div className="flex flex-wrap items-center gap-[8px] px-[16px] pt-[14px] sm:px-[20px]">
          <PeriodFilter
            value={periodValue}
            onChange={onPeriod}
            periods={INSIGHT_PERIODS}
            fallback="month"
          />
          <span className="flex-1" />
          <DropdownMenu>
            <DropdownMenuTrigger className="flex h-[34px] items-center gap-[8px] rounded-[8px] border border-lv-line px-[12px] text-[14px] font-medium text-lv-text hover:bg-lv-soft">
              {currency}
              <ChevronDown size={15} className="text-lv-muted" aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-[120px]">
              {currencies.map((c) => (
                <DropdownMenuItem
                  key={c}
                  onSelect={() => onCurrency(c)}
                  className="justify-between text-[13px]"
                >
                  {c}
                  {c === currency ? <Check size={14} className="text-lv-blue" /> : null}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {error && !i ? (
          <div className="mx-[16px] mt-[12px] flex flex-wrap items-center gap-[10px] rounded-[10px] bg-lv-red-soft px-[14px] py-[10px] text-[13px] text-lv-red sm:mx-[20px]">
            <CircleAlert size={16} aria-hidden />
            <span className="flex-1">Your figures didn&apos;t load. {errorText(error)}</span>
            <LiveButton size="sm" icon={RefreshCw} onClick={onRetry}>
              Try again
            </LiveButton>
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-[12px] px-[16px] pb-[18px] pt-[14px] min-[480px]:grid-cols-2 sm:px-[20px] 2xl:grid-cols-4">
          <ColorStat
            tone="blue"
            icon={Wallet}
            label="Bill collections"
            value={value(money(i?.revenue, currency))}
            link={links.revenue}
          />
          <ColorStat
            tone="green"
            icon={Layers}
            label="Internet plans"
            value={plans.isLoading ? "…" : count(plans.data?.meta.total ?? 0)}
            link={links.plans}
          />
          <ColorStat
            tone="yellow"
            icon={Users}
            label="Subscribers"
            value={subscribers.isLoading ? "…" : count(subscribers.data?.meta.total ?? 0)}
            link={links.subscribers}
          />
          <ColorStat
            tone="red"
            icon={ChartPie}
            label="Avg. transaction value"
            value={value(money(i?.average_value, currency))}
            link={links.average}
          />
        </div>

        <Section title="Collections breakdown" className="border-b border-lv-line">
          {waiting ? (
            placeholder("h-[220px]")
          ) : i && i.successful > 0 ? (
            <div className="mt-[14px]">
              <RevenueChart series={i.revenue_series} days={days} currency={currency} />
            </div>
          ) : (
            <EmptyNote compact title="No collections" className="min-h-[220px]">
              There are no bill collections for this date range. Try another range.
            </EmptyNote>
          )}
        </Section>

        <InsightsHealth insights={i} loading={loading} />
      </div>
    </section>
  );
}
