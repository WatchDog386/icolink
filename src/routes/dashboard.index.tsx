import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  CircleDollarSign,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { DataTable, type Column } from "@/components/app/DataTable";
import { PageHeader, SectionCard } from "@/components/app/PageHeader";
import { PaymentDrawer } from "@/components/app/PaymentDrawer";
import { CurrencyBadge, FxWidget } from "@/components/app/FxWidget";
import { StatusPill } from "@/components/app/StatusPill";
import {
  activityFeed,
  balances,
  formatMoney,
  onboardingSteps,
  payments,
  volumeSeries,
  type Payment,
} from "@/lib/mock";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dashboard/")({
  head: () => ({
    meta: [
      { title: "Merchant Overview — PesaFlow Payment Gateway" },
      {
        name: "description",
        content:
          "Balances, payment volume and provider health for Kenyan merchants accepting M-Pesa, Airtel Money and card payments.",
      },
      { property: "og:title", content: "Merchant Overview — PesaFlow Payment Gateway" },
      {
        property: "og:description",
        content: "Unified dashboard for M-Pesa, Airtel Money and card payments in Kenya.",
      },
    ],
  }),
  component: Overview,
});

const KIND_DOT: Record<string, string> = {
  payment: "bg-[#00b87a]",
  payout: "bg-[#0a9cc6]",
  webhook: "bg-[#6d28d9]",
  kyc: "bg-[#f0a22e]",
  refund: "bg-[#0a7ea4]",
  fx: "bg-[#011b33]",
};

function Onboarding() {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;
  const done = onboardingSteps.filter((s) => s.done).length;
  return (
    <div className="relative overflow-hidden rounded-xl border border-[#bfe9d4] bg-gradient-to-r from-[#e9fdf3] via-white to-white p-5">
      <button
        onClick={() => setDismissed(true)}
        className="absolute right-3 top-3 grid size-7 place-items-center rounded-md text-[#8a9bb0] hover:bg-white hover:text-[#011b33]"
        aria-label="Dismiss onboarding"
      >
        <X className="size-4" />
      </button>
      <div className="flex flex-wrap items-center gap-3">
        <span className="grid size-10 place-items-center rounded-xl bg-[#011b33] text-white">
          <Sparkles className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[14.5px] font-extrabold text-[#011b33]">
            You&apos;re {done} of {onboardingSteps.length} steps to full launch
          </p>
          <div className="mt-2 h-1.5 w-full max-w-md overflow-hidden rounded-full bg-[#d7f0e3]">
            <div
              className="h-full rounded-full bg-[#00b87a] transition-all"
              style={{ width: `${(done / onboardingSteps.length) * 100}%` }}
            />
          </div>
        </div>
      </div>
      <ol className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-5">
        {onboardingSteps.map((s) => (
          <li key={s.id}>
            <Link
              to={s.to}
              className={cn(
                "flex items-center gap-2.5 rounded-lg border px-3 py-2.5 transition-all hover:-translate-y-px hover:shadow-sm",
                s.done
                  ? "border-[#bfe9d4] bg-white"
                  : "border-[#e3e9f1] bg-white hover:border-[#00b87a]",
              )}
            >
              <span
                className={cn(
                  "grid size-5 shrink-0 place-items-center rounded-full",
                  s.done ? "bg-[#00b87a] text-white" : "border-2 border-[#dbe2ec] text-transparent",
                )}
              >
                <Check className="size-3" strokeWidth={4} />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-[12.5px] font-bold text-[#011b33]">
                  {s.label}
                </span>
                <span className="block truncate text-[11px] text-[#8a9bb0]">{s.detail}</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}

const TABS = ["Gross", "Net", "Count"] as const;

function RevenueChart() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Gross");
  const [range, setRange] = useState("7d");
  const key = tab === "Gross" ? "volume" : tab === "Net" ? "net" : "count";
  const data = volumeSeries.map((d) => ({
    ...d,
    net: Math.round(d.volume * 0.982),
  }));
  return (
    <SectionCard
      title="Revenue"
      description="Gross processed · net of fees · successful count"
      actions={
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg bg-[#f1f5f9] p-0.5">
            {TABS.map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={cn(
                  "rounded-md px-3 py-1.5 text-xs font-bold transition-all",
                  tab === t ? "bg-white text-[#011b33] shadow-sm" : "text-[#8a9bb0]",
                )}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="hidden rounded-lg border border-[#e3e9f1] sm:flex">
            {["24h", "7d", "30d"].map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={cn(
                  "px-2.5 py-1.5 text-xs font-bold",
                  range === r ? "text-[#00a36d]" : "text-[#8a9bb0]",
                )}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      }
    >
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ left: -14, right: 6, top: 6 }}>
            <defs>
              <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#00b87a" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#00b87a" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#eef2f7" vertical={false} />
            <XAxis dataKey="day" tickLine={false} axisLine={false} fontSize={12} />
            <YAxis tickLine={false} axisLine={false} fontSize={12} width={56} />
            <Tooltip
              contentStyle={{
                background: "#fff",
                border: "1px solid #e3e9f1",
                borderRadius: 12,
                fontSize: 12,
              }}
            />
            <Area
              type="monotone"
              dataKey={key}
              stroke="#00b87a"
              strokeWidth={2.5}
              fill="url(#rev)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </SectionCard>
  );
}

function SuccessDonut() {
  const data = [
    { name: "Succeeded", value: 97.2 },
    { name: "Failed", value: 2.8 },
  ];
  return (
    <SectionCard
      title="Success rate"
      description="All rails · last 7 days"
      actions={
        <Link
          to="/dashboard/reports"
          className="inline-flex items-center gap-0.5 text-xs font-bold text-[#00a36d]"
        >
          Optimize <ChevronRight className="size-3.5" />
        </Link>
      }
    >
      <div className="relative mx-auto h-44 w-44">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              innerRadius={62}
              outerRadius={80}
              startAngle={90}
              endAngle={-270}
              strokeWidth={0}
            >
              <Cell fill="#00b87a" />
              <Cell fill="#eef2f7" />
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 grid place-items-center text-center">
          <div>
            <p className="numeric text-[26px] font-extrabold text-[#011b33]">97.2%</p>
            <p className="text-[11px] font-semibold text-[#8a9bb0]">+1.4pts WoW</p>
          </div>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
        {[
          ["M-Pesa", "98.1%"],
          ["Airtel", "95.4%"],
          ["Cards", "93.8%"],
        ].map(([m, v]) => (
          <div key={m} className="rounded-lg bg-[#f8fafc] py-2">
            <p className="numeric text-[13px] font-extrabold text-[#011b33]">{v}</p>
            <p className="text-[11px] text-[#8a9bb0]">{m}</p>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}

const columns: Column<Payment>[] = [
  {
    key: "ref",
    header: "Reference",
    cell: (r) => <span className="numeric text-xs font-bold">{r.reference}</span>,
  },
  {
    key: "customer",
    header: "Customer",
    cell: (r) => <span className="text-[13px]">{r.customer}</span>,
  },
  {
    key: "provider",
    header: "Method",
    cell: (r) => (
      <span className="inline-flex items-center gap-1.5 text-[13px] capitalize">
        <CircleDollarSign className="size-3.5 text-[#8a9bb0]" /> {r.provider}
      </span>
    ),
  },
  { key: "status", header: "Status", cell: (r) => <StatusPill status={r.status} /> },
  {
    key: "amount",
    header: "Amount",
    align: "right",
    cell: (r) => <span className="numeric text-[13px] font-bold">{formatMoney(r.amount)}</span>,
  },
];

function Overview() {
  const [selected, setSelected] = useState<Payment | null>(null);
  const totalKes = balances.reduce((s, b) => s + b.available + b.pending, 0);

  return (
    <>
      <PageHeader
        title="Good afternoon, Duka Fresh"
        description="Here is the live position across every rail and currency. All figures settle through the double-entry ledger."
        actions={
          <>
            <Link
              to="/dashboard/payment-links"
              className="h-10 rounded-lg border border-[#e3e9f1] bg-white px-4 text-sm font-bold text-[#011b33] shadow-sm transition-colors hover:border-[#00b87a]"
            >
              <span className="leading-10">Create link</span>
            </Link>
            <Link
              to="/dashboard/payouts"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#00b87a] px-4 text-sm font-bold text-white shadow-[0_2px_10px_rgb(0_184_122/0.4)] transition-colors hover:bg-[#00a36d]"
            >
              Request payout <ArrowUpRight className="size-4" />
            </Link>
          </>
        }
      />

      <Onboarding />

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-[14px] font-extrabold text-[#011b33]">
            Balances{" "}
            <span className="numeric ml-1 font-semibold text-[#8a9bb0]">
              ≈ {formatMoney(totalKes)} total
            </span>
          </h2>
          <Link
            to="/dashboard/payouts"
            className="inline-flex items-center gap-0.5 text-xs font-bold text-[#00a36d]"
          >
            Manage <ArrowRight className="size-3.5" />
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {balances.map((b, i) => (
            <div
              key={b.currency}
              className={cn(
                "rounded-xl border p-5 shadow-[0_1px_2px_rgb(1_27_51/0.05)]",
                i === 0 ? "border-[#011b33] bg-[#011b33] text-white" : "border-[#e3e9f1] bg-white",
              )}
            >
              <div className="flex items-center gap-2.5">
                <CurrencyBadge code={b.currency} />
                <div>
                  <p
                    className={cn(
                      "text-[13px] font-extrabold",
                      i === 0 ? "text-white" : "text-[#011b33]",
                    )}
                  >
                    {b.currency} account
                  </p>
                  <p
                    className={cn(
                      "numeric text-[11px]",
                      i === 0 ? "text-white/60" : "text-[#8a9bb0]",
                    )}
                  >
                    {b.account}
                  </p>
                </div>
                <ShieldCheck
                  className={cn("ml-auto size-4", i === 0 ? "text-emerald-300" : "text-[#bfe9d4]")}
                />
              </div>
              <p
                className={cn(
                  "numeric mt-4 text-[24px] font-extrabold tracking-tight",
                  i === 0 ? "text-white" : "text-[#011b33]",
                )}
              >
                {formatMoney(b.available, b.currency)}
              </p>
              <p
                className={cn(
                  "numeric mt-1 text-[12px]",
                  i === 0 ? "text-white/60" : "text-[#8a9bb0]",
                )}
              >
                +{formatMoney(b.pending, b.currency)} pending · clears T+1
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RevenueChart />
        </div>
        <SuccessDonut />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <FxWidget />
        </div>
        <SectionCard
          title="Live activity"
          description="Streaming from your workspace"
          actions={
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#0a7a55]">
              <span className="size-1.5 animate-pulse rounded-full bg-[#00b87a]" /> Live
            </span>
          }
        >
          <ol className="max-h-[380px] space-y-4 overflow-y-auto pr-1">
            {activityFeed.map((a) => (
              <li key={a.id} className="flex gap-3">
                <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", KIND_DOT[a.kind])} />
                <div className="min-w-0">
                  <p className="text-[13px] font-bold text-[#011b33]">{a.title}</p>
                  <p className="numeric truncate text-xs text-[#8a9bb0]">{a.detail}</p>
                  <p className="mt-0.5 text-[11px] text-[#8a9bb0]/70">{a.at}</p>
                </div>
              </li>
            ))}
          </ol>
        </SectionCard>
      </div>

      <SectionCard
        padded={false}
        title="Recent payments"
        description="Select any row for the full timeline"
        actions={
          <Link
            to="/dashboard/transactions"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#00a36d]"
          >
            View all <ArrowRight className="size-3.5" />
          </Link>
        }
      >
        <div
          onClick={(e) => {
            const tr = (e.target as HTMLElement).closest("tr[data-pay]");
            if (tr) {
              const p = payments.find((x) => x.id === tr.getAttribute("data-pay"));
              if (p) setSelected(p);
            }
          }}
        >
          <DataTable
            columns={columns}
            rows={payments.slice(0, 8)}
            caption="Recent payments"
            rowAttrs={(r) => ({ "data-pay": r.id })}
          />
        </div>
      </SectionCard>
      <PaymentDrawer payment={selected} onClose={() => setSelected(null)} />
    </>
  );
}
