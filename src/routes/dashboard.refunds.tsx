import { createFileRoute } from "@tanstack/react-router";
import { TriangleAlert } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/app/Button";
import { DataTable, type Column } from "@/components/app/DataTable";
import { NewItemDialog } from "@/components/app/NewItemDialog";
import { Card, DetailRow, Page } from "@/components/app/PageHeader";
import { StatusPill, StatusText, statusLabel } from "@/components/app/StatusPill";
import {
  Caret,
  FilterMenu,
  MenuButton,
  SearchField,
  ToolbarDivider,
} from "@/components/app/Toolbar";
import { formatMoney, refunds as seed } from "@/lib/mock";
import { dateTime, shortDate } from "@/lib/format";
import { downloadCsv, toast } from "@/lib/actions";

export const Route = createFileRoute("/dashboard/refunds")({
  head: () => ({
    meta: [
      { title: "Refunds — TrioPay" },
      {
        name: "description",
        content: "Full and partial refunds to M-Pesa, Airtel Money and cards, and their status.",
      },
      { property: "og:title", content: "Refunds — TrioPay" },
      { property: "og:description", content: "Track and retry refunds to your customers." },
    ],
  }),
  component: Refunds,
});

type Refund = (typeof seed)[number];

const STATUS_FILTER = [
  { value: "", label: "All refunds" },
  { value: "PROCESSED", label: "Processed" },
  { value: "PENDING", label: "Pending" },
  { value: "NEEDS_ATTENTION", label: "Needs attention" },
];

function RefundDetail({
  refund: r,
  onBack,
  onRetry,
}: {
  refund: Refund;
  onBack: () => void;
  onRetry: () => void;
}) {
  return (
    <Page title="Refunds" crumbs={[{ label: "Refunds", onClick: onBack }, { label: r.id }]}>
      <Card className="max-w-[720px]">
        <div className="flex items-start justify-between gap-4 pb-[24px]">
          <div>
            <p className="text-[15px] text-dash-muted">Refund amount</p>
            <p className="numeric mt-[6px] text-[26px] text-dash-text">{formatMoney(r.amount)}</p>
          </div>
          <StatusPill status={r.status} />
        </div>
        {r.issue ? (
          <p className="mb-[16px] rounded-[4px] border border-dash-red/40 bg-[#fff6f6] px-[14px] py-[12px] text-[14px] text-dash-red">
            {r.issue}
          </p>
        ) : null}
        <div className="border-t border-dash-line">
          <DetailRow label="RRN" value={r.rrn ?? "—"} {...(r.rrn ? { copy: r.rrn } : {})} />
          <DetailRow label="Transaction reference" value={r.payment} copy={r.payment} />
          <DetailRow label="Transaction amount" value={formatMoney(r.transactionAmount)} />
          <DetailRow label="Refund type" value={statusLabel(r.type)} />
          <DetailRow label="Refund created at" value={dateTime(r.created)} />
          <DetailRow label="Refunded at" value={r.refundedAt ? dateTime(r.refundedAt) : "—"} />
          <DetailRow label="Refund initiated by" value={r.initiatedBy} />
          <DetailRow label="Refund channel" value={r.channel} />
          <DetailRow label="Customer note" value={r.customerNote} />
          <DetailRow label="Merchant note" value={r.merchantNote} />
        </div>
        {r.status === "NEEDS_ATTENTION" ? (
          <div className="flex justify-center pt-[24px]">
            <Button variant="danger" onClick={onRetry}>
              Retry refund
            </Button>
          </div>
        ) : null}
      </Card>
    </Page>
  );
}

function Refunds() {
  const [rows, setRows] = useState(seed);
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({ status: "" });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [retrying, setRetrying] = useState<Refund | null>(null);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter(
      (r) =>
        (!filters["status"] || r.status === filters["status"]) &&
        (!q || `${r.id} ${r.rrn ?? ""} ${r.payment}`.toLowerCase().includes(q)),
    );
  }, [rows, query, filters]);

  const attention = rows.filter((r) => r.status === "NEEDS_ATTENTION");

  const columns: Column<Refund>[] = [
    {
      key: "amount",
      header: "Refund Amount",
      cell: (r) => <span className="numeric font-semibold">{formatMoney(r.amount)}</span>,
    },
    { key: "name", header: "Customer Name", cell: (r) => r.customer },
    { key: "email", header: "Customer Email", cell: (r) => r.email },
    { key: "status", header: "Status", cell: (r) => <StatusText status={r.status} /> },
    {
      key: "on",
      header: "Refunded On",
      cell: (r) =>
        r.status === "NEEDS_ATTENTION" ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              setRetrying(r);
            }}
            className="font-medium text-dash-blue hover:underline"
          >
            Retry refund
          </button>
        ) : r.refundedAt ? (
          shortDate(r.refundedAt)
        ) : (
          <span className="text-dash-faint">—</span>
        ),
    },
  ];

  const selected = rows.find((r) => r.id === selectedId);
  if (selected) {
    return (
      <>
        <RefundDetail
          refund={selected}
          onBack={() => setSelectedId(null)}
          onRetry={() => setRetrying(selected)}
        />
        <RetryDialog refund={retrying} onClose={() => setRetrying(null)} onDone={markRetried} />
      </>
    );
  }

  function markRetried(r: Refund) {
    setRows((prev) =>
      prev.map((x) => (x.id === r.id ? { ...x, status: "PENDING", issue: null } : x)),
    );
  }

  const exportCsv = (list: Refund[]) =>
    downloadCsv(
      "refunds.csv",
      ["Refund", "Transaction", "Customer", "Email", "Type", "Status", "Amount (KES)", "Created"],
      list.map((r) => [
        r.id,
        r.payment,
        r.customer,
        r.email,
        r.type,
        r.status,
        (r.amount / 100).toFixed(2),
        r.created,
      ]),
    );

  return (
    <Page
      title="Refunds"
      count={visible.length}
      help="Refunds you or TrioPay started. M-Pesa and Airtel Money refunds land in minutes; card refunds take 5–10 business days."
      filters={
        <>
          <FilterMenu
            fields={[{ id: "status", label: "Status", options: STATUS_FILTER }]}
            values={filters}
            onApply={setFilters}
          />
          <ToolbarDivider />
          <SearchField
            value={query}
            onChange={setQuery}
            placeholder="Search bank reference or refund id"
            className="sm:w-[300px]"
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
            { label: "Export this view", onSelect: () => exportCsv(visible) },
            { label: "Export all refunds", onSelect: () => exportCsv(rows) },
          ]}
        />
      }
    >
      {attention.length > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[4px] border border-dash-red/50 bg-[#fff8f8] px-[20px] py-[18px]">
          <p className="flex items-center gap-[12px] text-[15px] text-dash-red">
            <TriangleAlert size={22} strokeWidth={1.6} aria-hidden />
            {attention.length} refund{attention.length === 1 ? " needs" : "s need"} your attention
          </p>
          <button
            onClick={() => setFilters({ status: "NEEDS_ATTENTION" })}
            className="text-[15px] font-medium text-dash-red hover:underline"
          >
            Review refunds
          </button>
        </div>
      ) : null}

      <DataTable
        columns={columns}
        rows={visible}
        caption="Refunds"
        status={(r) => r.status}
        onRowClick={(r) => setSelectedId(r.id)}
        pageSize={10}
        noun="refunds"
        emptyTitle="No refunds"
        emptyDescription="Refunds you start from a transaction will appear here."
      />

      <RetryDialog refund={retrying} onClose={() => setRetrying(null)} onDone={markRetried} />
    </Page>
  );
}

/** Paystack's "Retry Refund": send a stuck refund to a bank account instead. */
function RetryDialog({
  refund,
  onClose,
  onDone,
}: {
  refund: Refund | null;
  onClose: () => void;
  onDone: (r: Refund) => void;
}) {
  return (
    <NewItemDialog
      key={refund?.id ?? "none"}
      open={refund !== null}
      onOpenChange={(o) => (o ? null : onClose())}
      title="Retry Refund"
      description={
        refund
          ? `Send ${formatMoney(refund.amount)} to ${refund.customer}'s bank account instead.`
          : undefined
      }
      fields={[
        {
          id: "bank",
          label: "Customer's bank",
          placeholder: "-- Choose a Bank --",
          options: [
            "Equity Bank Kenya",
            "KCB Bank Kenya",
            "Co-operative Bank of Kenya",
            "NCBA Bank Kenya",
            "Absa Bank Kenya",
            "Stanbic Bank Kenya",
          ].map((b) => ({ value: b, label: b })),
        },
        { id: "account", label: "Customer's account number", placeholder: "0123456789" },
        { id: "name", label: "Customer's name", placeholder: refund?.customer ?? "" },
      ]}
      submitLabel="Confirm"
      onSubmit={(v) => {
        if (!refund) return false;
        onDone(refund);
        toast.success(`Refund ${refund.id} retried to ${v["bank"]}`);
        return true;
      }}
    />
  );
}
