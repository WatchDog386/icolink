import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  AdminPageHeader,
  FilterChips,
  SearchBox,
  TableCard,
  tdCls,
  thCls,
  when,
} from "@/components/app/admin/AdminUi";
import { adminApi } from "@/lib/api";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/audit")({
  component: AdminAuditPage,
});

const SCOPES = [
  { value: "", label: "Everything" },
  { value: "operators", label: "Operator actions" },
];

function AdminAuditPage() {
  const [search, setSearch] = useState("");
  const [scope, setScope] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin", "audit", search, scope, page],
    queryFn: () => adminApi.audit({ search, operators_only: scope === "operators", page }),
  });

  return (
    <div className="mx-auto max-w-[1280px] px-[16px] py-[26px] sm:px-[26px]">
      <AdminPageHeader
        title="Audit trail"
        lead="Who did what, across the platform. Operator actions are marked."
      />

      <div className="mt-[20px] flex flex-wrap items-center gap-[10px]">
        <SearchBox
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Actor, action or resource"
        />
        <FilterChips
          options={SCOPES}
          value={scope}
          onChange={(v) => {
            setScope(v);
            setPage(1);
          }}
        />
      </div>

      <TableCard
        isLoading={isLoading}
        error={error}
        isEmpty={!data || data.data.length === 0}
        emptyText="Nothing recorded yet."
        meta={data?.meta}
        page={page}
        onPage={setPage}
      >
        <thead>
          <tr>
            <th className={thCls}>When</th>
            <th className={thCls}>Actor</th>
            <th className={thCls}>Action</th>
            <th className={thCls}>Resource</th>
            <th className={thCls}>Merchant</th>
            <th className={thCls}>IP</th>
          </tr>
        </thead>
        <tbody>
          {data?.data.map((entry) => (
            <tr key={entry.id} className={entry.is_operator_action ? "bg-dash-action/[0.04]" : ""}>
              <td className={cn(tdCls, "whitespace-nowrap text-dash-muted")}>
                {when(entry.created_at)}
              </td>
              <td className={cn(tdCls, "font-medium text-dash-text")}>
                {entry.actor}
                {entry.is_operator_action ? (
                  <span className="ml-[7px] rounded-full bg-dash-action/12 px-[7px] py-[2px] text-[11px] font-bold uppercase tracking-[0.06em] text-dash-action">
                    Operator
                  </span>
                ) : null}
              </td>
              <td className={cn(tdCls, "numeric text-dash-text")}>{entry.action}</td>
              <td className={cn(tdCls, "numeric text-dash-muted")}>{entry.resource ?? "—"}</td>
              <td className={cn(tdCls, "text-dash-text")}>{entry.merchant?.trading_name ?? "—"}</td>
              <td className={cn(tdCls, "numeric text-dash-muted")}>{entry.ip ?? "—"}</td>
            </tr>
          ))}
        </tbody>
      </TableCard>
    </div>
  );
}
