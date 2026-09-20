import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { DataTable, type Column } from "@/components/app/DataTable";
import { NewItemDialog } from "@/components/app/NewItemDialog";
import { PageHeader, SectionCard } from "@/components/app/PageHeader";
import { StatusPill } from "@/components/app/StatusPill";
import { webhookDeliveries } from "@/lib/mock";
import { toast } from "@/lib/actions";
import { Plus, FolderX } from "lucide-react";

export const Route = createFileRoute("/dashboard/webhooks")({
  head: () => ({
    meta: [
      { title: "Webhooks — PesaFlow" },
      { name: "description", content: "Signed, retried webhook events with full delivery logs and replay protection." },
      { property: "og:title", content: "Webhooks — PesaFlow" },
      { property: "og:description", content: "Signed webhook events with retries and delivery logs." },
    ],
  }),
  component: Webhooks,
});

type Delivery = (typeof webhookDeliveries)[number];

const columns: Column<Delivery>[] = [
  { key: "id", header: "Event ID", cell: (r) => <span className="font-mono text-xs">{r.id}</span> },
  { key: "event", header: "Event", cell: (r) => <span className="font-mono text-xs">{r.event}</span> },
  { key: "url", header: "Endpoint", cell: (r) => <span className="text-xs text-gray-500">{r.url}</span> },
  { key: "code", header: "Response", cell: (r) => <span className="numeric text-xs">{r.code || "—"}</span> },
  { key: "att", header: "Attempts", cell: (r) => r.attempts },
  { key: "status", header: "Status", cell: (r) => <StatusPill status={r.status} /> },
  {
    key: "act",
    header: "",
    align: "right",
    cell: () => (
      <button
        data-replay
        className="rounded-md border border-gray-300 px-2.5 py-1 text-xs font-medium hover:bg-gray-50"
      >
        Replay
      </button>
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
      { id, event: "payment.success", url: endpoint.trim(), code: 200, attempts: 1, status: "DELIVERED", at },
      ...prev,
    ]);
    toast.success(`Test event ${id} delivered to endpoint (200)`);
  };

  const replay = (id: string) => {
    setRows((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, code: 200, attempts: r.attempts + 1, status: "DELIVERED" } : r,
      ),
    );
    toast.success(`Event ${id} replayed — delivered (200)`);
  };

  const addEndpoint = (v: Record<string, string>) => {
    setEndpoint(v["url"]!.trim());
    toast.success("Endpoint updated — test events will use the new URL");
  };

  return (
    <div className="flex flex-col h-full bg-white p-6">
      <PageHeader
        title="Webhooks"
        description="Every event is signed with your webhook secret and carries a timestamp and unique event ID. Retries back off exponentially over 5 attempts."
        actions={
          <button
            onClick={() => setDialogOpen(true)}
            className="bg-[#00b87a] hover:bg-[#00a36d] text-white px-4 py-2 rounded text-sm font-medium flex items-center transition-colors focus:outline-none focus:ring-2 focus:ring-[#00b87a] focus:ring-offset-1"
          >
            <Plus size={14} className="mr-2" />
            Add Endpoint
          </button>
        }
      />

      <SectionCard title="Endpoint" description="Queued delivery via Redis workers">
        <div className="flex flex-wrap items-center gap-3">
          <input
            value={endpoint}
            onChange={(e) => setEndpoint(e.target.value)}
            placeholder="https://your-domain.com/hooks"
            className="numeric h-10 flex-1 min-w-64 rounded-lg border border-gray-300 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-[#00b87a]/40"
          />
          <button
            onClick={sendTest}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium hover:bg-gray-50"
          >
            Send Test
          </button>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {events.map((e) => (
            <span key={e} className="rounded-full border border-gray-200 bg-gray-50 px-2.5 py-1 text-[11px] text-gray-600">
              {e}
            </span>
          ))}
        </div>
      </SectionCard>

      {rows.length > 0 ? (
        <SectionCard padded={false} title="Delivery log">
          <div
            onClick={(e) => {
              const btn = (e.target as HTMLElement).closest("[data-replay]");
              if (!btn) return;
              const tr = btn.closest("tr");
              const idCell = tr?.querySelector("td");
              const id = idCell?.textContent?.trim();
              const found = rows.find((r) => r.id === id);
              if (found) replay(found.id);
            }}
          >
            <DataTable columns={columns} rows={rows} caption="Webhook deliveries" />
          </div>
        </SectionCard>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center max-w-md mx-auto text-center py-16">
          <div className="text-[#00b87a] mb-6">
            <FolderX size={72} strokeWidth={1.5} />
          </div>
          <h2 className="text-2xl font-medium text-gray-800 mb-3 tracking-tight">
            No webhook deliveries found
          </h2>
          <p className="text-gray-500 text-sm leading-relaxed mb-8">
            Webhook deliveries appear here when events are sent to your endpoints.
          </p>
          <button
            onClick={() => setDialogOpen(true)}
            className="bg-[#00b87a] hover:bg-[#00a36d] text-white px-5 py-2.5 rounded text-sm font-medium flex items-center transition-colors focus:outline-none focus:ring-2 focus:ring-[#00b87a] focus:ring-offset-2 shadow-sm mx-auto"
          >
            <Plus size={14} className="mr-2" />
            Add Endpoint
          </button>
        </div>
      )}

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
    </div>
  );
}