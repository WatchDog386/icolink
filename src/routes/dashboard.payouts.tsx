import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Building2, CheckCircle2, Smartphone } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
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
  describeAccount,
  usePayoutAccounts,
  type PayoutAccount,
} from "@/components/app/live/payout-accounts";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ApiError } from "@/lib/api";
import { useBalance, useSettlements, type Payout } from "@/lib/classic-data";
import { liveApi } from "@/lib/live-api";
import { formatMoney } from "@/lib/mock";
import { shortDate } from "@/lib/format";
import { downloadCsv, toast } from "@/lib/actions";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dashboard/payouts")({
  head: () => ({
    meta: [
      { title: "Payouts — ICOLINK" },
      {
        name: "description",
        content: "Money settled to your payout account, and withdrawals from your balance.",
      },
      { property: "og:title", content: "Payouts — ICOLINK" },
      {
        property: "og:description",
        content: "Settlements to your bank or M-Pesa, with gross, fees and net for each.",
      },
    ],
  }),
  component: Payouts,
});

/**
 * "Withdraw": send available balance to one of the payout accounts saved in
 * Settings, now, instead of waiting for the next settlement. It is a live-
 * mode payout on the API, so it shows in both dashboards' payout lists.
 */
function WithdrawDialog({
  open,
  onOpenChange,
  available,
  accounts,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  available: number;
  accounts: PayoutAccount[];
}) {
  const queryClient = useQueryClient();
  const [accountId, setAccountId] = useState("");
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setAccountId(accounts.find((a) => a.primary)?.id ?? accounts[0]?.id ?? "");
    setAmount("");
    setDone(null);
  }, [open, accounts]);

  const account = accounts.find((a) => a.id === accountId);
  const minor = Math.round((parseFloat(amount || "0") || 0) * 100);
  const valid = Boolean(account) && minor >= 100 && minor <= available;

  const withdraw = async () => {
    if (!account || !valid) return;
    setBusy(true);
    try {
      await liveApi.withdraw({ amount: minor, currency: "KES", payout_account: account.id });
      void queryClient.invalidateQueries({ queryKey: ["live", "settlements"] });
      void queryClient.invalidateQueries({ queryKey: ["live", "balance"] });
      setDone(describeAccount(account));
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Couldn't request the withdrawal");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !busy && onOpenChange(o)}>
      <DialogContent className={modalCls}>
        {done ? (
          <div className="py-[10px] text-center">
            <CheckCircle2 className="mx-auto text-dash-green" size={52} strokeWidth={1.3} />
            <DialogTitle className={cn(modalTitleCls, "mt-[14px]")}>
              Withdrawal requested
            </DialogTitle>
            <DialogDescription className={cn(modalDescCls, "numeric mt-[6px]")}>
              {formatMoney(minor)} to {done}. You can follow it in your payouts list.
            </DialogDescription>
            <Button size="lg" className="mt-[24px] w-full" onClick={() => onOpenChange(false)}>
              Done
            </Button>
          </div>
        ) : accounts.length === 0 ? (
          <div className="py-[10px] text-center">
            <DialogTitle className={modalTitleCls}>Add a payout account first</DialogTitle>
            <DialogDescription className={cn(modalDescCls, "mt-[6px]")}>
              Save the bank account or M-Pesa Paybill you want to be paid into, then come back to
              withdraw.
            </DialogDescription>
            <Link
              to="/dashboard/settings"
              search={{ tab: "accounts" }}
              onClick={() => onOpenChange(false)}
              className="mt-[20px] inline-flex h-[40px] items-center justify-center rounded-[4px] bg-dash-action px-[20px] text-[14px] font-medium text-white hover:bg-dash-action-hover"
            >
              Add a payout account
            </Link>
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
              {accounts.map((a) => (
                <button
                  key={a.id}
                  onClick={() => setAccountId(a.id)}
                  aria-pressed={accountId === a.id}
                  className={cn(
                    "flex w-full items-center gap-[14px] rounded-[4px] border px-[16px] py-[12px] text-left transition-colors",
                    accountId === a.id
                      ? "border-dash-green bg-dash-green-soft"
                      : "border-dash-line hover:border-[#d6d6d6]",
                  )}
                >
                  {a.kind === "bank" ? (
                    <Building2 size={20} strokeWidth={1.6} className="shrink-0 text-dash-text" />
                  ) : (
                    <Smartphone size={20} strokeWidth={1.6} className="shrink-0 text-dash-text" />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14px] font-medium text-dash-text">
                      {describeAccount(a)}
                    </span>
                    <span className="block text-[13px] text-dash-muted">{a.name}</span>
                  </span>
                  {a.primary ? <span className="text-[12px] text-dash-green">Primary</span> : null}
                </button>
              ))}
            </div>
            <label className="block">
              <span className="text-[14px] text-dash-muted">Amount (KES)</span>
              <input
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                inputMode="decimal"
                placeholder="0.00"
                className="numeric mt-[6px] h-[40px] w-full rounded-[4px] border border-[#dedede] px-[12px] text-[15px] text-dash-text outline-none focus:border-dash-blue"
              />
              {amount ? (
                <span
                  className={cn(
                    "numeric mt-[6px] block text-[12px]",
                    valid ? "text-dash-muted" : "text-dash-red",
                  )}
                >
                  {valid
                    ? `${formatMoney(minor)} will leave your balance`
                    : minor > available
                      ? "This is more than your available balance"
                      : "Enter at least KES 1.00"}
                </span>
              ) : null}
            </label>
            <DialogActions
              onCancel={() => onOpenChange(false)}
              onConfirm={() => void withdraw()}
              confirmLabel={busy ? "Requesting…" : "Withdraw"}
              disabled={!valid || busy}
            />
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function PayoutDetail({ payout: p, onBack }: { payout: Payout; onBack: () => void }) {
  return (
    <Page title="Payouts" crumbs={[{ label: "Payouts", onClick: onBack }, { label: p.id }]}>
      <Card className="max-w-[720px]">
        <div className="flex items-start justify-between gap-4 pb-[24px]">
          <div>
            <p className="text-[15px] text-dash-muted">Amount paid out</p>
            <p className="numeric mt-[6px] text-[26px] text-dash-text">
              {formatMoney(p.amount, p.currency)}
            </p>
          </div>
          <StatusPill status={p.status} />
        </div>
        <div className="border-t border-dash-line">
          <DetailRow label="Payout ID" value={p.id} copy={p.id} />
          <DetailRow label="For payments on" value={p.requested ? shortDate(p.requested) : "—"} />
          <DetailRow label="Total collected" value={formatMoney(p.gross, p.currency)} />
          <DetailRow label="Fees deducted" value={formatMoney(p.fees, p.currency)} />
          <DetailRow label="Paid out" value={formatMoney(p.amount, p.currency)} />
        </div>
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
  const { rows: payouts, loading, error } = useSettlements();
  const { balance } = useBalance("KES");
  const accounts = usePayoutAccounts().data?.data ?? [];
  const [query, setQuery] = useState("");
  const [period, setPeriod] = useState<(typeof PERIODS)[number]["value"]>("all");
  const [filters, setFilters] = useState<Record<string, string>>({ status: "" });
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const pending = payouts.filter((p) => p.status === "PENDING" || p.status === "PROCESSING");
  const nextAmount = pending.reduce((sum, p) => sum + p.amount, 0);
  const primary = accounts.find((a) => a.primary);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const days = period === "7d" ? 7 : period === "30d" ? 30 : 0;
    return payouts.filter(
      (p) =>
        (!filters["status"] || p.status === filters["status"]) &&
        (!days || Date.now() - new Date(p.requested).getTime() < days * 864e5) &&
        (!q || p.id.toLowerCase().includes(q)),
    );
  }, [payouts, query, period, filters]);

  const selected = payouts.find((p) => p.id === selectedId);
  if (selected) return <PayoutDetail payout={selected} onBack={() => setSelectedId(null)} />;

  const columns: Column<Payout>[] = [
    {
      key: "amount",
      header: "Amount",
      cell: (r) => (
        <span className="numeric font-semibold">{formatMoney(r.amount, r.currency)}</span>
      ),
    },
    {
      key: "gross",
      header: "Collected",
      cell: (r) => <span className="numeric">{formatMoney(r.gross, r.currency)}</span>,
    },
    {
      key: "fees",
      header: "Fees",
      cell: (r) => <span className="numeric">{formatMoney(r.fees, r.currency)}</span>,
    },
    {
      key: "date",
      header: "For Payments On",
      cell: (r) => (r.requested ? shortDate(r.requested) : "—"),
    },
    {
      key: "status",
      header: "Status",
      cell: (r) => (
        <StatusText status={r.status} {...(r.status === "SETTLED" ? { label: "Paid" } : {})} />
      ),
    },
  ];

  const exportCsv = (list: Payout[]) =>
    downloadCsv(
      "payouts.csv",
      ["Payout", "For payments on", "Collected", "Fees", "Paid out", "Currency", "Status"],
      list.map((p) => [
        p.id,
        p.requested,
        (p.gross / 100).toFixed(2),
        (p.fees / 100).toFixed(2),
        (p.amount / 100).toFixed(2),
        p.currency,
        p.status,
      ]),
    );

  return (
    <Page
      title="Payouts"
      count={rows.length}
      help="Money we've paid into your payout account. Each payout covers one day of successful payments, less fees."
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
                  { value: "SETTLED", label: "Paid" },
                  { value: "PROCESSING", label: "Processing" },
                  { value: "PENDING", label: "Pending" },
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
            { label: "Export all payouts", onSelect: () => exportCsv(payouts) },
          ]}
        />
      }
      railTitle="KES"
      rail={
        <div>
          <div className="border-b border-dash-line px-[20px] py-[36px] text-center">
            <p className="text-[15px] text-dash-text">Balance</p>
            <p className="numeric mt-[14px] text-[20px] font-semibold text-dash-text">
              {formatMoney(balance)}
            </p>
            <p className="mt-[6px] text-[14px] text-dash-muted">Available</p>
            <div className="mx-auto mt-[20px] flex w-[140px] flex-col gap-[10px]">
              <Button variant="secondary" onClick={() => setWithdrawOpen(true)}>
                Withdraw
              </Button>
            </div>
          </div>
          <div className="px-[20px] py-[36px] text-center">
            <p className="text-[15px] text-dash-text">Next Payout</p>
            <p className="numeric mt-[14px] text-[20px] font-semibold text-dash-text">
              {formatMoney(nextAmount)}
            </p>
            <p className="mt-[6px] text-[14px] text-dash-muted">
              {pending.length === 0
                ? "Nothing scheduled"
                : primary
                  ? `To ${describeAccount(primary)}`
                  : "To your payout account"}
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
        loading={loading}
        emptyTitle={error ? "Couldn't load payouts" : "No payouts yet"}
        emptyDescription={
          error
            ? "Check your connection and try again."
            : "We haven't paid any money into your account yet. Payouts appear here once your first transactions settle."
        }
      />

      <WithdrawDialog
        open={withdrawOpen}
        onOpenChange={setWithdrawOpen}
        available={balance}
        accounts={accounts}
      />
    </Page>
  );
}
