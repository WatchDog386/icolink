import { useQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/app/Button";
import { DataTable, type Column } from "@/components/app/DataTable";
import { Page } from "@/components/app/PageHeader";
import { StatusText } from "@/components/app/StatusPill";
import { FilterMenu, SearchField, ToolbarDivider } from "@/components/app/Toolbar";
import { adminApi, type AdminMerchant } from "@/lib/api";
import { downloadCsv } from "@/lib/actions";
import { formatMoney } from "@/lib/mock";
import { shortDate } from "@/lib/format";

export const Route = createFileRoute("/admin/merchants/")({
  component: AdminMerchantsPage,
});

const STATUS_OPTIONS = [
  { value: "", label: "All merchants" },
  { value: "pending", label: "Pending review" },
  { value: "active", label: "Active" },
  { value: "suspended", label: "Suspended" },
  { value: "rejected", label: "Declined" },
];

/** The API's lowercase status, in the dashboard's uppercase vocabulary. */
const STATUS_MAP: Record<string, string> = {
  active: "ACTIVE",
  pending: "PENDING",
  suspended: "ATTENTION",
  rejected: "FAILED",
};

const columns: Column<AdminMerchant>[] = [
  { key: "name", header: "Merchant", cell: (r) => r.trading_name },
  { key: "id", header: "Merchant ID", cell: (r) => <span className="numeric">{r.id}</span> },
  { key: "email", header: "Email", cell: (r) => r.email ?? "—" },
  { key: "users", header: "Users", cell: (r) => r.users_count },
  {
    key: "volume",
    header: "Volume",
    cell: (r) => <span className="numeric font-semibold">{formatMoney(r.volume)}</span>,
  },
  {
    key: "fees",
    header: "Fees",
    cell: (r) => <span className="numeric font-semibold">{formatMoney(r.fees)}</span>,
  },
  { key: "joined", header: "Joined", cell: (r) => shortDate(r.created_at) },
  {
    key: "status",
    header: "Status",
    cell: (r) => (
      <StatusText
        status={STATUS_MAP[r.status] ?? "PENDING"}
        {...(r.status === "rejected" ? { label: "Declined" } : {})}
        {...(r.status === "suspended" ? { label: "Suspended" } : {})}
      />
    ),
  },
];

function AdminMerchantsPage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({ status: "" });
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "merchants", query, filters["status"], page],
    queryFn: () => adminApi.merchants({ search: query, status: filters["status"] ?? "", page }),
  });

  const rows = data?.data ?? [];

  return (
    <Page
      title="Merchants"
      count={data?.meta.total ?? 0}
      help="Every business on the gateway. Open one to read its application and decide."
      filters={
        <>
          <FilterMenu
            fields={[{ id: "status", label: "Status", options: STATUS_OPTIONS }]}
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
            placeholder="Search by name, email or ID"
          />
        </>
      }
      actions={
        <Button
          variant="primary"
          onClick={() =>
            downloadCsv(
              "merchants.csv",
              ["Merchant", "ID", "Email", "Status", "Users", "Volume", "Fees"],
              rows.map((m) => [
                m.trading_name,
                m.id,
                m.email ?? "",
                m.status,
                m.users_count,
                m.volume / 100,
                m.fees / 100,
              ]),
            )
          }
        >
          Export CSV
        </Button>
      }
    >
      <DataTable
        columns={columns}
        rows={rows}
        loading={isLoading}
        onRowClick={(m) => void navigate({ to: "/admin/merchants/$id", params: { id: m.id } })}
        emptyTitle="No merchants match that search"
        emptyDescription="Try a different name, email or status."
      />

      {data && data.meta.last_page > 1 ? (
        <div className="flex items-center justify-between px-[16px] py-[16px] text-[14px] text-dash-muted sm:px-[30px]">
          <span>
            Page {data.meta.current_page} of {data.meta.last_page}
          </span>
          <div className="flex gap-[8px]">
            <Button variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>
              Previous
            </Button>
            <Button
              variant="outline"
              disabled={page >= data.meta.last_page}
              onClick={() => setPage(page + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      ) : null}
    </Page>
  );
}
