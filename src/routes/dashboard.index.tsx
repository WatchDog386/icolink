import { createFileRoute, Link } from "@tanstack/react-router";
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  Banknote,
  Check,
  CheckCheck,
  ChevronDown,
  ChevronRight,
  CircleDollarSign,
  Gauge,
  PiggyBank,
  ShieldCheck,
  Wallet,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useState } from "react";
import { DataTable, type Column } from "@/components/app/DataTable";
import { PageHeader, SectionCard } from "@/components/app/PageHeader";
import { PaymentDrawer } from "@/components/app/PaymentDrawer";
import { CurrencyBadge, FxWidget } from "@/components/app/FxWidget";
import { StatusPill } from "@/components/app/StatusPill";
import {
  activityFeed,
  balances,
  formatMoney,
  methodSplit,
  onboardingSteps,
  payments,
  payouts,
  volumeSeries,
  type Payment,
} from "@/lib/mock";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dashboard/")({
  head: () => ({
    meta: [
      { title: "Home — PesaFlow Dashboard" },
      {
        name: "description",
        content:
          "Balances, payment volume and provider health for Kenyan merchants accepting M-Pesa, Airtel Money and card payments.",
      },
      { property: "og:title", content: "Home — PesaFlow Dashboard" },
      {
        property: "og:description",
        content: "Unified dashboard for M-Pesa, Airtel Money and card payments in Kenya.",
      },
    ],
  }),
  component: Overview,
});

const RANGES = ["24h", "7d", "30d"] as const;
type Range = (typeof RANGES)[number];

const gross = volumeSeries.reduce((s, d) => s + d.volume, 0);
const net = Math.round(gross * 0.982);
const totalCount = volumeSeries.reduce((s, d) => s + d.count, 0);
const failedCount = payments.filter((p) => p.status === "FAILED").length;

const KIND_DOT: Record<string, string> = {
  payment: "bg-gray-300",
  payout: "bg-gray-400",
  webhook: "bg-gray-300",
  kyc: "bg-amber-300",
  refund: "bg-gray-400",
  fx: "bg-gray-500",
};

const PROVIDER_TINT: Record<string, string> = {
  mpesa: "text-gray-400",
  airtel: "text-gray-400",
  card: "text-gray-400",
};

function Spark({ data }: { data: number[] }) {
  const rows = data.map((v, i) => ({ i, v }));
  return (
    <svg viewBox="0 0 96 36" className="w-24 h-9" aria-hidden>
      <path
        d={rows
          .map((p, i) => `${i === 0 ? "M" : "L"}${p.i * (96 / (rows.length - 1))} ${36 - (p.v / Math.max(...rows.map(r => r.v))) * 30}`)
          .join(" ")}
        stroke="#9ca3af"
        strokeWidth="1.5"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Kpi({
  label,
  value,
  delta,
  good,
  suffix,
  spark,
  icon: Icon,
  chip,
}: {
  label: string;
  value: string;
  delta: string;
  good: boolean;
  suffix: string;
  spark: number[];
  icon: LucideIcon;
  chip: string;
}) {
  return (
    <div className="rounded-md border border-gray-200 bg-white p-4">
      <div className="flex items-center gap-2">
        <span className={cn("grid size-7 shrink-0 place-items-center rounded-lg", chip)}>
          <Icon className="size-3.5" strokeWidth={1.8} />
        </span>
        <p className="truncate text-xs font-medium text-gray-500">{label}</p>
      </div>
      <p className="mt-2 text-xl font-medium tabular-nums tracking-tight text-gray-900">
        {value}
      </p>
      <div className="mt-1 flex items-end justify-between gap-2">
        <p className="pb-1 text-xs leading-4">
          <span className="font-medium text-gray-600">
            {delta}
          </span>{" "}
          <span className="text-gray-500">{suffix}</span>
        </p>
        <Spark data={spark} />
      </div>
    </div>
  );
}

function Onboarding() {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;
  const done = onboardingSteps.filter((s) => s.done).length;
  return (
    <div className="relative rounded-md border border-gray-200 bg-[#fafafa] p-4 sm:p-5">
      <button
        onClick={() => setDismissed(true)}
        className="absolute right-2.5 top-2.5 grid size-7 place-items-center rounded-md text-gray-400 hover:bg-white hover:text-gray-600"
        aria-label="Dismiss onboarding"
      >
        <X className="size-4" />
      </button>
      <div className="relative flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1 pr-8">
          <p className="text-sm font-medium text-gray-800">
            Complete your setup — {done} of {onboardingSteps.length} done
          </p>
          <div className="mt-2 h-1.5 w-full max-w-md overflow-hidden rounded-full bg-gray-200">
            <div
              className="h-full rounded-full bg-gray-500 transition-all"
              style={{ width: `${(done / onboardingSteps.length) * 100}%` }}
            />
          </div>
        </div>
      </div>
      <ol className="relative mt-3 grid gap-1.5 sm:grid-cols-2 xl:grid-cols-5">
        {onboardingSteps.map((s) => (
          <li key={s.id}>
            <Link
              to={s.to}
              className="flex items-center gap-2 rounded-md border border-gray-200 bg-white px-2.5 py-2 transition-colors hover:border-gray-300"
            >
              <span
                className={cn(
                  "grid size-[18px] shrink-0 place-items-center rounded-full",
                  s.done ? "bg-gray-800 text-white" : "border-[1.5px] border-gray-300 text-transparent",
                )}
              >
                <Check className="size-2.5" strokeWidth={3.5} />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-xs font-medium text-gray-800">
                  {s.label}
                </span>
                <span className="block truncate text-[11.5px] text-gray-500">{s.detail}</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* Quiet payout panel — light like the reference right rail, not a dark card. */
function NextPayout() {
  const pending = payouts.find((p) => p.status !== "SUCCESS" && p.status !== "FAILED");
  return (
    <div className="rounded-md border border-gray-200 bg-[#fafafa] p-4">
      <div className="flex items-center gap-2">
        <span className="grid size-7 place-items-center rounded-lg border border-gray-200 bg-white">
          <Wallet className="size-3.5 text-gray-500" strokeWidth={1.8} />
        </span>
        <p className="text-xs font-medium text-gray-500">Next payout · Tue, Sep 16</p>
      </div>
      <p className="mt-2.5 text-xl font-medium tabular-nums tracking-tight text-gray-900">
        {pending ? formatMoney(pending.amount) : formatMoney(0)}
      </p>
      <p className="numeric mt-0.5 text-xs text-gray-500">
        {pending ? `${pending.channel} · settles T+1` : "Nothing scheduled"}
      </p>
      <Link
        to="/dashboard/payouts"
        className="mt-3 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-md bg-[#00b87a] text-[13px] font-medium text-white transition-colors hover:bg-[#00a36d]"
      >
        View payout schedule <ArrowRight className="size-3.5" />
      </Link>
    </div>
  );
}

const attention: { dot: string; title: string; detail: string; to: string }[] = [
  {
    dot: "bg-red-300",
    title: `${failedCount} failed payments need review`,
    detail: "Card · declined_insufficient_funds · last hour",
    to: "/dashboard/transactions",
  },
  {
    dot: "bg-red-300",
    title: "Payout po_01J9TT failed",
    detail: "KES 21,000.00 · M-Pesa B2C · retry available",
    to: "/dashboard/payouts",
  },
  {
    dot: "bg-amber-300",
    title: "KYC review: Mkulima Agro",
    detail: "3 of 4 documents · submitted Sep 8",
    to: "/dashboard/settings",
  },
  {
    dot: "bg-gray-300",
    title: "Webhook retrying: payment.failed",
    detail: "4 attempts · last response 500",
    to: "/dashboard/webhooks",
  },
];

function NeedsAttention() {
  return (
    <div className="rounded-md border border-gray-200 bg-white p-4">
      <div className="flex items-center justify-between">
        <p className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-700">
          <AlertCircle className="size-4 text-gray-400" />
          Needs attention
        </p>
        <span className="numeric rounded-full bg-gray-100 px-2 py-0.5 text-[11.5px] font-medium text-gray-600">
          {attention.length}
        </span>
      </div>
      <ul className="mt-2 divide-y divide-gray-100">
        {attention.map((a) => (
          <li key={a.title}>
            <Link to={a.to} className="group flex items-center gap-2.5 py-2.5">
              <span className={cn("size-1.5 shrink-0 rounded-full", a.dot)} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-medium text-gray-800">
                  {a.title}
                </span>
                <span className="block truncate font-mono text-[11px] text-gray-500">
                  {a.detail}
                </span>
              </span>
              <ChevronRight className="size-3.5 shrink-0 text-gray-300 transition-transform group-hover:translate-x-px group-hover:text-gray-500" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

const columns: Column<Payment>[] = [
  {
    key: "ref",
    header: "Reference",
    cell: (r) => <span className="font-mono text-[12px] font-medium">{r.reference}</span>,
  },
  {
    key: "customer",
    header: "Customer",
    cell: (r) => <span className="text-[13px] text-gray-600">{r.customer}</span>,
  },
  {
    key: "provider",
    header: "Channel",
    cell: (r) => (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium capitalize text-gray-600">
        <CircleDollarSign className={cn("size-3.5", PROVIDER_TINT[r.provider])} /> {r.provider}
      </span>
    ),
  },
  { key: "status", header: "Status", cell: (r) => <StatusPill status={r.status} /> },
  {
    key: "amount",
    header: "Amount",
    align: "right",
    cell: (r) => <span className="numeric text-[13px] font-medium text-gray-900">{formatMoney(r.amount)}</span>,
  },
];

function Overview() {
  const [selected, setSelected] = useState<Payment | null>(null);
  const [range, setRange] = useState<Range>("7d");
  const totalKes = balances.reduce((s, b) => s + b.available + b.pending, 0);

  return (
    <div className="flex flex-col h-full w-full bg-white overflow-hidden">
      {/* Top Filter Area */}
      <div className="p-6 pb-0">
        <div className="flex items-center space-x-1 text-gray-500 cursor-pointer hover:text-gray-700 w-fit">
          <span className="font-medium text-sm">Last 30 days</span>
          <ChevronDown size={14} />
        </div>
      </div>

      {/* Revenue Section */}
      <div className="flex flex-col items-center justify-center py-12 border-b border-gray-100">
        <div className="flex items-center space-x-1 text-gray-500 cursor-pointer hover:text-gray-700 mb-2">
          <span className="text-sm">Revenue KES</span>
          <ChevronDown size={14} />
        </div>
        <div className="text-[40px] font-medium text-gray-800 leading-none mb-4">
          {formatMoney(gross)}
        </div>
        <div className="text-gray-400 text-sm">
          No activity for this period
        </div>
      </div>

      {/* Charts Placeholder Section */}
      <div className="flex flex-1 border-b border-gray-100 min-h-[300px]">
        
        {/* Success Rate */}
        <div className="flex-1 flex flex-col border-r border-gray-100 p-6">
          <div className="flex items-center space-x-1 mb-auto">
            <span className="text-sm font-medium text-gray-500">Success Rate</span>
            <AlertCircle size={14} className="text-gray-400" />
          </div>
          <div className="flex items-center justify-center h-full text-center text-sm text-gray-400 pb-12">
            This chart shows how many attempted transactions become successful
          </div>
        </div>

        {/* Payment Issues */}
        <div className="flex-1 flex flex-col p-6">
          <div className="flex items-center space-x-1 mb-auto">
            <span className="text-sm font-medium text-gray-500">Payment Issues</span>
            <AlertCircle size={14} className="text-gray-400" />
          </div>
          <div className="flex items-center justify-center h-full text-center text-sm text-gray-400 pb-12">
            This chart breaks down the reasons why your transactions fail
          </div>
        </div>

      </div>

      {/* Bottom Summary */}
      <div className="py-6 flex justify-center items-center text-sm text-gray-400 space-x-1">
        <span>{totalCount} transactions · 0 abandoned</span>
        <AlertCircle size={14} className="text-gray-400 cursor-pointer" />
      </div>
    </div>
  );
}