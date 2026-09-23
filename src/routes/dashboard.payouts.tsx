import { createFileRoute } from "@tanstack/react-router";
import { Building2, CheckCircle2, Smartphone } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/app/Button";
import { DataTable, type Column } from "@/components/app/DataTable";
import {
  DialogActions,
  modalCls,
  modalDescCls,
  modalTitleCls,
} from "@/components/app/NewItemDialog";
import { Card, DetailRow, Page } from "@/components/app/PageHeader";
import { StatusPill, StatusText } from "@/components/app/StatusPill";
import {
  Caret,
  FilterMenu,
  MenuButton,
  SearchField,
  ToolbarDivider,
  ToolbarSelect,
} from "@/components/app/Toolbar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { balances, customerName, formatMoney, payments, payouts as seed } from "@/lib/mock";
import { longDateTime, shortDate } from "@/lib/format";
import { downloadCsv, toast } from "@/lib/actions";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dashboard/payouts")({
  head: () => ({
    meta: [
      { title: "Payouts — TrioPay" },
      {
        name: "description",
        content:
          "Money paid out to your M-Pesa or bank account, with the transactions in each payout.",
      },
      { property: "og:title", content: "Payouts — TrioPay" },
      {
        property: "og:description",
        content: "Move settled balances to M-Pesa B2C or bank accounts.",
      },
    ],
  }),
  component: Payouts,
});

type Payout = (typeof seed)[number];

const DESTINATIONS = [
  {
    id: "mpesa",
    label: "M-Pesa B2C",
    detail: "0712 ••• 204 · arrives in about 2 minutes",
    fee: 3_000,
    icon: Smartphone,
  },
  {
    id: "bank",
    label: "Bank via Pesalink",
    detail: "Equity Bank ••4821 · arrives in about 10 minutes",
    fee: 0,
    icon: Building2,
  },
] as const;

/** "Withdraw": move available balance to M-Pesa or the bank. */
function WithdrawDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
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
        onOpenChange(o);
        if (!o) setDone(false);
      }}
    >
      <DialogContent className={modalCls}>
        {done ? (
          <div className="py-[10px] text-center">
            <CheckCircle2 className="mx-auto text-dash-green" size={52} strokeWidth={1.3} />
            <DialogTitle className={cn(modalTitleCls, "mt-[14px]")}>Withdrawal queued</DialogTitle>
            <DialogDescription className={cn(modalDescCls, "numeric mt-[6px]")}>
              {formatMoney(minor)} to {dest === "mpesa" ? "0712 ••• 204" : "Equity Bank ••4821"}.
              We&apos;ll email you when it lands.
            </DialogDescription>
            <Button size="lg" className="mt-[24px] w-full" onClick={() => onOpenChange(false)}>
              Done
            </Button>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className={modalTitleCls}>Withdraw</DialogTitle>
              <DialogDescription className={modalDescCls}>
                {formatMoney(available)} available to withdraw
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-[10px]">
              {DESTINATIONS.map((d) => (
                <button
                  key={d.id}
                  onClick={() => setDest(d.id)}
                  aria-pressed={dest === d.id}
                  className={cn(
                    "flex w-full items-center gap-[14px] rounded-[4px] border px-[16px] py-[12px] text-left transition-colors",
                    dest === d.id
                      ? "border-dash-green bg-dash-green-soft"
                      : "border-dash-line hover:border-[#d6d6d6]",
                  )}
                >
                  <d.icon size={20} strokeWidth={1.6} className="shrink-0 text-dash-text" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14px] font-medium text-dash-text">{d.label}</span>
                    <span className="block text-[13px] text-dash-muted">{d.detail}</span>
                  </span>
                  <span className="numeric text-[13px] text-dash-muted">
                    {d.fee === 0 ? "Free" : formatMoney(d.fee)}
                  </span>
                </button>
              ))}
            </div>
            <label className="block">
              <span className="text-[14px] text-dash-muted">Amount (KES)</span>
              <input
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                inputMode="decimal"
                className="numeric mt-[6px] h-[40px] w-full rounded-[4px] border border-[#dedede] px-[12px] text-[15px] text-dash-text outline-none focus:border-dash-blue"
              />
              <span
                className={cn(
                  "numeric mt-[6px] block text-[12px]",
                  valid ? "text-dash-muted" : "text-dash-red",
                )}
              >
                {valid
                  ? `${formatMoney(minor + fee)} will leave your balance`
                  : "This is more than your available balance"}
              </span>
            </label>
            <DialogActions
              onCancel={() => onOpenChange(false)}
              onConfirm={() => setDone(true)}
              confirmLabel="Withdraw"
              disabled={!valid}
            />
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function PayoutDetail({ payout: p, onBack }: { payout: Payout; onBack: () => void }) {
  // Fixtures don't link payments to payouts; show the most recent settled ones.
  const included = payments.filter((x) => x.status === "SUCCESS").slice(0, 6);
  const fees = included.reduce((s, x) => s + x.fee_amount, 0);
  return (
    <Page title="Payouts" crumbs={[{ label: "Payouts", onClick: onBack }, { label: p.id }]}>
      <Card className="max-w-[720px]">
        <div className="flex items-start justify-between gap-4 pb-[24px]">
          <div>
            <p className="text-[15px] text-dash-muted">Amount</p>
            <p className="numeric mt-[6px] text-[26px] text-dash-text">{formatMoney(p.amount)}</p>
          </div>
          <StatusPill status={p.status} />
        </div>
        <div className="border-t border-dash-line">
          <DetailRow label="Payout ID" value={p.id} copy={p.id} />
          <DetailRow label="Settled to" value={p.account} />
          <DetailRow label="Channel" value={p.channel} />
          <DetailRow label="Payout date" value={shortDate(p.requested)} />
          <DetailRow label="Transactions" value={p.transactions} />
          <DetailRow label="Fees deducted" value={formatMoney(fees)} />
        </div>
      </Card>
      <Card padded={false} className="max-w-[720px]">
        <p className="border-b border-dash-line px-[24px] py-[16px] text-[15px] text-dash-text">
          Transactions in this payout
        </p>
        <ul>
          {included.map((x) => (
            <li
              key={x.id}
              className="flex items-center justify-between gap-4 border-b border-dash-row px-[24px] py-[14px] text-[14px] last:border-0"
            >
              <span className="numeric w-[120px] font-semibold">{formatMoney(x.amount)}</span>
              <span className="min-w-0 flex-1 truncate">{customerName(x.customer)}</span>
              <span className="hidden text-dash-muted sm:inline">{longDateTime(x.created_at)}</span>
            </li>
          ))}
        </ul>
      </Card>
    </Page>
  );
}

const PERIODS = [
  { value: "all", label: "All Time" },
  { value: "7d", label: "Last 7 Days" },
  { value: "30d", label: "Last 30 Days" },
] as const;

function Payouts() {
  const [query, setQuery] = useState("");
  const [period, setPeriod] = useState<(typeof PERIODS)[number]["value"]>("all");
  const [filters, setFilters] = useState<Record<string, string>>({ status: "" });
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const kes = balances.find((b) => b.currency === "KES");
  const next = seed.find((p) => p.status === "PROCESSING" || p.status === "REQUESTED");

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const days = period === "7d" ? 7 : period === "30d" ? 30 : 0;
    const latest = Math.max(...seed.map((p) => new Date(p.requested).getTime()));
    return seed.filter(
      (p) =>
        (!filters["status"] || p.status === filters["status"]) &&
        (!days || latest - new Date(p.requested).getTime() < days * 864e5) &&
        (!q || `${p.id} ${p.account}`.toLowerCase().includes(q)),
    );
  }, [query, period, filters]);

  const selected = seed.find((p) => p.id === selectedId);
  if (selected) return <PayoutDetail payout={selected} onBack={() => setSelectedId(null)} />;

  const columns: Column<Payout>[] = [
    {
      key: "amount",
      header: "Amount",
      cell: (r) => <span className="numeric font-semibold">{formatMoney(r.amount)}</span>,
    },
    { key: "account", header: "Settled To", cell: (r) => r.account },
    {
      key: "count",
      header: "Transactions",
      cell: (r) => <span className="numeric">{r.transactions}</span>,
    },
    { key: "date", header: "Payout Date", cell: (r) => shortDate(r.requested) },
    {
      key: "status",
      header: "Status",
      cell: (r) => (
        <StatusText status={r.status} {...(r.status === "SUCCESS" ? { label: "Paid" } : {})} />
      ),
    },
  ];

  const exportCsv = (list: Payout[]) =>
    downloadCsv(
      "payouts.csv",
      ["Payout", "Settled to", "Transactions", "Date", "Status", "Amount (KES)"],
      list.map((p) => [
        p.id,
        p.account,
        p.transactions,
        p.requested,
        p.status,
        (p.amount / 100).toFixed(2),
      ]),
    );

  return (
    <Page
      title="Payouts"
      count={rows.length}
      help="Money we've paid into your payout accounts. Each payout covers the transactions settled since the last one."
      filters={
        <>
          <ToolbarSelect
            label="Date range"
            value={period}
            onChange={setPeriod}
            options={[...PERIODS]}
          />
          <FilterMenu
            fields={[
              {
                id: "status",
                label: "Status",
                options: [
                  { value: "", label: "All payouts" },
                  { value: "SUCCESS", label: "Paid" },
                  { value: "PROCESSING", label: "Processing" },
                  { value: "REQUESTED", label: "Requested" },
                  { value: "FAILED", label: "Failed" },
                ],
              },
            ]}
            values={filters}
            onApply={setFilters}
          />
          <ToolbarDivider />
          <SearchField
            value={query}
            onChange={setQuery}
            placeholder="Search payout ID"
            className="sm:w-[200px]"
          />
        </>
      }
      actions={
        <MenuButton
          trigger={
            <Button>
              Export CSV <Caret />
            </Button>
          }
          items={[
            { label: "Export this view", onSelect: () => exportCsv(rows) },
            { label: "Export all payouts", onSelect: () => exportCsv(seed) },
          ]}
        />
      }
      railTitle="KES"
      rail={
        <div>
          <div className="border-b border-dash-line px-[20px] py-[36px] text-center">
            <p className="text-[15px] text-dash-text">Balance</p>
            <p className="numeric mt-[14px] text-[20px] font-semibold text-dash-text">
              {formatMoney(kes?.available ?? 0)}
            </p>
            <p className="mt-[6px] text-[14px] text-dash-muted">Available</p>
            <div className="mx-auto mt-[20px] flex w-[140px] flex-col gap-[10px]">
              <Button variant="secondary" onClick={() => setWithdrawOpen(true)}>
                Withdraw
              </Button>
              <Button
                variant="secondary"
                onClick={() =>
                  toast.info(
                    "Top up by paying into Paybill 247247, account DUKAFRESH, from M-Pesa.",
                  )
                }
              >
                Top up
              </Button>
            </div>
          </div>
          <div className="px-[20px] py-[36px] text-center">
            <p className="text-[15px] text-dash-text">Next Payout</p>
            <p className="numeric mt-[14px] text-[20px] font-semibold text-dash-text">
              {formatMoney(next?.amount ?? 0)}
            </p>
            <p className="mt-[6px] text-[14px] text-dash-muted">
              {next ? `To ${next.account}` : "Nothing scheduled"}
            </p>
          </div>
        </div>
      }
    >
      <DataTable
        columns={columns}
        rows={rows}
        caption="Payouts"
        status={(p) => p.status}
        onRowClick={(p) => setSelectedId(p.id)}
        pageSize={10}
        noun="payouts"
        emptyTitle="No payouts yet"
        emptyDescription="We haven't paid any money into your account yet. Payouts appear here once your first transactions settle."
      />
      <WithdrawDialog open={withdrawOpen} onOpenChange={setWithdrawOpen} />
    </Page>
  );
}
