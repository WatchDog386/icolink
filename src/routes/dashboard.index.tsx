import { createFileRoute, Link } from "@tanstack/react-router";
import { Activity, ArrowRight, CreditCard, TriangleAlert, Wallet } from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { DataTable, type Column } from "@/components/app/DataTable";
import { PageHeader, SectionCard } from "@/components/app/PageHeader";
import { StatCard } from "@/components/app/StatCard";
import { StatusPill } from "@/components/app/StatusPill";
import { formatMoney, methodSplit, payments, volumeSeries, type Payment } from "@/lib/mock";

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

const columns: Column<Payment>[] = [
  { key: "ref", header: "Reference", cell: (r) => <span className="numeric text-xs">{r.reference}</span> },
  { key: "customer", header: "Customer", cell: (r) => r.customer },
  { key: "provider", header: "Method", cell: (r) => <span className="capitalize">{r.provider}</span> },
  { key: "status", header: "Status", cell: (r) => <StatusPill status={r.status} /> },
  {
    key: "amount",
    header: "Amount",
    align: "right",
    cell: (r) => <span className="numeric font-medium">{formatMoney(r.amount)}</span>,
  },
];

function Overview() {
  return (
    <>
      <PageHeader
        title="Overview"
        description="Live position across M-Pesa, Airtel Money and card rails. All figures are settled in KES minor units by the Laravel ledger."
        actions={
          <>
            <button className="rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium">
              Last 7 days
            </button>
            <button className="rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground">
              Request payout
            </button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard emphasis label="Available balance" value={formatMoney(18_123_700)} hint="Ready to pay out" icon={Wallet} />
        <StatCard label="Pending balance" value={formatMoney(4_902_400)} hint="Clears in T+1" icon={Activity} />
        <StatCard label="Today's revenue" value={formatMoney(7_204_000)} delta={12.4} icon={CreditCard} />
        <StatCard label="Failure rate" value="2.8%" delta={-0.6} hint="vs last week" icon={TriangleAlert} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <SectionCard title="Transaction volume" description="Gross processed per day (KES)" >
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={volumeSeries} margin={{ left: -18, right: 6, top: 6 }}>
                <defs>
                  <linearGradient id="vol" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-chart-1)" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="var(--color-chart-1)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--color-border)" vertical={false} />
                <XAxis dataKey="day" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis tickLine={false} axisLine={false} fontSize={12} />
                <Tooltip
                  contentStyle={{
                    background: "var(--color-popover)",
                    border: "1px solid var(--color-border)",
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="volume"
                  stroke="var(--color-chart-1)"
                  strokeWidth={2}
                  fill="url(#vol)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <SectionCard title="Payment method mix" description="Share of successful payments">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={methodSplit} layout="vertical" margin={{ left: 24, right: 12 }}>
                <CartesianGrid stroke="var(--color-border)" horizontal={false} />
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="method" tickLine={false} axisLine={false} fontSize={12} width={90} />
                <Tooltip
                  cursor={{ fill: "var(--color-muted)" }}
                  contentStyle={{
                    background: "var(--color-popover)",
                    border: "1px solid var(--color-border)",
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="share" fill="var(--color-chart-2)" radius={[0, 6, 6, 0]} barSize={22} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>
      </div>

      <SectionCard
        padded={false}
        title="Recent payments"
        description="Streamed from GET /api/v1/payments"
        actions={
          <Link
            to="/dashboard/transactions"
            className="inline-flex items-center gap-1 text-xs font-semibold text-accent-foreground"
          >
            View all <ArrowRight className="size-3.5" />
          </Link>
        }
      >
        <DataTable columns={columns} rows={payments.slice(0, 8)} caption="Recent payments" />
      </SectionCard>
    </>
  );
}
