import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/app/Button";
import { DataTable, type Column } from "@/components/app/DataTable";
import { NewItemDialog } from "@/components/app/NewItemDialog";
import { Page, SectionCard } from "@/components/app/PageHeader";
import { ApiNav, SettingsTabs } from "@/components/app/SettingsTabs";
import { StatusText } from "@/components/app/StatusPill";
import { webhookDeliveries } from "@/lib/mock";
import { toast } from "@/lib/actions";
import { Plus, RotateCw, Send } from "lucide-react";

export const Route = createFileRoute("/dashboard/webhooks")({
  head: () => ({
    meta: [
      { title: "Webhooks — TrioPay" },
      {
        name: "description",
        content: "Signed, retried webhook events with full delivery logs and replay protection.",
      },
      { property: "og:title", content: "Webhooks — TrioPay" },
      {
        property: "og:description",
        content: "Signed webhook events with retries and delivery logs.",
      },
    ],
  }),
  component: Webhooks,
});

type Delivery = (typeof webhookDeliveries)[number];

const buildColumns = (onReplay: (row: Delivery) => void): Column<Delivery>[] => [
  { key: "id", header: "Event ID", cell: (r) => <span className="font-mono text-xs">{r.id}</span> },
  {
    key: "event",
    header: "Event",
    cell: (r) => <span className="font-mono text-xs">{r.event}</span>,
  },
  {
    key: "url",
    header: "Endpoint",
    cell: (r) => <span className="text-xs text-gray-500">{r.url}</span>,
  },
  {
    key: "code",
    header: "Response",
    cell: (r) => <span className="numeric text-xs">{r.code || "—"}</span>,
  },
  { key: "att", header: "Attempts", align: "right", cell: (r) => r.attempts },
  { key: "status", header: "Status", cell: (r) => <StatusText status={r.status} /> },
  {
    key: "act",
    header: "",
    align: "right",
    cell: (r) => (
      <Button size="sm" variant="outline" icon={RotateCw} onClick={() => onReplay(r)}>
        Replay
      </Button>
    ),
  },
];

const events = [
  "payment.created",
  "payment.pending",
  "payment.success",
  "payment.failed",
  "refund.created",
  "refund.success",
  "refund.failed",
  "payout.created",
  "payout.success",
  "payout.failed",
  "settlement.created",
  "settlement.completed",
];

function Webhooks() {
  const [endpoint, setEndpoint] = useState("https://merchant.co.ke/hooks");
  const [rows, setRows] = useState<Delivery[]>(webhookDeliveries);
  const [dialogOpen, setDialogOpen] = useState(false);

  const sendTest = () => {
    if (!/^https?:\/\/.+\..+/.test(endpoint.trim())) {
      toast.error("Enter a valid https endpoint URL first");
      return;
    }
    const id = `evt_${Math.floor(1000 + Math.random() * 9000)}`;
    const now = new Date();
    const at = now.toTimeString().slice(0, 8);
    setRows((prev) => [
      {
        id,
        event: "payment.success",
        url: endpoint.trim(),
        code: 200,
        attempts: 1,
        status: "DELIVERED",
        at,
      },
      ...prev,
    ]);
    toast.success(`Test event ${id} delivered to endpoint (200)`);
  };

  const replay = (row: Delivery) => {
    setRows((prev) =>
      prev.map((r) =>
        r.id === row.id ? { ...r, code: 200, attempts: r.attempts + 1, status: "DELIVERED" } : r,
      ),
    );
    toast.success(`Event ${row.id} replayed — delivered (200)`);
  };

  const columns = buildColumns(replay);

  const actionButton = (
    <Button icon={Plus} onClick={() => setDialogOpen(true)}>
      Add Endpoint
    </Button>
  );

  const addEndpoint = (v: Record<string, string>) => {
    setEndpoint(v["url"]!.trim());
    toast.success("Endpoint updated — test events will use the new URL");
  };

  return (
    <Page
      title="Settings"
      tabs={<SettingsTabs value="api" />}
      filters={<ApiNav current="webhooks" />}
      help="Every event is signed with your webhook secret and carries a timestamp and unique event ID. Retries back off exponentially over 5 attempts."
      actions={actionButton}
    >
      <SectionCard title="Endpoint" description="Queued delivery via Redis workers">
        <div className="flex flex-wrap items-center gap-3">
          <input
            value={endpoint}
            onChange={(e) => setEndpoint(e.target.value)}
            placeholder="https://your-domain.com/hooks"
            className="h-9 min-w-64 flex-1 rounded-md border border-gray-300 bg-white px-3 font-mono text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/30"
          />
          <Button variant="outline" icon={Send} onClick={sendTest}>
            Send Test
          </Button>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {events.map((e) => (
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
          rows={rows}
          caption="Webhook deliveries"
          emptyTitle="No webhook deliveries found"
          emptyDescription="Webhook deliveries appear here when events are sent to your endpoints."
          emptyAction={actionButton}
        />
      </SectionCard>

      <NewItemDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="Add endpoint"
        description="Signed events will be POSTed to this URL with retries."
        fields={[
          { id: "url", label: "Endpoint URL", placeholder: "https://your-domain.com/hooks" },
        ]}
        submitLabel="Save endpoint"
        onSubmit={addEndpoint}
      />
    </Page>
  );
}
