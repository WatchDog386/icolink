import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  EmptyNote,
  LivePage,
  LiveTable,
  Pager,
  SearchBox,
  humanize,
  noResults,
  useLiveQuery,
  type LiveColumn,
} from "@/components/app/live/ui";
import { liveApi, type LiveAuditLog } from "@/lib/live-api";

export const Route = createFileRoute("/v2/audit-logs")({
  head: () => ({ meta: [{ title: "Audit logs — ICOLINK" }] }),
  component: AuditLogsPage,
});

function AuditLogsPage() {
  const [page, setPage] = useState(1);
  const [action, setAction] = useState("");
  const params = { page, per_page: 25, action };
  const query = useLiveQuery(["audit-logs", params], () => liveApi.auditLogs(params));

  const columns: LiveColumn<LiveAuditLog>[] = [
    {
      key: "action",
      header: "Event",
      cell: (l) => <span className="font-medium text-lv-text">{humanize(l.action)}</span>,
    },
    {
      key: "actor",
      header: "By",
      cell: (l) => <span className="block max-w-[220px] truncate">{l.actor}</span>,
    },
    {
      key: "resource",
      header: "On",
      cell: (l) => <span className="font-mono text-[12px] text-lv-muted">{l.resource ?? "—"}</span>,
      wide: true,
    },
    {
      key: "ip",
      header: "IP address",
      cell: (l) => <span className="numeric text-lv-muted">{l.ip ?? "—"}</span>,
      wide: true,
    },
    {
      key: "at",
      header: "When",
      align: "right",
      cell: (l) => <span className="whitespace-nowrap text-lv-muted">{l.at ?? "—"}</span>,
    },
  ];

  return (
    <LivePage
      title="Audit logs"
      description="Who did what on this business: sign-ins, plan changes, subscriber updates and settings changes."
      toolbar={
        <SearchBox
          value={action}
          onChange={(v) => {
            setAction(v);
            setPage(1);
          }}
          placeholder="Filter by event, e.g. plan"
        />
      }
      footer={<Pager meta={query.data?.meta} onPage={setPage} />}
    >
      <LiveTable
        columns={columns}
        rows={query.data?.data}
        rowKey={(l) => l.id}
        loading={query.isLoading}
        error={query.error}
        onRetry={() => void query.refetch()}
        empty={
          action ? (
            <EmptyNote title="No events">{noResults("events")}</EmptyNote>
          ) : (
            <EmptyNote title="No activity">
              Changes made by you and your team are logged here.
            </EmptyNote>
          )
        }
      />
    </LivePage>
  );
}
