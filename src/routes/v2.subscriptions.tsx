import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  ChipSelect,
  EmptyNote,
  LivePage,
  LiveTable,
  noResults,
  Pager,
  StatusBadge,
  TextLink,
  useLiveQuery,
  type LiveColumn,
} from "@/components/app/live/ui";
import { liveApi, type LiveSubscription } from "@/lib/live-api";
import { shortDate } from "@/lib/format";

export const Route = createFileRoute("/v2/subscriptions")({
  head: () => ({ meta: [{ title: "Subscriptions — ICOLINK" }] }),
  component: SubscriptionsPage,
});

function SubscriptionsPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const query = useLiveQuery(["subscriptions", page], () =>
    liveApi.subscriptions({ page, per_page: 20 }),
  );
  // No status filter on this endpoint yet; narrow the page in hand.
  const rows = query.data?.data.filter((s) => !status || s.status.toLowerCase() === status);

  const columns: LiveColumn<LiveSubscription>[] = [
    {
      key: "customer",
      header: "Customer",
      cell: (s) => <span className="font-medium text-lv-text">{s.customer ?? "—"}</span>,
    },
    { key: "plan", header: "Plan", cell: (s) => s.plan ?? "—" },
    { key: "status", header: "Status", cell: (s) => <StatusBadge status={s.status} /> },
    {
      key: "renews",
      header: "Renews",
      cell: (s) => (
        <span className="text-lv-muted">
          {s.currentPeriodEnd ? shortDate(s.currentPeriodEnd) : "—"}
        </span>
      ),
      wide: true,
    },
    {
      key: "cancels",
      header: "Cancels on",
      align: "right",
      cell: (s) => (
        <span className="text-lv-muted">{s.cancelAt ? shortDate(s.cancelAt) : "—"}</span>
      ),
    },
    {
      key: "id",
      header: "Code",
      align: "right",
      cell: (s) => <span className="font-mono text-[12px] text-lv-muted">{s.id}</span>,
      wide: true,
    },
  ];

  return (
    <LivePage
      title="Subscriptions"
      description="Every subscription to your internet plans and when it next renews."
      toolbar={
        <ChipSelect
          label="Status"
          value={status}
          onChange={setStatus}
          options={[
            { value: "", label: "All" },
            { value: "active", label: "Active" },
            { value: "cancelled", label: "Cancelled" },
            { value: "past_due", label: "Past due" },
          ]}
        />
      }
      footer={<Pager meta={query.data?.meta} onPage={setPage} />}
    >
      <LiveTable
        columns={columns}
        rows={rows}
        rowKey={(s) => s.id}
        loading={query.isLoading}
        error={query.error}
        onRetry={() => void query.refetch()}
        empty={
          status ? (
            <EmptyNote title="No subscriptions">{noResults("subscriptions")}</EmptyNote>
          ) : (
            <EmptyNote title="No subscriptions">
              <>
                Start by creating a <TextLink to="/v2/plans">plan</TextLink> and sharing it with
                customers.
              </>
            </EmptyNote>
          )
        }
      />
    </LivePage>
  );
}
