import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Button, ButtonLink } from "@/components/app/Button";
import { DataTable, type Column } from "@/components/app/DataTable";
import { Avatar, Card, DetailRow, Page } from "@/components/app/PageHeader";
import { StatusText, statusLabel } from "@/components/app/StatusPill";
import { FilterMenu, SearchField, ToolbarDivider } from "@/components/app/Toolbar";
import { formatMoney, subscribers } from "@/lib/mock";
import { shortDate } from "@/lib/format";
import { downloadCsv } from "@/lib/actions";

export const Route = createFileRoute("/dashboard/subscribers")({
  head: () => ({
    meta: [
      { title: "Subscribers — TrioPay" },
      {
        name: "description",
        content: "Customers with a recurring subscription to one of your plans.",
      },
      { property: "og:title", content: "Subscribers — TrioPay" },
      {
        property: "og:description",
        content: "Everyone on a recurring plan, and what they've paid.",
      },
    ],
  }),
  component: Subscribers,
});

type Subscriber = (typeof subscribers)[number];

const STATUS_OPTIONS = [
  { value: "", label: "All subscribers" },
  { value: "ACTIVE", label: "Active" },
  { value: "NON_RENEWING", label: "Non-renewing" },
  { value: "ATTENTION", label: "Needs attention" },
];

const columns: Column<Subscriber>[] = [
  { key: "name", header: "Customer", cell: (r) => r.customer },
  { key: "email", header: "Email", cell: (r) => r.email },
  { key: "plan", header: "Plan", cell: (r) => r.plan },
  {
    key: "spent",
    header: "Total Spent",
    cell: (r) => <span className="numeric font-semibold">{formatMoney(r.spent)}</span>,
  },
  { key: "next", header: "Next Billing", cell: (r) => shortDate(r.nextBilling) },
  {
    key: "status",
    header: "Status",
    cell: (r) => (
      <StatusText
        status={r.status}
        {...(r.status === "ATTENTION" ? { label: "Payment failed" } : {})}
      />
    ),
  },
];

function Subscribers() {
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({ status: "" });
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return subscribers.filter(
      (s) =>
        (!filters["status"] || s.status === filters["status"]) &&
        (!q || `${s.email} ${s.customer}`.toLowerCase().includes(q)),
    );
  }, [query, filters]);

  const selected = subscribers.find((s) => s.id === selectedId);
  if (selected) {
    return (
      <Page
        title="Subscribers"
        crumbs={[
          { label: "Subscribers", onClick: () => setSelectedId(null) },
          { label: selected.customer },
        ]}
      >
        <Card className="max-w-[720px]">
          <div className="flex items-center gap-[16px] pb-[24px]">
            <Avatar name={selected.customer} size={52} />
            <div>
              <p className="text-[18px] font-medium text-dash-text">{selected.customer}</p>
              <p className="text-[14px] text-dash-muted">
                Subscribed since {shortDate(selected.since)}
              </p>
            </div>
          </div>
          <div className="border-t border-dash-line">
            <DetailRow label="Email" value={selected.email} copy={selected.email} />
            <DetailRow label="Plan" value={selected.plan} />
            <DetailRow label="Subscriptions" value={selected.subscriptions} />
            <DetailRow label="Total spent" value={formatMoney(selected.spent)} />
            <DetailRow label="Next billing" value={shortDate(selected.nextBilling)} />
            <DetailRow label="Status" value={statusLabel(selected.status)} />
          </div>
          <div className="flex justify-end pt-[24px]">
            <ButtonLink to="/dashboard/subscriptions" variant="secondary">
              View subscriptions
            </ButtonLink>
          </div>
        </Card>
      </Page>
    );
  }

  return (
    <Page
      title="Subscribers"
      count={rows.length}
      help="Customers who pay you on a schedule through one of your plans."
      filters={
        <>
          <FilterMenu
            fields={[{ id: "status", label: "Status", options: STATUS_OPTIONS }]}
            values={filters}
            onApply={setFilters}
          />
          <ToolbarDivider />
          <SearchField value={query} onChange={setQuery} placeholder="Search by customer email" />
        </>
      }
      actions={
        <Button
          onClick={() =>
            downloadCsv(
              "subscribers.csv",
              ["Customer", "Email", "Plan", "Total spent (KES)", "Next billing", "Status"],
              rows.map((s) => [
                s.customer,
                s.email,
                s.plan,
                (s.spent / 100).toFixed(2),
                s.nextBilling,
                s.status,
              ]),
            )
          }
        >
          Export CSV
        </Button>
      }
    >
      <DataTable
        columns={columns}
        rows={rows}
        caption="Subscribers"
        status={(s) => s.status}
        onRowClick={(s) => setSelectedId(s.id)}
        pageSize={10}
        noun="subscribers"
        minWidth={820}
        emptyTitle="No subscribers"
        emptyDescription="Customers who subscribe to one of your plans will appear here."
      />
    </Page>
  );
}
