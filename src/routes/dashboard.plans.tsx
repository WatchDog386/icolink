import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/app/Button";
import { DataTable, type Column } from "@/components/app/DataTable";
import { NewItemDialog } from "@/components/app/NewItemDialog";
import { Page } from "@/components/app/PageHeader";
import {
  FilterChip,
  FilterChips,
  FilterMenu,
  SearchField,
  ToolbarDivider,
} from "@/components/app/Toolbar";
import { ApiError } from "@/lib/api";
import { usePlans, type Plan } from "@/lib/classic-data";
import { liveApi } from "@/lib/live-api";
import { formatMoney } from "@/lib/mock";
import { shortDate } from "@/lib/format";
import { toast } from "@/lib/actions";

type PlanStatus = "active" | "inactive";

export const Route = createFileRoute("/dashboard/plans")({
  validateSearch: (search: Record<string, unknown>): { status?: PlanStatus } =>
    search["status"] === "active" || search["status"] === "inactive"
      ? { status: search["status"] }
      : {},
  head: () => ({
    meta: [
      { title: "Internet plans — ICOLINK" },
      {
        name: "description",
        content: "Internet packages your subscribers pay for: price, billing interval and subscriber count.",
      },
      { property: "og:title", content: "Internet plans — ICOLINK" },
      {
        property: "og:description",
        content: "Set up internet packages and recurring billing schedules.",
      },
    ],
  }),
  component: Plans,
});

/** The intervals the API bills on. */
const INTERVALS = ["monthly", "quarterly", "yearly"];
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function Plans() {
  const { status } = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const queryClient = useQueryClient();
  const { rows, loading, error } = usePlans();
  const [query, setQuery] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);

  const setStatus = (s: string) =>
    void navigate({
      search: s === "active" || s === "inactive" ? { status: s } : {},
      replace: true,
    });

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter(
      (p) =>
        (!status || p.status.toLowerCase() === status) &&
        (!q || `${p.name} ${p.code}`.toLowerCase().includes(q)),
    );
  }, [rows, query, status]);

  const columns: Column<Plan>[] = [
    { key: "name", header: "Name", cell: (r) => <span className="font-medium">{r.name}</span> },
    {
      key: "amount",
      header: "Amount",
      cell: (r) => (
        <span className="numeric font-semibold">{formatMoney(r.amount, r.currency)}</span>
      ),
    },
    { key: "interval", header: "Interval", cell: (r) => capital(r.interval) },
    {
      key: "subs",
      header: "Subscribers",
      cell: (r) => <span className="numeric">{r.subscribers}</span>,
    },
    { key: "created", header: "Created", cell: (r) => (r.created ? shortDate(r.created) : "—") },
  ];

  const newButton = (
    <Button icon={Plus} onClick={() => setDialogOpen(true)}>
      New Plan
    </Button>
  );

  return (
    <Page
      title="Internet plans"
      count={visible.length}
      help="Internet plans set the price and billing schedule for your packages. Subscribers are billed automatically on each cycle."
      filters={
        <>
          <FilterMenu
            fields={[
              {
                id: "status",
                label: "Status",
                options: [
                  { value: "", label: "All internet plans" },
                  { value: "active", label: "Active" },
                  { value: "inactive", label: "Inactive" },
                ],
              },
            ]}
            values={{ status: status ?? "" }}
            onApply={(v) => setStatus(v["status"] ?? "")}
          />
          <ToolbarDivider />
          <SearchField
            value={query}
            onChange={setQuery}
            placeholder="Search internet plans"
            className="sm:w-[200px]"
          />
        </>
      }
      actions={newButton}
    >
      {status ? (
        <FilterChips>
          <FilterChip label={`Status: ${capital(status)}`} onClear={() => setStatus("")} />
        </FilterChips>
      ) : null}

      <DataTable
        columns={columns}
        rows={visible}
        caption="Internet plans"
        status={(p) => p.status}
        pageSize={10}
        noun="internet plans"
        minWidth={720}
        loading={loading}
        emptyTitle={error ? "Couldn't load internet plans" : "Internet plans"}
        emptyDescription={
          error
            ? "Check your connection and try again."
            : "Set up schedules for collecting recurring payments from your customers."
        }
        emptyAction={newButton}
      />

      <NewItemDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="New internet plan"
        description="Subscribers on this plan are billed automatically on the interval you choose."
        fields={[
          { id: "name", label: "Plan name", placeholder: "Home Fibre 8 Mbps" },
          { id: "amount", label: "Amount (KES)", type: "number", placeholder: "1500" },
          {
            id: "interval",
            label: "Interval",
            placeholder: "Choose an interval",
            options: INTERVALS.map((i) => ({ value: i, label: capital(i) })),
          },
        ]}
        submitLabel="Create Plan"
        onSubmit={(v) => {
          const amount = Math.round(parseFloat(v["amount"] ?? "0") * 100);
          if (!(amount >= 100)) {
            toast.error("The amount must be at least KES 1.00");
            return false;
          }
          void liveApi
            .createPlan({
              name: (v["name"] ?? "").trim(),
              amount,
              interval: v["interval"] ?? "monthly",
              currency: "KES",
            })
            .then(
              () => {
                void queryClient.invalidateQueries({ queryKey: ["live", "plans"] });
                setDialogOpen(false);
                toast.success(`Plan "${v["name"]}" created`);
              },
              (err: unknown) =>
                toast.error(err instanceof ApiError ? err.message : "Couldn't create the plan"),
            );
          // Closes once the API accepts it.
          return false;
        }}
      />
    </Page>
  );
}
