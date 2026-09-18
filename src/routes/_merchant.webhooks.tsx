import { createFileRoute } from "@tanstack/react-router";
import { DataTable, type Column } from "@/components/app/DataTable";
import { PageHeader, SectionCard } from "@/components/app/PageHeader";
import { StatusPill } from "@/components/app/StatusPill";
import { webhookDeliveries } from "@/lib/mock";

export const Route = createFileRoute("/_merchant/webhooks")({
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
  { key: "id", header: "Event ID", cell: (r) => <span className="numeric text-xs">{r.id}</span> },
  { key: "event", header: "Event", cell: (r) => <span className="numeric text-xs">{r.event}</span> },
  { key: "url", header: "Endpoint", cell: (r) => <span className="text-xs text-muted-foreground">{r.url}</span> },
  { key: "code", header: "Response", cell: (r) => <span className="numeric text-xs">{r.code || "—"}</span> },
  { key: "att", header: "Attempts", cell: (r) => r.attempts },
  { key: "status", header: "Status", cell: (r) => <StatusPill status={r.status} /> },
  {
    key: "act",
    header: "",
    align: "right",
    cell: () => (
      <button className="rounded-md border border-border px-2.5 py-1 text-xs font-medium hover:bg-muted">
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
  return (
    <>
      <PageHeader
        title="Webhooks"
        description="Every event is signed with your webhook secret and carries a timestamp and unique event ID. Retries back off exponentially over 5 attempts."
        actions={
          <button className="rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground">
            Add endpoint
          </button>
        }
      />

      <SectionCard title="Endpoint" description="Queued delivery via Redis workers">
        <div className="flex flex-wrap items-center gap-3">
          <input
            defaultValue="https://merchant.co.ke/hooks"
            className="numeric h-10 flex-1 min-w-64 rounded-lg border border-input bg-card px-3 text-sm outline-none focus:ring-2 focus:ring-ring/40"
          />
          <button className="rounded-lg border border-border px-3 py-2 text-sm font-medium">Send test</button>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {events.map((e) => (
            <span key={e} className="numeric rounded-full border border-border px-2.5 py-1 text-[11px] text-muted-foreground">
              {e}
            </span>
          ))}
        </div>
      </SectionCard>

      <SectionCard padded={false} title="Delivery log">
        <DataTable columns={columns} rows={webhookDeliveries} caption="Webhook deliveries" />
      </SectionCard>
    </>
  );
}
