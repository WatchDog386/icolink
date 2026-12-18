import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, RotateCw, Send } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/app/Button";
import { DataTable, type Column } from "@/components/app/DataTable";
import { NewItemDialog } from "@/components/app/NewItemDialog";
import { Page, SectionCard } from "@/components/app/PageHeader";
import { ApiNav, SettingsTabs } from "@/components/app/SettingsTabs";
import { StatusText } from "@/components/app/StatusPill";
import { ApiError } from "@/lib/api";
import { useWebhookDeliveries } from "@/lib/classic-data";
import { liveApi, type LiveWebhookDelivery, type LiveWebhookEndpoint } from "@/lib/live-api";
import { toast } from "@/lib/actions";

export const Route = createFileRoute("/dashboard/webhooks")({
  head: () => ({
    meta: [
      { title: "Webhooks — ICOLINK" },
      {
        name: "description",
        content: "Signed, retried webhook events with delivery logs and replay.",
      },
      { property: "og:title", content: "Webhooks — ICOLINK" },
      {
        property: "og:description",
        content: "Signed webhook events with retries and delivery logs.",
      },
    ],
  }),
  component: Webhooks,
});

/** The events ICOLINK sends today. */
const EVENTS = ["payment.success", "payment.failed"];

const failed = (fallback: string) => (err: unknown) =>
  toast.error(err instanceof ApiError ? err.message : fallback);

function Webhooks() {
  const queryClient = useQueryClient();
  const endpoints = useQuery({
    queryKey: ["live", "webhook-endpoints", "classic"],
    queryFn: () => liveApi.webhookEndpoints({ per_page: 50 }),
  });
  const deliveries = useWebhookDeliveries();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ["live", "webhook-endpoints"] });
    void queryClient.invalidateQueries({ queryKey: ["live", "webhook-deliveries"] });
  };

  const sendTest = (endpoint: LiveWebhookEndpoint) => {
    setBusy(`endpoint-${endpoint.id}`);
    void liveApi
      .testWebhookEndpoint(endpoint.id)
      .then((res) => {
        refresh();
        toast.success(`Test event ${res.data.id} queued for ${endpoint.url}`);
      }, failed("Couldn't send a test event"))
      .finally(() => setBusy(null));
  };

  const replay = (row: LiveWebhookDelivery) => {
    setBusy(row.id);
    void liveApi
      .replayWebhook(row.id)
      .then(() => {
        refresh();
        toast.success(`Event ${row.id} queued to send again`);
      }, failed("Couldn't replay the event"))
      .finally(() => setBusy(null));
  };

  const addEndpoint = (v: Record<string, string>) => {
    const url = (v["url"] ?? "").trim();
    void liveApi.createWebhookEndpoint({ url }).then(() => {
      refresh();
      setDialogOpen(false);
      toast.success("Endpoint added. Send a test event to check it");
    }, failed("Couldn't add the endpoint"));
    // Closes once the API accepts it.
    return false;
  };

  const columns: Column<LiveWebhookDelivery>[] = [
    {
      key: "id",
      header: "Event ID",
      cell: (r) => <span className="font-mono text-xs">{r.id}</span>,
    },
    {
      key: "event",
      header: "Event",
      cell: (r) => <span className="font-mono text-xs">{r.event}</span>,
    },
    {
      key: "url",
      header: "Endpoint",
      cell: (r) => <span className="text-xs text-gray-500">{r.url ?? "—"}</span>,
    },
    {
      key: "code",
      header: "Response",
      cell: (r) => <span className="numeric text-xs">{r.code ?? "—"}</span>,
    },
    { key: "att", header: "Attempts", align: "right", cell: (r) => r.attempts },
    {
      key: "status",
      header: "Status",
      cell: (r) => <StatusText status={r.status.toUpperCase()} />,
    },
    {
      key: "act",
      header: "",
      align: "right",
      cell: (r) => (
        <Button
          size="sm"
          variant="outline"
          icon={RotateCw}
          onClick={() => replay(r)}
          disabled={busy === r.id}
        >
          Replay
        </Button>
      ),
    },
  ];

  const actionButton = (
    <Button icon={Plus} onClick={() => setDialogOpen(true)}>
      Add Endpoint
    </Button>
  );

  const list = endpoints.data?.data ?? [];

  return (
    <Page
      title="Settings"
      tabs={<SettingsTabs value="api" />}
      filters={<ApiNav current="webhooks" />}
      help="Every event is signed with your endpoint's secret (the X-ICOLINK-Signature header) and carries a timestamp and a unique event ID. Failed deliveries are retried up to 5 times, backing off between attempts."
      actions={actionButton}
    >
      <SectionCard title="Endpoints" description="Events are queued and sent in the background">
        {endpoints.isLoading ? (
          <p className="text-sm text-gray-500">Loading endpoints…</p>
        ) : list.length === 0 ? (
          <p className="text-sm text-gray-500">
            {endpoints.error
              ? "Couldn't load your endpoints."
              : "No endpoints yet. Add one to start receiving events."}
          </p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {list.map((e) => (
              <li
                key={e.id}
                className="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0"
              >
                <span className="min-w-0 flex-1 truncate font-mono text-sm">{e.url}</span>
                <StatusText status={e.status.toUpperCase()} />
                <Button
                  variant="outline"
                  icon={Send}
                  onClick={() => sendTest(e)}
                  disabled={busy === `endpoint-${e.id}`}
                >
                  Send Test
                </Button>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          {EVENTS.map((e) => (
            <span
              key={e}
              className="rounded-full border border-gray-200 bg-gray-50 px-2.5 py-1 text-[11px] text-gray-600"
            >
              {e}
            </span>
          ))}
        </div>
      </SectionCard>

      <SectionCard padded={false} title="Delivery log">
        <DataTable
          columns={columns}
          rows={deliveries.rows}
          caption="Webhook deliveries"
          loading={deliveries.loading}
          emptyTitle={deliveries.error ? "Couldn't load deliveries" : "No webhook deliveries found"}
          emptyDescription="Webhook deliveries appear here when events are sent to your endpoints."
          emptyAction={actionButton}
        />
      </SectionCard>

      <NewItemDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="Add endpoint"
        description="Signed events will be POSTed to this URL, with retries."
        fields={[
          { id: "url", label: "Endpoint URL", placeholder: "https://your-domain.com/hooks" },
        ]}
        submitLabel="Save endpoint"
        onSubmit={addEndpoint}
      />
    </Page>
  );
}
