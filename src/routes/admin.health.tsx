import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { when } from "@/components/app/admin/AdminUi";
import { DataTable, type Column } from "@/components/app/DataTable";
import { Card, Page, RailRow, RailStat, SectionCard } from "@/components/app/PageHeader";
import { StatusText } from "@/components/app/StatusPill";
import { ToolbarSelect } from "@/components/app/Toolbar";
import { adminApi, type AdminHealth } from "@/lib/api";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/health")({
  component: AdminHealthPage,
});

const WINDOWS = [
  { value: "24", label: "Last 24 hours" },
  { value: "168", label: "Last 7 days" },
  { value: "720", label: "Last 30 days" },
] as const;
type Window = (typeof WINDOWS)[number]["value"];

/** Below this, a rail is worth looking at rather than ignoring. */
const HEALTHY_RATE = 90;

type RailRowData = AdminHealth["providers"][number] & { id: string };
type Delivery = Omit<AdminHealth["recent_webhook_problems"][number], "id"> & { id: string };

const railColumns: Column<RailRowData>[] = [
  {
    key: "channel",
    header: "Channel",
    cell: (r) => <span className="font-medium capitalize">{r.provider}</span>,
  },
  {
    key: "attempts",
    header: "Attempts",
    align: "right",
    cell: (r) => <span className="numeric">{r.attempts}</span>,
  },
  {
    key: "succeeded",
    header: "Succeeded",
    align: "right",
    cell: (r) => <span className="numeric">{r.succeeded}</span>,
  },
  {
    key: "failed",
    header: "Failed",
    align: "right",
    cell: (r) => <span className="numeric">{r.failed}</span>,
  },
  {
    key: "rate",
    header: "Success rate",
    align: "right",
    cell: (r) => (
      <span
        className={cn(
          "numeric font-semibold",
          r.success_rate >= HEALTHY_RATE ? "text-dash-green" : "text-dash-red",
        )}
      >
        {r.success_rate}%
      </span>
    ),
  },
];

const deliveryColumns: Column<Delivery>[] = [
  { key: "event", header: "Event", cell: (r) => <span className="numeric">{r.event}</span> },
  { key: "merchant", header: "Merchant", cell: (r) => r.merchant ?? "—" },
  { key: "status", header: "Status", cell: (r) => <StatusText status={r.status.toUpperCase()} /> },
  {
    key: "attempts",
    header: "Attempts",
    align: "right",
    cell: (r) => <span className="numeric">{r.attempts}</span>,
  },
  {
    key: "response",
    header: "Response",
    align: "right",
    cell: (r) => <span className="numeric text-dash-muted">{r.response_code ?? "—"}</span>,
  },
  {
    key: "when",
    header: "When",
    cell: (r) => <span className="whitespace-nowrap text-dash-muted">{when(r.created_at)}</span>,
  },
];

function AdminHealthPage() {
  const [hours, setHours] = useState<Window>("24");

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin", "health", hours],
    queryFn: () => adminApi.health(Number(hours)),
  });

  const webhooks = data?.webhooks;
  const webhookTotal = webhooks ? webhooks.delivered + webhooks.failed + webhooks.queued : 0;
  const figure = (n: number | undefined, tone: string) => (
    <span className={tone}>{n === undefined ? "—" : n.toLocaleString("en-KE")}</span>
  );

  const rail = (
    <>
      <RailStat
        label="Webhooks sent"
        value={webhooks ? webhookTotal.toLocaleString("en-KE") : "—"}
        hint={WINDOWS.find((w) => w.value === hours)?.label}
      />
      <RailRow label="Delivered" value={figure(webhooks?.delivered, "text-dash-green")} />
      <RailRow label="Queued" value={figure(webhooks?.queued, "text-dash-amber")} />
      <RailRow label="Failed" value={figure(webhooks?.failed, "text-dash-red")} />
    </>
  );

  return (
    <Page
      title="System health"
      help="Whether the rails are working, and what is stuck."
      filters={
        <ToolbarSelect value={hours} options={[...WINDOWS]} onChange={setHours} label="Window" />
      }
      rail={rail}
      railTitle="Webhooks"
    >
      {error ? (
        <Card>
          <p className="text-[14px] text-dash-red">
            Could not load health figures. Check the API is reachable.
          </p>
        </Card>
      ) : (
        <div className="space-y-[16px]">
          <SectionCard title="Payment rails" padded={false}>
            <DataTable
              card={false}
              columns={railColumns}
              rows={(data?.providers ?? []).map((p) => ({ ...p, id: p.provider }))}
              loading={isLoading}
              emptyTitle="No payment attempts"
              emptyDescription="Nothing was attempted in this window."
            />
          </SectionCard>

          <SectionCard
            title="Deliveries needing attention"
            description="Webhooks that failed or are still waiting to go through."
            padded={false}
          >
            <DataTable
              card={false}
              columns={deliveryColumns}
              rows={(data?.recent_webhook_problems ?? []).map((d) => ({ ...d, id: String(d.id) }))}
              loading={isLoading}
              emptyTitle="Nothing stuck"
              emptyDescription="Every delivery has gone through."
            />
          </SectionCard>
        </div>
      )}
    </Page>
  );
}
