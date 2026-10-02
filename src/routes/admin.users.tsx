import { useQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ExportCsvButton } from "@/components/app/admin/AdminUi";
import { Button, ButtonLink } from "@/components/app/Button";
import { DataTable, type Column } from "@/components/app/DataTable";
import { Avatar, Card, DetailRow, Page } from "@/components/app/PageHeader";
import { StatusText } from "@/components/app/StatusPill";
import { FilterMenu, SearchField, ToolbarDivider } from "@/components/app/Toolbar";
import { adminApi, type AdminUser } from "@/lib/api";
import { shortDate } from "@/lib/format";

const FILTER_OPTIONS = [
  { value: "", label: "Everyone" },
  { value: "operators", label: "Platform operators" },
  { value: "no_two_factor", label: "Without 2FA" },
];

const isFilter = (f: unknown): f is string =>
  typeof f === "string" && f !== "" && FILTER_OPTIONS.some((o) => o.value === f);

/** The access filter lives in the URL, so Settings can link straight to the operators. */
export const Route = createFileRoute("/admin/users")({
  validateSearch: (search: Record<string, unknown>): { filter?: string } =>
    isFilter(search["filter"]) ? { filter: search["filter"] } : {},
  component: AdminUsersPage,
});

/** AdminUser with the string id DataTable keys rows by. */
type UserRow = Omit<AdminUser, "id"> & { id: string };

const columns: Column<UserRow>[] = [
  { key: "name", header: "User", cell: (r) => r.name },
  { key: "email", header: "Email", cell: (r) => r.email },
  { key: "merchant", header: "Merchant", cell: (r) => r.merchant?.trading_name ?? "—" },
  { key: "role", header: "Role", cell: (r) => <span className="capitalize">{r.role}</span> },
  {
    key: "access",
    header: "Access",
    cell: (r) => (r.is_platform_admin ? "Operator" : "Merchant"),
  },
  {
    key: "twofa",
    header: "2FA",
    cell: (r) => <StatusText status={r.two_factor_enabled ? "ACTIVE" : "ATTENTION"} />,
  },
  { key: "joined", header: "Joined", cell: (r) => shortDate(r.created_at) },
];

function AdminUsersPage() {
  const navigate = useNavigate({ from: Route.fullPath });
  const { filter = "" } = Route.useSearch();
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin", "users", query, filter, page],
    queryFn: () => adminApi.users({ search: query, filter, page }),
  });

  // DataTable keys rows by a string id; the API's numeric id is unique enough.
  const rows = (data?.data ?? []).map((u) => ({ ...u, id: String(u.id) }));
  const selected = rows.find((u) => u.id === selectedId);

  if (selected) {
    return (
      <Page
        title="Users"
        crumbs={[{ label: "Users", onClick: () => setSelectedId(null) }, { label: selected.name }]}
      >
        <Card className="max-w-[720px]">
          <div className="flex items-center gap-[16px] pb-[24px]">
            <Avatar name={selected.name} size={52} />
            <div>
              <p className="text-[18px] font-medium text-dash-text">{selected.name}</p>
              <p className="text-[14px] text-dash-muted">
                {selected.is_platform_admin
                  ? "Platform operator"
                  : (selected.merchant?.trading_name ?? "No merchant")}
              </p>
            </div>
          </div>
          <div className="border-t border-dash-line">
            <DetailRow label="Email" value={selected.email} copy={selected.email} />
            <DetailRow label="Role" value={selected.role} />
            <DetailRow
              label="Access"
              value={
                selected.is_platform_admin ? "Every merchant on the gateway" : "Their merchant only"
              }
            />
            <DetailRow
              label="Two-factor"
              value={selected.two_factor_enabled ? "Enabled" : "Not enabled"}
            />
            <DetailRow label="Merchant" value={selected.merchant?.trading_name ?? "—"} />
            <DetailRow label="Merchant ID" value={selected.merchant?.id ?? "—"} />
            <DetailRow label="Joined" value={shortDate(selected.created_at)} />
          </div>
          {selected.merchant ? (
            <div className="flex justify-end pt-[24px]">
              <ButtonLink
                to="/admin/merchants/$id"
                params={{ id: selected.merchant.id }}
                variant="secondary"
              >
                View their merchant
              </ButtonLink>
            </div>
          ) : null}
        </Card>
      </Page>
    );
  }

  return (
    <Page
      title="Users"
      count={data?.meta.total ?? 0}
      help="Everyone with an account, across every merchant on the gateway."
      filters={
        <>
          <FilterMenu
            fields={[{ id: "access", label: "Access", options: FILTER_OPTIONS }]}
            values={{ access: filter }}
            onApply={(next) => {
              const f = next["access"];
              void navigate({ search: isFilter(f) ? { filter: f } : {}, replace: true });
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
            placeholder="Search by name or email"
          />
        </>
      }
      actions={
        <ExportCsvButton
          filename="users.csv"
          headers={["Name", "Email", "Role", "Operator", "Two-factor", "Merchant"]}
          fetchPage={(p, perPage) =>
            adminApi.users({ search: query, filter, page: p, per_page: perPage })
          }
          toRow={(u) => [
            u.name,
            u.email,
            u.role,
            u.is_platform_admin ? "yes" : "no",
            u.two_factor_enabled ? "yes" : "no",
            u.merchant?.trading_name ?? "",
          ]}
        />
      }
    >
      <DataTable
        columns={columns}
        rows={rows}
        loading={isLoading}
        onRowClick={(r) => setSelectedId(r.id)}
        emptyTitle={error ? "Could not load users" : "No users match that search"}
        emptyDescription={
          error
            ? "Check the API is reachable, then reload."
            : "Try a different name, email or access filter."
        }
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
