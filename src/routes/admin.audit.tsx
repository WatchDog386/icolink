import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ExportCsvButton, Pager, when } from "@/components/app/admin/AdminUi";
import { DataTable, type Column } from "@/components/app/DataTable";
import { Page } from "@/components/app/PageHeader";
import { TypePill } from "@/components/app/StatusPill";
import { FilterMenu, SearchField, ToolbarDivider } from "@/components/app/Toolbar";
import { adminApi, type AdminAuditEntry } from "@/lib/api";

export const Route = createFileRoute("/admin/audit")({
  component: AdminAuditPage,
});

const SCOPE_OPTIONS = [
  { value: "", label: "Everything" },
  { value: "operators", label: "Operator actions" },
];

/** AdminAuditEntry with the string id DataTable keys rows by. */
type EntryRow = Omit<AdminAuditEntry, "id"> & { id: string };

const columns: Column<EntryRow>[] = [
  {
    key: "when",
    header: "When",
    cell: (r) => <span className="whitespace-nowrap text-dash-muted">{when(r.created_at)}</span>,
  },
  {
    key: "actor",
    header: "Actor",
    cell: (r) => (
      <span className="inline-flex items-center gap-[8px]">
        <span className="font-medium">{r.actor}</span>
        {r.is_operator_action ? <TypePill>Operator</TypePill> : null}
      </span>
    ),
  },
  { key: "action", header: "Action", cell: (r) => <span className="numeric">{r.action}</span> },
  {
    key: "resource",
    header: "Resource",
    cell: (r) => <span className="numeric text-dash-muted">{r.resource ?? "—"}</span>,
  },
  { key: "merchant", header: "Merchant", cell: (r) => r.merchant?.trading_name ?? "—" },
  {
    key: "ip",
    header: "IP",
    cell: (r) => <span className="numeric text-dash-muted">{r.ip ?? "—"}</span>,
  },
];

function AdminAuditPage() {
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({ scope: "" });
  const [page, setPage] = useState(1);

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin", "audit", query, filters["scope"], page],
    queryFn: () =>
      adminApi.audit({ search: query, operators_only: filters["scope"] === "operators", page }),
  });

  const rows = (data?.data ?? []).map((e) => ({ ...e, id: String(e.id) }));

  return (
    <Page
      title="Audit trail"
      count={data?.meta.total ?? 0}
      help="Who did what, across the platform. Operator actions are marked."
      filters={
        <>
          <FilterMenu
            fields={[{ id: "scope", label: "Actions", options: SCOPE_OPTIONS }]}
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
            placeholder="Search by actor, action or resource"
          />
        </>
      }
      actions={
        <ExportCsvButton
          filename="audit-trail.csv"
          headers={["When", "Actor", "Operator", "Action", "Resource", "Merchant", "IP"]}
          fetchPage={(p, perPage) =>
            adminApi.audit({
              search: query,
              operators_only: filters["scope"] === "operators",
              page: p,
              per_page: perPage,
            })
          }
          toRow={(e) => [
            e.created_at,
            e.actor,
            e.is_operator_action ? "yes" : "no",
            e.action,
            e.resource ?? "",
            e.merchant?.trading_name ?? "",
            e.ip ?? "",
          ]}
        />
      }
    >
      <DataTable
        columns={columns}
        rows={rows}
        loading={isLoading}
        emptyTitle={error ? "Could not load the audit trail" : "Nothing recorded yet"}
        emptyDescription={
          error
            ? "Check the API is reachable, then reload."
            : "Try a different search, or show every action."
        }
      />
      <Pager meta={data?.meta} page={page} onPage={setPage} />
    </Page>
  );
}
