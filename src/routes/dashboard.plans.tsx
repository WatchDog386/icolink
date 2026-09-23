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
import { formatMoney, plans as seed } from "@/lib/mock";
import { shortDate } from "@/lib/format";
import { toast } from "@/lib/actions";

type PlanStatus = "active" | "archived";

export const Route = createFileRoute("/dashboard/plans")({
  validateSearch: (search: Record<string, unknown>): { status?: PlanStatus } =>
    search["status"] === "active" || search["status"] === "archived"
      ? { status: search["status"] }
      : {},
  head: () => ({
    meta: [
      { title: "Plans — TrioPay" },
      {
        name: "description",
        content: "Recurring plans your customers subscribe to: amount, interval and subscribers.",
      },
      { property: "og:title", content: "Plans — TrioPay" },
      {
        property: "og:description",
        content: "Set up schedules for collecting recurring payments.",
      },
    ],
  }),
  component: Plans,
});

type Plan = (typeof seed)[number];

const INTERVALS = ["daily", "weekly", "monthly", "quarterly", "biannually", "annually"];
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function Plans() {
  const { status } = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const [rows, setRows] = useState(seed);
  const [query, setQuery] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);

  const setStatus = (s: string) =>
    void navigate({
      search: s === "active" || s === "archived" ? { status: s } : {},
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

  const toggleArchive = (p: Plan) => {
    const next = p.status === "ACTIVE" ? "ARCHIVED" : "ACTIVE";
    setRows((prev) => prev.map((x) => (x.id === p.id ? { ...x, status: next } : x)));
    toast.success(next === "ARCHIVED" ? `${p.name} archived` : `${p.name} restored`);
  };

  const columns: Column<Plan>[] = [
    { key: "name", header: "Name", cell: (r) => <span className="font-medium">{r.name}</span> },
    {
      key: "amount",
      header: "Amount",
      cell: (r) => <span className="numeric font-semibold">{formatMoney(r.amount)}</span>,
    },
    { key: "interval", header: "Interval", cell: (r) => capital(r.interval) },
    {
      key: "subs",
      header: "Subscribers",
      cell: (r) => <span className="numeric">{r.subscribers}</span>,
    },
    {
      key: "revenue",
      header: "Total Revenue",
      cell: (r) => <span className="numeric">{formatMoney(r.revenue)}</span>,
    },
    { key: "created", header: "Created", cell: (r) => shortDate(r.created) },
    {
      key: "actions",
      header: "",
      align: "right",
      cell: (r) => (
        <button onClick={() => toggleArchive(r)} className="text-dash-blue hover:underline">
          {r.status === "ACTIVE" ? "Archive" : "Restore"}
        </button>
      ),
    },
  ];

  const newButton = (
    <Button icon={Plus} onClick={() => setDialogOpen(true)}>
      New Plan
    </Button>
  );

  return (
    <Page
      title="Plans"
      count={visible.length}
      help="Plans set the amount and schedule for recurring payments. Customers subscribe through a subscription payment page."
      filters={
        <>
          <FilterMenu
            fields={[
              {
                id: "status",
                label: "Status",
                options: [
                  { value: "", label: "All plans" },
                  { value: "active", label: "Active" },
                  { value: "archived", label: "Archived" },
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
            placeholder="Search plans"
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
        caption="Plans"
        status={(p) => p.status}
        pageSize={10}
        noun="plans"
        minWidth={880}
        emptyTitle="Plans"
        emptyDescription="Set up schedules for collecting recurring payments from your customers."
        emptyAction={newButton}
      />

      <NewItemDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="New Plan"
        description="Customers on this plan are charged automatically on the interval you choose."
        fields={[
          { id: "name", label: "Plan name", placeholder: "Weekly Veg Box" },
          { id: "amount", label: "Amount (KES)", type: "number", placeholder: "1500" },
          {
            id: "interval",
            label: "Interval",
            placeholder: "Choose an interval",
            options: INTERVALS.map((i) => ({ value: i, label: capital(i) })),
          },
          {
            id: "description",
            label: "Description",
            type: "textarea",
            required: false,
            placeholder: "What subscribers get each time they're charged",
          },
        ]}
        submitLabel="Create Plan"
        onSubmit={(v) => {
          const amount = Math.round(parseFloat(v["amount"] ?? "0") * 100);
          if (!(amount > 0)) {
            toast.error("Enter an amount above zero");
            return false;
          }
          setRows((prev) => [
            {
              id: `plan_${Date.now().toString(36)}`,
              code: `PLN_${Math.random().toString(36).slice(2, 17)}`,
              name: v["name"]!.trim(),
              amount,
              interval: v["interval"]!,
              currency: "KES",
              subscribers: 0,
              revenue: 0,
              status: "ACTIVE",
              created: new Date().toISOString().slice(0, 10),
            },
            ...prev,
          ]);
          toast.success(`Plan "${v["name"]}" created`);
          return true;
        }}
      />
    </Page>
  );
}
