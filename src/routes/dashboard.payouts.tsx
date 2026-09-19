import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Building2, CheckCircle2, Smartphone } from "lucide-react";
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
    cell: (r) => <span className="numeric text-xs font-bold">{r.id}</span>,
  },
  {
    key: "channel",
    header: "Destination",
    cell: (r) => <span className="text-[13px]">{r.channel}</span>,
  },
  {
    key: "req",
    header: "Requested",
    cell: (r) => <span className="text-[13px]">{r.requested}</span>,
  },
  { key: "status", header: "Status", cell: (r) => <StatusPill status={r.status} /> },
  {
    key: "amt",
    header: "Amount",
    align: "right",
    cell: (r) => <span className="numeric text-[13px] font-bold">{formatMoney(r.amount)}</span>,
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
        <button className="h-10 rounded-lg bg-[#00b87a] px-4 text-sm font-bold text-white shadow-[0_2px_10px_rgb(0_184_122/0.4)] transition-colors hover:bg-[#00a36d]">
          Request payout
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[440px]">
        {done ? (
          <div className="py-6 text-center">
            <span className="mx-auto grid size-14 place-items-center rounded-full bg-[#e6f9f0]">
              <CheckCircle2 className="size-7 text-[#00a36d]" />
            </span>
            <DialogTitle className="mt-4 text-[19px]">Payout queued</DialogTitle>
            <DialogDescription className="numeric mt-1">
              {formatMoney(minor)} → {dest === "mpesa" ? "0712 ••• 204" : "Equity ••4821"}
            </DialogDescription>
            <p className="mt-2 text-[13px] text-[#5b6b82]">
              Passing risk rules now — you&apos;ll get a signed{" "}
              <span className="numeric">payout.success</span> webhook.
            </p>
            <button
              onClick={() => setOpen(false)}
              className="mt-6 h-11 w-full rounded-lg bg-[#011b33] text-sm font-bold text-white hover:bg-[#00a36d]"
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
                    "flex w-full items-center gap-3 rounded-xl border-2 px-4 py-3 text-left transition-all",
                    dest === d.id
                      ? "border-[#00b87a] bg-emerald-50/50"
                      : "border-[#e3e9f1] hover:border-[#b9c4d4]",
                  )}
                >
                  <span
                    className={cn(
                      "grid size-9 place-items-center rounded-lg",
                      dest === d.id ? "bg-[#00b87a] text-white" : "bg-[#eef2f7] text-[#5b6b82]",
                    )}
                  >
                    <d.icon className="size-[18px]" />
                  </span>
                  <span className="flex-1">
                    <span className="block text-[14px] font-bold text-[#011b33]">{d.label}</span>
                    <span className="numeric block text-xs text-[#8a9bb0]">{d.detail}</span>
                  </span>
                  <span className="numeric text-xs font-bold text-[#5b6b82]">
                    {d.fee === 0 ? "Free" : formatMoney(d.fee)}
                  </span>
                </button>
              ))}
            </div>
            <div>
              <label htmlFor="payout-amount" className="text-[13px] font-bold text-[#011b33]">
                Amount (KES)
              </label>
              <input
                id="payout-amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                inputMode="decimal"
                className="numeric mt-1.5 h-12 w-full rounded-lg border border-[#dbe2ec] px-3.5 text-[18px] font-extrabold outline-none focus:border-[#00b87a] focus:ring-2 focus:ring-[#00b87a]/20"
              />
              <p className="numeric mt-1.5 text-xs text-[#8a9bb0]">
                {formatMoney(available)} available ·{" "}
                {valid ? `${formatMoney(minor + fee)} total debit` : "exceeds available balance"}
              </p>
            </div>
            <button
              onClick={() => setDone(true)}
              disabled={!valid}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#00b87a] text-sm font-bold text-white transition-colors hover:bg-[#00a36d] disabled:opacity-40"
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
  return (
    <>
      <PageHeader
        title="Payouts"
        description="Move settled balances to M-Pesa B2C or any Kenyan bank. T+0 for M-Pesa, T+1 for banks."
        actions={<PayoutDialog />}
      />
      <div className="grid gap-4 sm:grid-cols-3">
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
              className="flex items-center gap-3 rounded-xl border border-[#e3e9f1] px-4 py-3"
            >
              <CurrencyBadge code={b.currency} size="sm" />
              <div className="min-w-0">
                <p className="text-[13px] font-extrabold text-[#011b33]">{b.currency}</p>
                <p className="numeric truncate text-xs text-[#8a9bb0]">
                  {formatMoney(b.available, b.currency)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>
      <SectionCard padded={false} title="Payout history">
        <DataTable columns={columns} rows={payouts} caption="Payout history" />
      </SectionCard>
    </>
  );
}
