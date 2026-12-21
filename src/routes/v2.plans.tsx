import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useState } from "react";
import {
  EmptyNote,
  FormDialog,
  LiveButton,
  LivePage,
  LiveTable,
  Pager,
  StatusBadge,
  humanize,
  money,
  toMinor,
  useLiveQuery,
  type LiveColumn,
} from "@/components/app/live/ui";
import { liveApi, type LivePlan } from "@/lib/live-api";
import { toast } from "@/lib/actions";

export const Route = createFileRoute("/v2/plans")({
  head: () => ({ meta: [{ title: "Internet plans — ICOLINK" }] }),
  component: PlansPage,
});

function PlansPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);
  const query = useLiveQuery(["plans", page], () => liveApi.plans({ page, per_page: 20 }));

  const columns: LiveColumn<LivePlan>[] = [
    {
      key: "name",
      header: "Name",
      cell: (p) => <span className="font-medium text-lv-text">{p.name}</span>,
    },
    {
      key: "amount",
      header: "Amount",
      cell: (p) => <span className="numeric">{money(p.amount, p.currency)}</span>,
    },
    { key: "interval", header: "Interval", cell: (p) => humanize(p.interval) },
    {
      key: "subscribers",
      header: "Subscribers",
      align: "right",
      cell: (p) => <span className="numeric">{(p.subscribers ?? 0).toLocaleString("en-KE")}</span>,
      wide: true,
    },
    {
      key: "status",
      header: "Status",
      align: "right",
      cell: (p) => <StatusBadge status={p.status} />,
    },
  ];

  return (
    <LivePage
      title="Internet plans"
      description="Internet packages you sell to subscribers, and how often you bill them."
      actions={
        <LiveButton variant="primary" icon={Plus} onClick={() => setCreating(true)}>
          Create internet plan
        </LiveButton>
      }
      footer={<Pager meta={query.data?.meta} onPage={setPage} />}
    >
      <LiveTable
        columns={columns}
        rows={query.data?.data}
        rowKey={(p) => p.id}
        loading={query.isLoading}
        error={query.error}
        onRetry={() => void query.refetch()}
        empty={
          <EmptyNote
            title="No internet plans"
            action={
              <LiveButton variant="primary" icon={Plus} onClick={() => setCreating(true)}>
                Create internet plan
              </LiveButton>
            }
          >
            Create an internet package to bill subscribers automatically every month.
          </EmptyNote>
        }
      />

      <FormDialog
        open={creating}
        onOpenChange={setCreating}
        title="Create internet plan"
        fields={[
          { id: "name", label: "Plan name", placeholder: "Home Fibre 10 Mbps" },
          { id: "amount", label: "Amount", type: "money", placeholder: "3500" },
          {
            id: "interval",
            label: "Charge every",
            type: "select",
            options: [
              { value: "monthly", label: "Month" },
              { value: "quarterly", label: "Quarter" },
              { value: "yearly", label: "Year" },
            ],
          },
          {
            id: "currency",
            label: "Currency",
            type: "select",
            options: [
              { value: "KES", label: "KES" },
              { value: "USD", label: "USD" },
            ],
          },
        ]}
        initial={{ interval: "monthly", currency: "KES" }}
        submitLabel="Create plan"
        onSubmit={async (v) => {
          const amount = toMinor(v["amount"]);
          if (!(amount >= 100)) throw new Error("The amount must be at least 1.00.");
          await liveApi.createPlan({
            name: (v["name"] ?? "").trim(),
            amount,
            interval: v["interval"] ?? "monthly",
            currency: v["currency"] ?? "KES",
          });
          void queryClient.invalidateQueries({ queryKey: ["live", "plans"] });
          toast.success("Internet plan created");
        }}
      />
    </LivePage>
  );
}
