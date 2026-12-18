import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  ChipSelect,
  EmptyNote,
  LivePage,
  LiveTable,
  Pager,
  StatusBadge,
  money,
  useLiveQuery,
  type LiveColumn,
} from "@/components/app/live/ui";
import { liveApi, type BalanceEntry } from "@/lib/live-api";
import { dateTime } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/v2/balance/history")({
  head: () => ({ meta: [{ title: "Balance history — ICOLINK" }] }),
  component: BalanceHistoryPage,
});

const CURRENCIES = [
  { value: "KES", label: "KES" },
  { value: "USD", label: "USD" },
];

function BalanceHistoryPage() {
  const [currency, setCurrency] = useState("KES");
  const [page, setPage] = useState(1);
  const query = useLiveQuery(["balance", currency, page], () =>
    liveApi.balanceHistory({ currency, page }),
  );

  const columns: LiveColumn<BalanceEntry>[] = [
    {
      key: "amount",
      header: "Amount",
      cell: (e) => (
        <span
          className={cn(
            "numeric font-medium",
            e.type === "credit" ? "text-lv-green" : "text-lv-text",
          )}
        >
          {e.type === "credit" ? "+" : "−"}
          {money(e.amount, currency)}
        </span>
      ),
    },
    {
      key: "type",
      header: "Type",
      cell: (e) => (
        <StatusBadge
          status={e.type === "credit" ? "success" : "pending"}
          label={e.type === "credit" ? "Credit" : "Debit"}
        />
      ),
    },
    {
      key: "narration",
      header: "Description",
      cell: (e) => <span className="block max-w-[320px] truncate">{e.narration ?? "—"}</span>,
      wide: true,
    },
    {
      key: "after",
      header: "Balance after",
      align: "right",
      cell: (e) => <span className="numeric">{money(e.balance_after, currency)}</span>,
    },
    {
      key: "date",
      header: "Date",
      align: "right",
      cell: (e) => (
        <span className="whitespace-nowrap text-lv-muted">
          {e.created_at ? dateTime(e.created_at) : "—"}
        </span>
      ),
      wide: true,
    },
  ];

  return (
    <LivePage
      title="Balance history"
      description={
        query.data ? (
          <>
            Available balance:{" "}
            <span className="numeric font-medium text-lv-text">
              {money(query.data.balance, currency)}
            </span>
          </>
        ) : (
          "Every movement on your balance, read from the ledger."
        )
      }
      toolbar={
        <ChipSelect
          label="Currency"
          value={currency}
          onChange={(v) => {
            setCurrency(v);
            setPage(1);
          }}
          options={CURRENCIES}
        />
      }
      footer={<Pager meta={query.data?.meta} onPage={setPage} />}
    >
      <LiveTable
        columns={columns}
        rows={query.data?.data}
        rowKey={(e) => e.id}
        loading={query.isLoading}
        error={query.error}
        onRetry={() => void query.refetch()}
        empty={
          <EmptyNote title="No balance movements">
            There are no {currency} movements yet. Successful payments are credited here, less fees.
          </EmptyNote>
        }
      />
    </LivePage>
  );
}
