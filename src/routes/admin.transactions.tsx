import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ExportCsvButton, kes, Pager, when } from "@/components/app/admin/AdminUi";
import { DataTable, type Column } from "@/components/app/DataTable";
import { Page } from "@/components/app/PageHeader";
import { StatusText } from "@/components/app/StatusPill";
import { FilterMenu, SearchField, ToolbarDivider } from "@/components/app/Toolbar";
import { adminApi, type AdminPayment } from "@/lib/api";

export const Route = createFileRoute("/admin/transactions")({
  component: AdminTransactionsPage,
});

const STATUS_OPTIONS = [
  { value: "", label: "All" },
  { value: "success", label: "Successful" },
  { value: "pending", label: "Pending" },
  { value: "failed", label: "Failed" },
];

const CHANNEL_OPTIONS = [
  { value: "", label: "Every channel" },
  { value: "mpesa", label: "M-Pesa" },
  { value: "airtel", label: "Airtel" },
  { value: "card", label: "Card" },
];

/** AdminPayment with the string id DataTable keys rows by. */
type PaymentRow = Omit<AdminPayment, "id"> & { id: string };

const columns: Column<PaymentRow>[] = [
  {
    key: "reference",
    header: "Reference",
    cell: (r) => <span className="numeric font-medium">{r.reference}</span>,
  },
  {
    key: "merchant",
    header: "Merchant",
    cell: (r) => (
      <>
        <span className="block">{r.merchant?.trading_name ?? "—"}</span>
        <span className="numeric block text-[12px] text-dash-muted">{r.merchant?.id ?? ""}</span>
      </>
    ),
  },
  {
    key: "channel",
    header: "Channel",
    cell: (r) => <span className="capitalize">{r.provider}</span>,
  },
  { key: "status", header: "Status", cell: (r) => <StatusText status={r.status.toUpperCase()} /> },
  {
    key: "amount",
    header: "Amount",
    align: "right",
    cell: (r) => (
      <span className="numeric">
        {r.currency} {kes(r.amount)}
      </span>
    ),
  },
  {
    key: "fee",
    header: "Fee",
    align: "right",
    cell: (r) => <span className="numeric font-semibold">{kes(r.fee_amount)}</span>,
  },
  {
    key: "when",
    header: "When",
    cell: (r) => <span className="whitespace-nowrap text-dash-muted">{when(r.created_at)}</span>,
  },
];

function AdminTransactionsPage() {
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({ status: "", provider: "" });
  const [page, setPage] = useState(1);

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin", "payments", query, filters["status"], filters["provider"], page],
    queryFn: () =>
      adminApi.payments({
        search: query,
        status: filters["status"] ?? "",
        provider: filters["provider"] ?? "",
        page,
      }),
  });

  const rows = (data?.data ?? []).map((p) => ({ ...p, id: String(p.id) }));

  return (
    <Page
      title="Transactions"
      count={data?.meta.total ?? 0}
      help="Every payment on the gateway, across every merchant."
      filters={
        <>
          <FilterMenu
            fields={[
              { id: "status", label: "Status", options: STATUS_OPTIONS },
              { id: "provider", label: "Channel", options: CHANNEL_OPTIONS },
            ]}
            values={filters}
            onApply={(next) => {
              setFilters(next);
              setPage(1);
            }}
          />
          <ToolbarDivider />
          <SearchField
            value={query}
            onChange={(v) => {
              setQuery(v);
              setPage(1);
            }}
            placeholder="Search by reference"
          />
        </>
      }
      actions={
        <ExportCsvButton
          filename="transactions.csv"
          headers={[
            "Reference",
            "Merchant",
            "Channel",
            "Status",
            "Currency",
            "Amount",
            "Fee",
            "When",
          ]}
          fetchPage={(p, perPage) =>
            adminApi.payments({
              search: query,
              status: filters["status"] ?? "",
              provider: filters["provider"] ?? "",
              page: p,
              per_page: perPage,
            })
          }
          toRow={(p) => [
            p.reference,
            p.merchant?.trading_name ?? "",
            p.provider,
            p.status,
            p.currency,
            p.amount / 100,
            p.fee_amount / 100,
            p.created_at,
          ]}
        />
      }
    >
      <DataTable
        columns={columns}
        rows={rows}
        loading={isLoading}
        emptyTitle={error ? "Could not load payments" : "No payments match those filters"}
        emptyDescription={
          error
            ? "Check the API is reachable, then reload."
            : "Try a different reference, status or channel."
        }
      />
      <Pager meta={data?.meta} page={page} onPage={setPage} />
    </Page>
  );
}
