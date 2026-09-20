import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Building2, CheckCircle2, Filter, FolderX, Smartphone } from "lucide-react";
import { useState } from "react";
import { DataTable, type Column } from "@/components/app/DataTable";
import { PageHeader, SectionCard } from "@/components/app/PageHeader";
import { StatCard } from "@/components/app/StatCard";
import { StatusPill } from "@/components/app/StatusPill";
import { CurrencyBadge } from "@/components/app/FxWidget";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { balances, formatMoney, payouts } from "@/lib/mock";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dashboard/payouts")({
  head: () => ({
    meta: [
      { title: "Payouts — PesaFlow" },
      {
        name: "description",
        content:
          "Request settlements to M-Pesa B2C or bank, with balance checks, risk rules and payout state tracking.",
      },
      { property: "og:title", content: "Payouts — PesaFlow" },
      {
        property: "og:description",
        content: "Move settled balances to M-Pesa B2C or bank accounts.",
      },
    ],
  }),
  component: Payouts,
});

type Payout = (typeof payouts)[number];

const columns: Column<Payout>[] = [
  {
    key: "id",
    header: "Payout",
    cell: (r) => <span className="numeric text-xs font-medium text-gray-800">{r.id}</span>,
  },
  {
    key: "channel",
    header: "Destination",
    cell: (r) => <span className="text-[13px] text-gray-600">{r.channel}</span>,
  },
  {
    key: "req",
    header: "Requested",
    cell: (r) => <span className="text-[13px] text-gray-600">{r.requested}</span>,
  },
  { key: "status", header: "Status", cell: (r) => <StatusPill status={r.status} /> },
  {
    key: "amt",
    header: "Amount",
    align: "right",
    cell: (r) => <span className="numeric text-[13px] font-medium text-gray-900">{formatMoney(r.amount)}</span>,
  },
];

const DESTINATIONS = [
  {
    id: "mpesa",
    label: "M-Pesa B2C",
    detail: "0712 ••• 204 · arrives in ~2 min",
    fee: 1500,
    icon: Smartphone,
  },
  {
    id: "pesalink",
    label: "Bank via Pesalink",
    detail: "Equity ••4821 · arrives in ~10 min",
    fee: 0,
    icon: Building2,
  },
] as const;

function PayoutDialog() {
  const [open, setOpen] = useState(false);
  const [dest, setDest] = useState<(typeof DESTINATIONS)[number]["id"]>("mpesa");
  const [amount, setAmount] = useState("50000");
  const [done, setDone] = useState(false);
  const available = balances[0]?.available ?? 0;
  const minor = Math.round((parseFloat(amount || "0") || 0) * 100);
  const fee = DESTINATIONS.find((d) => d.id === dest)?.fee ?? 0;
  const valid = minor > 0 && minor + fee <= available;

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) setDone(false);
      }}
    >
      <DialogTrigger asChild>
        <button className="h-9 rounded-md bg-[#00b87a] px-4 text-sm font-medium text-white transition-colors hover:bg-[#00a36d]">
          Request payout
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[440px]">
        {done ? (
          <div className="py-6 text-center">
            <span className="mx-auto grid size-14 place-items-center rounded-full bg-gray-100">
              <CheckCircle2 className="size-7 text-gray-500" />
            </span>
            <DialogTitle className="mt-4 text-lg font-medium">Payout queued</DialogTitle>
            <DialogDescription className="numeric mt-1">
              {formatMoney(minor)} → {dest === "mpesa" ? "0712 ••• 204" : "Equity ••4821"}
            </DialogDescription>
            <p className="mt-2 text-sm text-gray-500">
              Passing risk rules now — you&apos;ll get a signed{" "}
              <span className="numeric">payout.success</span> webhook.
            </p>
            <button
              onClick={() => setOpen(false)}
              className="mt-6 h-10 w-full rounded-md bg-[#00b87a] text-sm font-medium text-white hover:bg-[#00a36d]"
            >
              Done
            </button>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Request payout</DialogTitle>
              <DialogDescription>
                Balance check → limits → risk rules → dispatch. Every step is queued and auditable.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-2 pt-1">
              {DESTINATIONS.map((d) => (
                <button
                  key={d.id}
                  onClick={() => setDest(d.id)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-md border px-4 py-3 text-left transition-colors",
                    dest === d.id
                      ? "border-gray-400 bg-gray-50"
                      : "border-gray-200 hover:border-gray-300",
                  )}
                >
                  <span
                    className={cn(
                      "grid size-9 place-items-center rounded-md",
                      dest === d.id ? "bg-[#00b87a] text-white" : "bg-gray-100 text-gray-500",
                    )}
                  >
                    <d.icon className="size-[18px]" />
                  </span>
                  <span className="flex-1">
                    <span className="block text-sm font-medium text-gray-900">{d.label}</span>
                    <span className="numeric block text-xs text-gray-500">{d.detail}</span>
                  </span>
                  <span className="numeric text-xs font-medium text-gray-500">
                    {d.fee === 0 ? "Free" : formatMoney(d.fee)}
                  </span>
                </button>
              ))}
            </div>
            <div>
              <label htmlFor="payout-amount" className="text-[13px] font-medium text-gray-800">
                Amount (KES)
              </label>
              <input
                id="payout-amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                inputMode="decimal"
                className="numeric mt-1.5 h-11 w-full rounded-md border border-gray-200 px-3.5 text-lg font-medium outline-none focus:border-gray-400"
              />
              <p className="numeric mt-1.5 text-xs text-gray-500">
                {formatMoney(available)} available ·{" "}
                {valid ? `${formatMoney(minor + fee)} total debit` : "exceeds available balance"}
              </p>
            </div>
            <button
              onClick={() => setDone(true)}
              disabled={!valid}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[#00b87a] text-sm font-medium text-white transition-colors hover:bg-[#00a36d] disabled:opacity-40"
            >
              Confirm payout <ArrowRight className="size-4" />
            </button>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function Payouts() {
  const [statusFilter, setStatusFilter] = useState("All");
  const pending = payouts.find((p) => p.status !== "SUCCESS" && p.status !== "FAILED");
  const history = payouts.filter((p) => statusFilter === "All" || p.status === statusFilter);
  return (
    <div className="flex flex-row gap-0 -m-6">
      {/* CENTER — like the reference payouts column */}
      <div className="flex-1 min-w-0 p-6 space-y-6">
        <PageHeader
          title="Payouts"
          description="Move settled balances to M-Pesa B2C or any Kenyan bank. T+0 for M-Pesa, T+1 for banks."
          actions={<PayoutDialog />}
        />
        <label className="flex w-fit items-center gap-2 rounded-md border border-gray-200 bg-white px-3 py-2 transition-colors focus-within:border-gray-400">
          <Filter size={16} className="text-gray-400" />
          <span className="text-[11px] font-medium uppercase tracking-wide text-gray-500">Status</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-transparent text-[13px] font-medium text-gray-800 outline-none"
          >
            {["All", "SUCCESS", "PROCESSING", "FAILED", "REQUESTED"].map((s) => (
              <option key={s} value={s}>
                {s === "All" ? "All statuses" : s.charAt(0) + s.slice(1).toLowerCase()}
              </option>
            ))}
          </select>
        </label>
        {payouts.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center max-w-md mx-auto text-center py-16">
            <div className="w-16 h-16 bg-white border border-gray-200 rounded-md flex items-center justify-center mb-6">
              <FolderX size={32} className="text-gray-400" strokeWidth={1.5} />
            </div>
            <h2 className="text-xl font-normal text-gray-800 mb-3">No payouts yet</h2>
            <p className="text-gray-500 text-sm leading-relaxed">
              We haven&apos;t paid any money to this account. This is where you&apos;ll be able to see your scheduled payouts and the transactions you were paid for.
            </p>
          </div>
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-3">
              <StatCard
                emphasis
                label="Payable now"
                value={formatMoney(18_123_700)}
                hint="Available balance"
              />
              <StatCard label="In flight" value={formatMoney(4_850_000)} hint="1 payout processing" />
              <StatCard label="Reserved" value={formatMoney(950_000)} hint="Rolling reserve 5%" />
            </div>
            <SectionCard title="Source wallets" description="Choose which balance a payout debits">
              <div className="grid gap-3 sm:grid-cols-3">
                {balances.map((b) => (
                  <div
                    key={b.currency}
                    className="flex items-center gap-3 rounded-md border border-gray-200 px-4 py-3"
                  >
                    <CurrencyBadge code={b.currency} size="sm" />
                    <div className="min-w-0">
                      <p className="text-[13px] font-medium text-gray-900">{b.currency}</p>
                      <p className="numeric truncate text-xs text-gray-500">
                        {formatMoney(b.available, b.currency)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </SectionCard>
            <SectionCard padded={false} title="Payout history">
              <DataTable
                columns={columns}
                rows={history}
                caption="Payout history"
              />
              {history.length === 0 ? (
                <p className="px-4 py-8 text-center text-sm text-gray-500">
                  No payouts with status “{statusFilter}”.
                </p>
              ) : null}
            </SectionCard>
          </>
        )}
      </div>

      {/* RIGHT RAIL — reference Pending Payout panel */}
      <aside className="w-[280px] border-l border-gray-100 bg-[#fafafa] flex-shrink-0 p-6 hidden lg:block">
        <h3 className="text-sm font-medium text-gray-700 mb-3 text-center">Pending Payout</h3>
        {pending ? (
          <>
            <p className="numeric text-center text-lg font-medium text-gray-900">
              {formatMoney(pending.amount)}
            </p>
            <p className="text-xs text-gray-500 text-center mt-1 mb-2">
              {pending.channel} · settles T+1
            </p>
          </>
        ) : (
          <p className="text-xs text-gray-500 text-center mb-2">
            There&apos;s no pending payout for your business.
          </p>
        )}
        <div className="text-center">
          <Link to="/dashboard/settlements" className="text-xs text-blue-600 hover:underline hover:text-blue-700">Learn more</Link>
        </div>
      </aside>
    </div>
  );
}
