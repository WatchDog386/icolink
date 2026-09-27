import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Download, Wallet } from "lucide-react";
import { useState } from "react";
import {
  DetailSheet,
  EmptyNote,
  FormDialog,
  LiveButton,
  LivePage,
  LiveTable,
  Pager,
  StatusBadge,
  TextLink,
  money,
  toMinor,
  useLiveQuery,
  type LiveColumn,
} from "@/components/app/live/ui";
import { useEnvMode } from "@/components/app/EnvMode";
import { describeAccount, usePayoutAccounts } from "@/components/app/live/payout-accounts";
import { usePreferences } from "@/components/app/live/preferences";
import { liveApi, type LiveSettlement } from "@/lib/live-api";
import { downloadCsv, toast } from "@/lib/actions";
import { shortDate } from "@/lib/format";

export const Route = createFileRoute("/v2/payouts")({
  head: () => ({ meta: [{ title: "Payouts — TrioPay" }] }),
  component: PayoutsPage,
});

const SCHEDULE_TEXT = {
  daily: "settled to your payout account the next business day",
  weekly: "settled to your payout account every Monday",
  monthly: "settled to your payout account on the first business day of each month",
  manual: "kept in your balance until you withdraw them",
} as const;

function PayoutsPage() {
  const queryClient = useQueryClient();
  const { mode } = useEnvMode();
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<LiveSettlement | null>(null);
  const [withdrawing, setWithdrawing] = useState(false);
  const [payouts] = usePreferences("payouts");
  const accounts = usePayoutAccounts().data?.data ?? [];
  const query = useLiveQuery(["settlements", page], () =>
    liveApi.settlements({ page, per_page: 20 }),
  );
  const balance = useLiveQuery(["balance", "KES"], () =>
    liveApi.balanceHistory({ currency: "KES" }),
  );
  const available = balance.data?.balance;

  const openWithdraw = () => {
    if (mode !== "live") {
      toast.info("Withdrawals move real money. Switch to live mode to withdraw.");
      return;
    }
    setWithdrawing(true);
  };

  const columns: LiveColumn<LiveSettlement>[] = [
    {
      key: "net",
      header: "Amount paid out",
      cell: (s) => (
        <span className="numeric font-medium text-lv-text">{money(s.net, s.currency)}</span>
      ),
    },
    { key: "status", header: "Status", cell: (s) => <StatusBadge status={s.status} /> },
    {
      key: "kind",
      header: "Type",
      cell: (s) => (s.kind === "withdrawal" ? "Withdrawal" : "Settlement"),
      wide: true,
    },
    {
      key: "gross",
      header: "Total collected",
      align: "right",
      cell: (s) => (
        <span className="numeric">
          {s.kind === "withdrawal" ? "—" : money(s.gross, s.currency)}
        </span>
      ),
      wide: true,
    },
    {
      key: "fees",
      header: "Fees",
      align: "right",
      cell: (s) => (
        <span className="numeric">{s.kind === "withdrawal" ? "—" : money(s.fees, s.currency)}</span>
      ),
      wide: true,
    },
    {
      key: "period",
      header: "Date",
      align: "right",
      cell: (s) => <span className="text-lv-muted">{s.period ? shortDate(s.period) : "—"}</span>,
    },
  ];

  return (
    <LivePage
      title="Payouts"
      description={
        <>
          Your collections, {SCHEDULE_TEXT[payouts.schedule]}. Change where and when in{" "}
          <TextLink to="/v2/settings/payouts">payout settings</TextLink>.
        </>
      }
      actions={
        <>
          <LiveButton
            icon={Download}
            onClick={() => {
              const rows = query.data?.data ?? [];
              if (!rows.length) {
                toast.info("There are no payouts to export yet.");
                return;
              }
              downloadCsv(
                "payouts.csv",
                [
                  "Payout",
                  "Type",
                  "Date",
                  "Collected",
                  "Fees",
                  "Deductions",
                  "Paid out",
                  "Currency",
                  "Status",
                  "Paid to",
                  "Reference",
                ],
                rows.map((s) => [
                  s.id,
                  s.kind,
                  s.period ?? "",
                  s.gross / 100,
                  s.fees / 100,
                  s.deductions / 100,
                  s.net / 100,
                  s.currency,
                  s.status,
                  s.destination ?? "",
                  s.reference ?? "",
                ]),
              );
            }}
          >
            Export
          </LiveButton>
          <LiveButton variant="primary" icon={Wallet} onClick={openWithdraw}>
            Withdraw
          </LiveButton>
        </>
      }
      footer={<Pager meta={query.data?.meta} onPage={setPage} />}
    >
      <LiveTable
        columns={columns}
        rows={query.data?.data}
        rowKey={(s) => s.id}
        loading={query.isLoading}
        error={query.error}
        onRetry={() => void query.refetch()}
        onRowClick={setSelected}
        empty={
          <EmptyNote title="No payouts">
            {payouts.schedule === "manual"
              ? "Your collections stay in your balance until you withdraw them."
              : "Your first payout is sent the business day after your first successful payment."}
          </EmptyNote>
        }
      />

      <DetailSheet
        open={selected !== null}
        onOpenChange={(o) => !o && setSelected(null)}
        title={selected ? money(selected.net, selected.currency) : ""}
        subtitle={selected?.id}
        rows={
          selected
            ? [
                ["Status", <StatusBadge key="s" status={selected.status} />],
                ...(selected.failure_reason
                  ? ([["Why it failed", selected.failure_reason]] as [string, string][])
                  : []),
                ["Type", selected.kind === "withdrawal" ? "Withdrawal" : "Settlement"],
                ...(selected.kind === "withdrawal"
                  ? ([["Requested on", selected.period ? shortDate(selected.period) : "—"]] as [
                      string,
                      string,
                    ][])
                  : ([
                      ["For payments on", selected.period ? shortDate(selected.period) : "—"],
                      ["Total collected", money(selected.gross, selected.currency)],
                      ["Fees", money(selected.fees, selected.currency)],
                      [
                        "Already paid out",
                        selected.deductions
                          ? `− ${money(selected.deductions, selected.currency)}`
                          : money(0, selected.currency),
                      ],
                    ] as [string, string][])),
                ["Paid out", money(selected.net, selected.currency)],
                ["Paid to", selected.destination ?? "—"],
                ["Reference", selected.reference ?? "—"],
                ["Completed", selected.settled_at ? shortDate(selected.settled_at) : "—"],
              ]
            : []
        }
      >
        {selected && selected.kind === "settlement" && selected.deductions > 0 ? (
          <p className="rounded-[8px] bg-lv-soft px-[12px] py-[10px] text-[13px] text-lv-body">
            &ldquo;Already paid out&rdquo; is refunds, transfers and withdrawals that came out of
            your balance after these payments arrived.
          </p>
        ) : null}
      </DetailSheet>

      <FormDialog
        open={withdrawing}
        onOpenChange={setWithdrawing}
        title="Withdraw"
        description={
          available === undefined ? undefined : `Available to withdraw: ${money(available)}`
        }
        fields={[
          {
            id: "account",
            label: "Pay to",
            type: "select",
            placeholder: accounts.length ? "Choose an account" : "Add a payout account first",
            options: accounts.map((a) => ({
              value: a.id,
              label: `${describeAccount(a)} · ${a.name}${a.primary ? " (primary)" : ""}`,
            })),
          },
          { id: "amount", label: "Amount (KES)", type: "money", placeholder: "5000" },
        ]}
        initial={{ account: accounts.find((a) => a.primary)?.id ?? "" }}
        submitLabel="Withdraw"
        onSubmit={async (v) => {
          const account = accounts.find((a) => a.id === v["account"]);
          if (!account) throw new Error("Add a payout account in payout settings first.");
          const amount = toMinor(v["amount"]);
          if (!(amount >= 100)) throw new Error("The amount must be at least KES 1.00.");
          if (available !== undefined && amount > available) {
            throw new Error(`That's more than your available balance of ${money(available)}.`);
          }
          const { data } = await liveApi.withdraw({
            amount,
            currency: "KES",
            payout_account: account.id,
          });
          void queryClient.invalidateQueries({ queryKey: ["live", "settlements"] });
          void queryClient.invalidateQueries({ queryKey: ["live", "balance"] });
          toast.success(
            data.status === "settled"
              ? `${money(amount)} sent to ${describeAccount(account)}`
              : `${money(amount)} to ${describeAccount(account)} is on its way`,
          );
        }}
      />
    </LivePage>
  );
}
