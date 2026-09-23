import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/app/Button";
import { DataTable, type Column } from "@/components/app/DataTable";
import { Page } from "@/components/app/PageHeader";
import { TypePill } from "@/components/app/StatusPill";
import {
  Caret,
  FilterChip,
  FilterChips,
  FilterMenu,
  MenuButton,
  SearchField,
  ToolbarDivider,
  ToolbarSelect,
} from "@/components/app/Toolbar";
import { TransactionDetail } from "@/components/app/TransactionDetail";
import {
  channelLabel,
  customerName,
  formatMoney,
  payments,
  subaccounts,
  type Payment,
} from "@/lib/mock";
import { longDateTime } from "@/lib/format";
import { downloadCsv, toast } from "@/lib/actions";

/** Paystack's status values, as they appear in its ?status= query. */
const STATUSES = {
  success: { label: "Successful", match: ["SUCCESS"] },
  failed: { label: "Failed", match: ["FAILED"] },
  abandoned: { label: "Abandoned", match: ["EXPIRED", "CANCELLED", "CREATED"] },
  pending: { label: "Pending", match: ["PENDING", "PROCESSING"] },
  reversed: { label: "Reversed", match: ["REFUNDED", "PARTIALLY_REFUNDED"] },
} as const;
type StatusKey = keyof typeof STATUSES;
const isStatus = (s: unknown): s is StatusKey => typeof s === "string" && s in STATUSES;

export const Route = createFileRoute("/dashboard/transactions")({
  validateSearch: (search: Record<string, unknown>): { status?: StatusKey } =>
    isStatus(search["status"]) ? { status: search["status"] } : {},
  head: () => ({
    meta: [
      { title: "Transactions — TrioPay" },
      {
        name: "description",
        content:
          "Every payment attempt on your business: successful, failed, abandoned and reversed.",
      },
      { property: "og:title", content: "Transactions — TrioPay" },
      {
        property: "og:description",
        content: "Payment history for Kenyan merchants accepting M-Pesa, Airtel Money and cards.",
      },
    ],
  }),
  component: Transactions,
});

/** A payment's dot: abandoned attempts are grey, not red, as on Paystack. */
function dotStatus(p: Payment) {
  if (p.status === "EXPIRED" || p.status === "CANCELLED" || p.status === "CREATED") {
    return "ABANDONED";
  }
  return p.status;
}

// Fixture payments carry no account, so spread them across the main account
// and two subaccounts to give "All Accounts" something to filter.
const ACCOUNT_OF = new Map(
  payments.map((p, i) => [p.id, ["main", "sub_001", "main", "sub_002"][i % 4]!]),
);

const PERIODS = [
  { value: "all", label: "All Time" },
  { value: "today", label: "Today" },
  { value: "7d", label: "Last 7 Days" },
  { value: "30d", label: "Last 30 Days" },
] as const;
type Period = (typeof PERIODS)[number]["value"];

const CHANNELS = [
  { value: "", label: "All channels" },
  { value: "mpesa", label: "M-Pesa" },
  { value: "airtel", label: "Airtel Money" },
  { value: "card", label: "Card" },
];

const columns: Column<Payment>[] = [
  {
    key: "amount",
    header: "Amount",
    cell: (r) => <span className="numeric font-semibold">{formatMoney(r.amount)}</span>,
  },
  { key: "customer", header: "Customer", cell: (r) => customerName(r.customer) },
  { key: "reference", header: "Reference", cell: (r) => r.reference },
  {
    key: "channel",
    header: "Channel",
    cell: (r) => <TypePill>{channelLabel(r.provider)}</TypePill>,
  },
  { key: "date", header: "Date", cell: (r) => longDateTime(r.created_at) },
];

function Transactions() {
  const { status } = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const [account, setAccount] = useState("all");
  const [period, setPeriod] = useState<Period>("all");
  const [channel, setChannel] = useState("");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const setStatus = (s: string) =>
    void navigate({ search: isStatus(s) ? { status: s } : {}, replace: true });

  // The ⌘K palette opens a payment by leaving its id in sessionStorage.
  useEffect(() => {
    try {
      const id = sessionStorage.getItem("pf:open-payment");
      if (id) {
        sessionStorage.removeItem("pf:open-payment");
        if (payments.some((p) => p.id === id)) setSelectedId(id);
      }
    } catch {
      /* storage unavailable */
    }
  }, []);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const now = Math.max(...payments.map((p) => new Date(p.created_at).getTime()));
    const windowMs =
      period === "today" ? 864e5 : period === "7d" ? 7 * 864e5 : period === "30d" ? 30 * 864e5 : 0;
    return payments.filter((p) => {
      if (windowMs && now - new Date(p.created_at).getTime() >= windowMs) return false;
      if (account !== "all" && ACCOUNT_OF.get(p.id) !== account) return false;
      if (status && !(STATUSES[status].match as readonly string[]).includes(p.status)) return false;
      if (channel && p.provider !== channel) return false;
      if (q && ![p.reference, p.id, p.provider_reference ?? ""].join(" ").toLowerCase().includes(q))
        return false;
      return true;
    });
  }, [query, status, channel, period, account]);

  const selectedIndex = payments.findIndex((p) => p.id === selectedId);
  const selected = selectedIndex >= 0 ? payments[selectedIndex] : undefined;
  if (selected) {
    return (
      <TransactionDetail
        key={selected.id}
        payment={selected}
        index={selectedIndex}
        onBack={() => setSelectedId(null)}
      />
    );
  }

  const exportCsv = (list: Payment[], filename: string) => {
    if (list.length === 0) {
      toast.error("There are no transactions to export in this view");
      return;
    }
    downloadCsv(
      filename,
      ["Reference", "Customer", "Email", "Channel", "Status", "Amount (KES)", "Fees (KES)", "Date"],
      list.map((p) => [
        p.reference,
        customerName(p.customer),
        p.customer,
        channelLabel(p.provider),
        p.status,
        (p.amount / 100).toFixed(2),
        (p.fee_amount / 100).toFixed(2),
        p.created_at,
      ]),
    );
  };

  const clearAll = () => {
    setQuery("");
    setChannel("");
    setPeriod("all");
    setAccount("all");
    setStatus("");
  };

  return (
    <Page
      title="Transactions"
      count={rows.length}
      help="Every payment attempt on your business. Select a transaction for its timeline, refunds and disputes."
      filters={
        <>
          <ToolbarSelect
            label="Account"
            value={account}
            onChange={setAccount}
            options={[
              { value: "all", label: "All Accounts" },
              { value: "main", label: "Duka Fresh (main)" },
              ...subaccounts.slice(0, 2).map((s) => ({ value: s.id, label: s.name })),
            ]}
          />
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
                  { value: "", label: "All statuses" },
                  ...Object.entries(STATUSES).map(([value, s]) => ({ value, label: s.label })),
                ],
              },
              { id: "channel", label: "Channel", options: CHANNELS },
            ]}
            values={{ status: status ?? "", channel }}
            onApply={(v) => {
              setStatus(v["status"] ?? "");
              setChannel(v["channel"] ?? "");
            }}
          />
          <ToolbarDivider />
          <SearchField
            value={query}
            onChange={setQuery}
            placeholder="Search reference"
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
            { label: "Export this view", onSelect: () => exportCsv(rows, "transactions.csv") },
            {
              label: "Export all transactions",
              onSelect: () => exportCsv(payments, "transactions_all.csv"),
            },
          ]}
        />
      }
    >
      {status || channel ? (
        <FilterChips>
          {status ? (
            <FilterChip label={`Status: ${STATUSES[status].label}`} onClear={() => setStatus("")} />
          ) : null}
          {channel ? (
            <FilterChip
              label={`Channel: ${CHANNELS.find((c) => c.value === channel)?.label}`}
              onClear={() => setChannel("")}
            />
          ) : null}
        </FilterChips>
      ) : null}

      <DataTable
        columns={columns}
        rows={rows}
        caption="Transactions"
        status={dotStatus}
        onRowClick={(p) => setSelectedId(p.id)}
        pageSize={10}
        noun="transactions"
        minWidth={860}
        emptyTitle="No transactions found"
        emptyDescription="Try another date range or clear your filters to see more transactions."
        emptyAction={
          <Button variant="secondary" onClick={clearAll}>
            Clear filters
          </Button>
        }
      />
    </Page>
  );
}
