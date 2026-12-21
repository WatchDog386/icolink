import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Button } from "@/components/app/Button";
import { DataTable, type Column } from "@/components/app/DataTable";
import { Card, DetailRow, Page } from "@/components/app/PageHeader";
import { StatusPill, StatusText } from "@/components/app/StatusPill";
import {
  FilterChip,
  FilterChips,
  FilterMenu,
  SearchField,
  ToolbarDivider,
} from "@/components/app/Toolbar";
import { ApiError } from "@/lib/api";
import { usePlans, useSubscriptions, type Subscription } from "@/lib/classic-data";
import { liveApi } from "@/lib/live-api";
import { formatMoney } from "@/lib/mock";
import { shortDate } from "@/lib/format";
import { downloadCsv, toast } from "@/lib/actions";

/** The subscription states the API records, as used in the ?status= query. */
const STATUSES = {
  active: { label: "Active", value: "ACTIVE" },
  attention: { label: "Attention", value: "PAST_DUE" },
  cancelled: { label: "Cancelled", value: "CANCELLED" },
} as const;
type StatusKey = keyof typeof STATUSES;
const isStatus = (s: unknown): s is StatusKey => typeof s === "string" && s in STATUSES;
const keyOf = (value: string) =>
  (Object.keys(STATUSES) as StatusKey[]).find((k) => STATUSES[k].value === value);

export const Route = createFileRoute("/dashboard/subscriptions")({
  validateSearch: (search: Record<string, unknown>): { status?: StatusKey } =>
    isStatus(search["status"]) ? { status: search["status"] } : {},
  head: () => ({
    meta: [
      { title: "Subscriptions — ICOLINK" },
      {
        name: "description",
        content: "Every recurring subscription to your internet plans, and whether its last charge worked.",
      },
      { property: "og:title", content: "Subscriptions — ICOLINK" },
      { property: "og:description", content: "Track and manage recurring subscriptions." },
    ],
  }),
  component: Subscriptions,
});

const columns: Column<Subscription>[] = [
  { key: "customer", header: "Customer", cell: (r) => r.customer },
  { key: "plan", header: "Plan", cell: (r) => r.plan },
  {
    key: "amount",
    header: "Amount",
    cell: (r) =>
      r.amount ? <span className="numeric font-semibold">{formatMoney(r.amount)}</span> : "—",
  },
  {
    key: "next",
    header: "Next Payment",
    cell: (r) =>
      r.nextPayment ? shortDate(r.nextPayment) : <span className="text-dash-faint">—</span>,
  },
  {
    key: "status",
    header: "Status",
    cell: (r) => (
      <StatusText status={r.status} label={STATUSES[keyOf(r.status) ?? "active"].label} />
    ),
  },
  {
    key: "created",
    header: "Subscribed On",
    cell: (r) => (r.created ? shortDate(r.created) : "—"),
  },
];

function Subscriptions() {
  const { status } = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const queryClient = useQueryClient();
  const { rows, loading, error } = useSubscriptions();
  const plans = usePlans().rows;
  const [cancelling, setCancelling] = useState(false);
  const [plan, setPlan] = useState("");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const setStatus = (s: string) =>
    void navigate({ search: isStatus(s) ? { status: s } : {}, replace: true });

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter(
      (s) =>
        (!status || s.status === STATUSES[status].value) &&
        (!plan || s.plan === plan) &&
        (!q || `${s.email} ${s.customer} ${s.code}`.toLowerCase().includes(q)),
    );
  }, [rows, query, status, plan]);

  const selected = rows.find((s) => s.id === selectedId);
  if (selected) {
    const live = selected.status === "ACTIVE" || selected.status === "PAST_DUE";
    return (
      <Page
        title="Subscriptions"
        crumbs={[
          { label: "Subscriptions", onClick: () => setSelectedId(null) },
          { label: selected.code },
        ]}
      >
        <Card className="max-w-[720px]">
          <div className="flex items-start justify-between gap-4 pb-[24px]">
            <div>
              <p className="text-[15px] text-dash-muted">{selected.plan}</p>
              <p className="numeric mt-[6px] text-[26px] text-dash-text">
                {selected.amount ? formatMoney(selected.amount) : "—"}
              </p>
            </div>
            <StatusPill
              status={selected.status}
              label={STATUSES[keyOf(selected.status) ?? "active"].label}
            />
          </div>
          {selected.status === "PAST_DUE" ? (
            <p className="mb-[16px] rounded-[4px] border border-dash-red/40 bg-[#fff6f6] px-[14px] py-[12px] text-[14px] text-dash-red">
              The last charge didn&apos;t go through, so this subscription is past due.
            </p>
          ) : null}
          <div className="border-t border-dash-line">
            <DetailRow label="Subscription code" value={selected.code} copy={selected.code} />
            <DetailRow label="Customer" value={selected.customer} />
            <DetailRow label="Email" value={selected.email} />
            <DetailRow
              label="Next payment"
              value={selected.nextPayment ? shortDate(selected.nextPayment) : "—"}
            />
            <DetailRow
              label="Subscribed on"
              value={selected.created ? shortDate(selected.created) : "—"}
            />
          </div>
          {live ? (
            <div className="flex flex-wrap justify-end gap-[10px] pt-[24px]">
              <Button
                variant="danger"
                disabled={cancelling}
                onClick={() => {
                  setCancelling(true);
                  void liveApi
                    .cancelSubscription(selected.id)
                    .then(
                      () => {
                        void queryClient.invalidateQueries({ queryKey: ["live", "subscriptions"] });
                        toast.success(`${selected.customer}'s subscription was cancelled`);
                      },
                      (err: unknown) =>
                        toast.error(
                          err instanceof ApiError
                            ? err.message
                            : "Couldn't cancel the subscription",
                        ),
                    )
                    .finally(() => setCancelling(false));
                }}
              >
                {cancelling ? "Cancelling…" : "Cancel subscription"}
              </Button>
            </div>
          ) : null}
        </Card>
      </Page>
    );
  }

  return (
    <Page
      title="Subscriptions"
      count={visible.length}
      help="Each subscription bills a client on their internet plan's schedule. 'Attention' means the last charge failed."
      filters={
        <>
          <FilterMenu
            fields={[
              {
                id: "status",
                label: "Status",
                options: [
                  { value: "", label: "All statuses" },
                  ...(Object.keys(STATUSES) as StatusKey[]).map((k) => ({
                    value: k,
                    label: STATUSES[k].label,
                  })),
                ],
              },
              {
                id: "plan",
                label: "Plan",
                options: [
                  { value: "", label: "All plans" },
                  ...plans.map((p) => ({ value: p.name, label: p.name })),
                ],
              },
            ]}
            values={{ status: status ?? "", plan }}
            onApply={(v) => {
              setStatus(v["status"] ?? "");
              setPlan(v["plan"] ?? "");
            }}
          />
          <ToolbarDivider />
          <SearchField
            value={query}
            onChange={setQuery}
            placeholder="Search email or subscription code"
            className="sm:w-[320px]"
          />
        </>
      }
      actions={
        <Button
          onClick={() =>
            downloadCsv(
              "subscriptions.csv",
              [
                "Code",
                "Customer",
                "Email",
                "Plan",
                "Amount (KES)",
                "Status",
                "Next payment",
                "Created",
              ],
              visible.map((s) => [
                s.code,
                s.customer,
                s.email,
                s.plan,
                ((s.amount ?? 0) / 100).toFixed(2),
                s.status,
                s.nextPayment ?? "",
                s.created,
              ]),
            )
          }
        >
          Export CSV
        </Button>
      }
    >
      {status || plan ? (
        <FilterChips>
          {status ? (
            <FilterChip label={`Status: ${STATUSES[status].label}`} onClear={() => setStatus("")} />
          ) : null}
          {plan ? <FilterChip label={`Plan: ${plan}`} onClear={() => setPlan("")} /> : null}
        </FilterChips>
      ) : null}

      <DataTable
        columns={columns}
        rows={visible}
        caption="Subscriptions"
        status={(s) => s.status}
        onRowClick={(s) => setSelectedId(s.id)}
        pageSize={10}
        noun="subscriptions"
        minWidth={860}
        loading={loading}
        emptyTitle={error ? "Couldn't load subscriptions" : "No subscriptions"}
        emptyDescription="When clients subscribe to your internet plans, their subscriptions show up here."
      />
    </Page>
  );
}
