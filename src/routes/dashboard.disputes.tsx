import { createFileRoute } from "@tanstack/react-router";
import { Clock } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/app/Button";
import { DataTable, type Column } from "@/components/app/DataTable";
import { NewItemDialog } from "@/components/app/NewItemDialog";
import { Card, DetailRow, Page } from "@/components/app/PageHeader";
import { StatusPill, StatusText, TypePill } from "@/components/app/StatusPill";
import { FilterMenu, SearchField, ToolbarDivider, ToolbarSelect } from "@/components/app/Toolbar";
import { disputes as seed, formatMoney } from "@/lib/mock";
import { shortDate } from "@/lib/format";
import { downloadCsv, toast } from "@/lib/actions";

export const Route = createFileRoute("/dashboard/disputes")({
  head: () => ({
    meta: [
      { title: "Disputes — TrioPay" },
      {
        name: "description",
        content:
          "Chargebacks and fraud claims raised against your transactions, and your responses.",
      },
      { property: "og:title", content: "Disputes — TrioPay" },
      { property: "og:description", content: "Respond to chargebacks before they expire." },
    ],
  }),
  component: Disputes,
});

type Dispute = (typeof seed)[number];

const STATUS_LABEL: Record<string, string> = {
  NEEDS_RESPONSE: "Awaiting your response",
  UNDER_REVIEW: "Under review",
  WON: "Resolved in your favour",
  LOST: "Resolved for the customer",
};

function DisputeDetail({
  dispute: d,
  onBack,
  onAccept,
  onDecline,
}: {
  dispute: Dispute;
  onBack: () => void;
  onAccept: () => void;
  onDecline: () => void;
}) {
  return (
    <Page title="Disputes" crumbs={[{ label: "Disputes", onClick: onBack }, { label: d.payment }]}>
      <Card className="max-w-[720px]">
        <div className="flex items-start justify-between gap-4 pb-[24px]">
          <div>
            <p className="text-[15px] text-dash-muted">Disputed amount</p>
            <p className="numeric mt-[6px] text-[26px] text-dash-text">{formatMoney(d.amount)}</p>
          </div>
          <StatusPill status={d.status} label={STATUS_LABEL[d.status] ?? d.status} />
        </div>
        <div className="border-t border-dash-line">
          <DetailRow label="Transaction reference" value={d.payment} copy={d.payment} />
          <DetailRow label="Customer" value={d.customer} />
          <DetailRow label="Customer email" value={d.email} />
          <DetailRow label="Category" value={d.category} />
          <DetailRow label="Reason" value={d.reason} />
          <DetailRow label="Opened on" value={shortDate(d.created)} />
          {d.dueBy ? <DetailRow label="Respond by" value={shortDate(d.dueBy)} /> : null}
          {d.resolvedAt ? <DetailRow label="Resolved on" value={shortDate(d.resolvedAt)} /> : null}
        </div>
        {d.status === "NEEDS_RESPONSE" ? (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-dash-line pt-[24px]">
            <p className="max-w-[340px] text-[14px] text-dash-muted">
              Accepting refunds the customer. Declining sends your evidence to their bank for
              review.
            </p>
            <div className="flex gap-[10px]">
              <Button variant="secondary" onClick={onAccept}>
                Accept claim
              </Button>
              <Button onClick={onDecline}>Decline &amp; add evidence</Button>
            </div>
          </div>
        ) : null}
      </Card>
    </Page>
  );
}

function Disputes() {
  const [rows, setRows] = useState(seed);
  const [query, setQuery] = useState("");
  const [period, setPeriod] = useState("all");
  const [filters, setFilters] = useState<Record<string, string>>({ status: "", category: "" });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [declining, setDeclining] = useState<Dispute | null>(null);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter(
      (d) =>
        (!filters["status"] || d.status === filters["status"]) &&
        (!filters["category"] || d.category === filters["category"]) &&
        (period === "all" ||
          new Date("2026-09-17").getTime() - new Date(d.created).getTime() < 7 * 864e5) &&
        (!q || `${d.payment} ${d.email} ${d.customer}`.toLowerCase().includes(q)),
    );
  }, [rows, query, filters, period]);

  const awaiting = rows.filter((d) => d.status === "NEEDS_RESPONSE");

  const update = (id: string, status: string) =>
    setRows((prev) =>
      prev.map((d) =>
        d.id === id
          ? { ...d, status, dueBy: null, resolvedAt: status === "LOST" ? "2026-09-17" : null }
          : d,
      ),
    );

  const selected = rows.find((d) => d.id === selectedId);

  const declineDialog = (
    <NewItemDialog
      key={declining?.id ?? "none"}
      open={declining !== null}
      onOpenChange={(o) => (o ? null : setDeclining(null))}
      title="Decline dispute"
      description="Tell the customer's bank why this payment is valid. Proof of delivery or a signed receipt helps most."
      fields={[
        {
          id: "evidence",
          label: "Your evidence",
          type: "textarea",
          placeholder:
            "Delivered to Westlands on 12 Sep; the rider's photo and the customer's SMS confirmation are attached.",
        },
        {
          id: "delivery",
          label: "Delivery or service date",
          type: "date",
          required: false,
        },
      ]}
      submitLabel="Submit evidence"
      onSubmit={() => {
        if (!declining) return false;
        update(declining.id, "UNDER_REVIEW");
        toast.success("Evidence sent. The bank usually decides within 10 business days.");
        return true;
      }}
    />
  );

  if (selected) {
    return (
      <>
        <DisputeDetail
          dispute={selected}
          onBack={() => setSelectedId(null)}
          onAccept={() => {
            update(selected.id, "LOST");
            toast.success(
              `${formatMoney(selected.amount)} will be refunded to ${selected.customer}`,
            );
          }}
          onDecline={() => setDeclining(selected)}
        />
        {declineDialog}
      </>
    );
  }

  const columns: Column<Dispute>[] = [
    {
      key: "amount",
      header: "Amount",
      cell: (r) => <span className="numeric font-semibold">{formatMoney(r.amount)}</span>,
    },
    { key: "customer", header: "Customer", cell: (r) => r.customer },
    { key: "ref", header: "Transaction", cell: (r) => r.payment },
    { key: "category", header: "Category", cell: (r) => <TypePill>{r.category}</TypePill> },
    {
      key: "status",
      header: "Status",
      cell: (r) => <StatusText status={r.status} label={STATUS_LABEL[r.status]} />,
    },
    {
      key: "due",
      header: "Due By",
      cell: (r) =>
        r.dueBy ? (
          <span className="text-dash-amber">{shortDate(r.dueBy)}</span>
        ) : (
          <span className="text-dash-faint">—</span>
        ),
    },
  ];

  return (
    <Page
      title="Disputes"
      count={visible.length}
      help="Chargebacks and fraud claims raised by your customers' banks or M-Pesa. Respond before the due date or the customer wins by default."
      filters={
        <>
          <ToolbarSelect
            label="Date range"
            value={period}
            onChange={setPeriod}
            options={[
              { value: "all", label: "All Time" },
              { value: "7d", label: "Last 7 Days" },
            ]}
          />
          <FilterMenu
            fields={[
              {
                id: "status",
                label: "Status",
                options: [{ value: "", label: "All statuses" }].concat(
                  Object.entries(STATUS_LABEL).map(([value, label]) => ({ value, label })),
                ),
              },
              {
                id: "category",
                label: "Category",
                options: [
                  { value: "", label: "All categories" },
                  { value: "Chargeback", label: "Chargeback" },
                  { value: "Fraud claim", label: "Fraud claim" },
                ],
              },
            ]}
            values={filters}
            onApply={setFilters}
          />
          <ToolbarDivider />
          <SearchField
            value={query}
            onChange={setQuery}
            placeholder="Search reference or email"
            className="sm:w-[300px]"
          />
        </>
      }
      actions={
        <Button
          onClick={() =>
            downloadCsv(
              "disputes.csv",
              [
                "Transaction",
                "Customer",
                "Email",
                "Category",
                "Reason",
                "Status",
                "Amount (KES)",
                "Opened",
              ],
              visible.map((d) => [
                d.payment,
                d.customer,
                d.email,
                d.category,
                d.reason,
                d.status,
                (d.amount / 100).toFixed(2),
                d.created,
              ]),
            )
          }
        >
          Export CSV
        </Button>
      }
    >
      {awaiting.length > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[4px] border border-dash-amber/60 bg-[#fffaf0] px-[20px] py-[18px]">
          <p className="flex items-center gap-[12px] text-[15px] text-[#b7791f]">
            <Clock size={20} strokeWidth={1.7} aria-hidden />
            {awaiting.length} dispute{awaiting.length === 1 ? " needs" : "s need"} a response
            {awaiting[0]?.dueBy ? ` before ${shortDate(awaiting[0].dueBy)}` : ""}
          </p>
          <button
            onClick={() => setSelectedId(awaiting[0]!.id)}
            className="text-[15px] font-medium text-[#b7791f] hover:underline"
          >
            Respond now
          </button>
        </div>
      ) : null}

      <DataTable
        columns={columns}
        rows={visible}
        caption="Disputes"
        status={(d) => d.status}
        onRowClick={(d) => setSelectedId(d.id)}
        pageSize={10}
        noun="disputes"
        minWidth={820}
        emptyTitle="No disputes"
        emptyDescription="When a customer's bank or M-Pesa disputes a payment, it appears here."
      />
      {declineDialog}
    </Page>
  );
}
