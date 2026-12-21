import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  EmptyNote,
  LivePage,
  LiveTable,
  Pager,
  StatusBadge,
  TextLink,
  useLiveQuery,
  type LiveColumn,
} from "@/components/app/live/ui";
import { liveApi, type LiveSubscriber } from "@/lib/live-api";
import { shortDate } from "@/lib/format";

export const Route = createFileRoute("/v2/subscribers")({
  head: () => ({ meta: [{ title: "Subscribers — ICOLINK" }] }),
  component: SubscribersPage,
});

function SubscribersPage() {
  const [page, setPage] = useState(1);
  const query = useLiveQuery(["subscribers", page], () =>
    liveApi.subscribers({ page, per_page: 20 }),
  );

  const columns: LiveColumn<LiveSubscriber>[] = [
    {
      key: "customer",
      header: "Customer",
      cell: (s) => <span className="font-medium text-lv-text">{s.email ?? s.customer ?? "—"}</span>,
    },
    { key: "plan", header: "Plan", cell: (s) => s.plan ?? "—" },
    { key: "status", header: "Status", cell: (s) => <StatusBadge status={s.status} /> },
    {
      key: "next",
      header: "Next charge",
      align: "right",
      cell: (s) => (
        <span className="text-lv-muted">{s.nextBilling ? shortDate(s.nextBilling) : "—"}</span>
      ),
    },
  ];

  return (
    <LivePage
      title="Subscribers"
      description="Clients subscribed to one of your internet plans."
      footer={<Pager meta={query.data?.meta} onPage={setPage} />}
    >
      <LiveTable
        columns={columns}
        rows={query.data?.data}
        rowKey={(s) => s.id}
        loading={query.isLoading}
        error={query.error}
        onRetry={() => void query.refetch()}
        empty={
          <EmptyNote title="No subscribers">
            <>
              Clients appear here once they subscribe to one of your{" "}
              <TextLink to="/v2/plans">plans</TextLink>.
            </>
          </EmptyNote>
        }
      />
    </LivePage>
  );
}
