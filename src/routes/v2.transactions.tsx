import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Download, Undo2 } from "lucide-react";
import { useState } from "react";
import {
  ChipSelect,
  DetailSheet,
  EmptyNote,
  errorText,
  FormDialog,
  LiveButton,
  LivePage,
  LiveTable,
  Pager,
  PeriodFilter,
  StatusBadge,
  channelName,
  money,
  noResults,
  periodOf,
  periodStart,
  PERIODS,
  SearchBox,
  toMinor,
  useLiveQuery,
  type LiveColumn,
} from "@/components/app/live/ui";
import { liveApi, type LivePayment } from "@/lib/live-api";
import { downloadCsv, toast } from "@/lib/actions";
import { dateTime } from "@/lib/format";

interface Search {
  period?: string;
  status?: string;
  channel?: string;
  q?: string;
  page?: number;
}

const STATUSES = [
  { value: "", label: "All" },
  { value: "success", label: "Successful" },
  { value: "failed", label: "Failed" },
  { value: "pending", label: "Pending" },
  { value: "processing", label: "Processing" },
];

const CHANNELS = [
  { value: "", label: "All" },
  { value: "mpesa", label: "M-Pesa" },
  { value: "airtel", label: "Airtel Money" },
  { value: "card", label: "Card" },
];

const str = (v: unknown) => (typeof v === "string" && v ? v : undefined);

export const Route = createFileRoute("/v2/transactions")({
  validateSearch: (s: Record<string, unknown>): Search => {
    const out: Search = {};
    const period = str(s["period"]);
    if (period && PERIODS.some((p) => p.value === period)) out.period = period;
    const status = str(s["status"]);
    if (status && STATUSES.some((o) => o.value === status)) out.status = status;
    const channel = str(s["channel"]);
    if (channel && CHANNELS.some((o) => o.value === channel)) out.channel = channel;
    const q = str(s["q"]);
    if (q) out.q = q;
    const page = Number(s["page"]);
    if (Number.isInteger(page) && page > 1) out.page = page;
    return out;
  },
  head: () => ({ meta: [{ title: "Transactions — TrioPay" }] }),
  component: TransactionsPage,
});

function TransactionsPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState<LivePayment | null>(null);
  const [refunding, setRefunding] = useState<LivePayment | null>(null);

  const period = periodOf(search.period);
  const page = search.page ?? 1;
  const params = {
    page,
    per_page: 20,
    from: periodStart(period),
    status: search.status,
    provider: search.channel,
    search: search.q,
  };
  const query = useLiveQuery(["payments", params], () => liveApi.payments(params));

  // Every filter change starts again from the first page.
  const set = (patch: Partial<Search>) =>
    void navigate({
      search: (prev) => {
        const next: Search = { ...prev, ...patch };
        if (!("page" in patch)) delete next.page;
        for (const k of Object.keys(next) as (keyof Search)[]) if (!next[k]) delete next[k];
        return next;
      },
      replace: true,
    });

  const filtered = Boolean(search.status || search.channel || search.q);

  const columns: LiveColumn<LivePayment>[] = [
    {
      key: "amount",
      header: "Amount",
      cell: (p) => (
        <span className="numeric font-medium text-lv-text">{money(p.amount, p.currency)}</span>
      ),
    },
    { key: "status", header: "Status", cell: (p) => <StatusBadge status={p.status} /> },
    {
      key: "customer",
      header: "Customer",
      cell: (p) => <span className="block max-w-[220px] truncate">{p.customer ?? "—"}</span>,
    },
    { key: "channel", header: "Channel", cell: (p) => channelName(p.provider), wide: true },
    {
      key: "reference",
      header: "Reference",
      cell: (p) => <span className="font-mono text-[12px] text-lv-muted">{p.reference}</span>,
      wide: true,
    },
    {
      key: "date",
      header: "Date",
      align: "right",
      cell: (p) => (
        <span className="whitespace-nowrap text-lv-muted">
          {p.created_at ? dateTime(p.created_at) : "—"}
        </span>
      ),
    },
  ];

  const exportCsv = () => {
    const rows = query.data?.data ?? [];
    if (!rows.length) {
      toast.info("There's nothing to export for these filters.");
      return;
    }
    downloadCsv(
      `transactions-${period.value}.csv`,
      ["Reference", "Amount", "Fee", "Net", "Currency", "Status", "Channel", "Customer", "Date"],
      rows.map((p) => [
        p.reference,
        p.amount / 100,
        p.fee_amount / 100,
        p.net_amount / 100,
        p.currency,
        p.status,
        channelName(p.provider),
        p.customer ?? "",
        p.created_at ?? "",
      ]),
    );
  };

  return (
    <LivePage
      title={
        <>
          Transactions
          {query.data ? (
            <span className="numeric ml-[8px] font-normal text-lv-muted">
              {query.data.meta.total.toLocaleString("en-KE")}
            </span>
          ) : null}
        </>
      }
      actions={
        <LiveButton icon={Download} onClick={exportCsv}>
          Export
        </LiveButton>
      }
      toolbar={
        <>
          <PeriodFilter value={period.value} onChange={(v) => set({ period: v })} />
          <ChipSelect
            label="Status"
            value={search.status ?? ""}
            onChange={(v) => set({ status: v })}
            options={STATUSES}
          />
          <ChipSelect
            label="Channel"
            value={search.channel ?? ""}
            onChange={(v) => set({ channel: v })}
            options={CHANNELS}
          />
          <SearchBox
            value={search.q ?? ""}
            onChange={(v) => set({ q: v })}
            placeholder="Search reference or email"
          />
        </>
      }
      footer={<Pager meta={query.data?.meta} onPage={(p) => set({ page: p })} />}
    >
      <LiveTable
        columns={columns}
        rows={query.data?.data}
        rowKey={(p) => p.id}
        loading={query.isLoading}
        error={query.error}
        onRetry={() => void query.refetch()}
        onRowClick={setSelected}
        empty={
          filtered || period.value !== "all" ? (
            <EmptyNote title="No transactions">{noResults("transactions")}</EmptyNote>
          ) : (
            <EmptyNote title="No transactions">
              Payments your customers make will show up here.
            </EmptyNote>
          )
        }
      />

      <DetailSheet
        open={selected !== null}
        onOpenChange={(o) => !o && setSelected(null)}
        title={selected ? money(selected.amount, selected.currency) : ""}
        subtitle={selected?.reference}
        rows={
          selected
            ? [
                ["Status", <StatusBadge key="s" status={selected.status} />],
                [
                  "Reference",
                  <span key="r" className="font-mono text-[12px]">
                    {selected.reference}
                  </span>,
                ],
                ["Provider reference", selected.provider_reference ?? "—"],
                ["Receipt", selected.receipt ?? "—"],
                ["Channel", channelName(selected.provider)],
                ["Customer", selected.customer ?? "—"],
                ["Amount", money(selected.amount, selected.currency)],
                ["Fees", money(selected.fee_amount, selected.currency)],
                ["You receive", money(selected.net_amount, selected.currency)],
                ["Date", selected.created_at ? dateTime(selected.created_at) : "—"],
              ]
            : []
        }
      >
        {selected && !selected.livemode && selected.status === "pending" ? (
          // Test mode stands in for the customer, as Paystack's test cards do.
          <div className="grid grid-cols-2 gap-2">
            {(["success", "failed"] as const).map((outcome) => (
              <LiveButton
                key={outcome}
                variant={outcome === "success" ? "primary" : "secondary"}
                onClick={() => {
                  liveApi.simulatePayment(selected.reference, outcome).then(
                    (res) => {
                      setSelected(res.data);
                      void queryClient.invalidateQueries();
                      toast.success(
                        outcome === "success"
                          ? "Test payment marked as paid"
                          : "Test payment failed",
                      );
                    },
                    (err: unknown) =>
                      toast.error(errorText(err, "Couldn't update the test payment")),
                  );
                }}
              >
                {outcome === "success" ? "Mark as paid" : "Mark as failed"}
              </LiveButton>
            ))}
          </div>
        ) : null}
        {selected?.status === "success" ? (
          <LiveButton
            icon={Undo2}
            className="w-full"
            onClick={() => {
              setRefunding(selected);
              setSelected(null);
            }}
          >
            Refund this payment
          </LiveButton>
        ) : null}
      </DetailSheet>

      <FormDialog
        open={refunding !== null}
        onOpenChange={(o) => !o && setRefunding(null)}
        title="Refund payment"
        description={
          refunding
            ? `${refunding.reference} · ${money(refunding.amount, refunding.currency)}`
            : undefined
        }
        fields={[
          {
            id: "type",
            label: "Refund type",
            type: "select",
            options: [
              { value: "full", label: "Full refund" },
              { value: "partial", label: "Partial refund" },
            ],
          },
          {
            id: "amount",
            label: `Amount (${refunding?.currency ?? "KES"})`,
            type: "money",
            hint: "Only used for a partial refund.",
            optional: true,
          },
          { id: "reason", label: "Reason", type: "textarea", optional: true },
        ]}
        initial={{ type: "full" }}
        submitLabel="Refund"
        onSubmit={async (v) => {
          if (!refunding) return;
          const partial = v["type"] === "partial";
          const amount = partial ? toMinor(v["amount"]) : refunding.amount;
          if (partial && !(amount >= 100 && amount <= refunding.amount)) {
            throw new Error(
              `Enter an amount between 1 and ${money(refunding.amount, refunding.currency)}.`,
            );
          }
          await liveApi.createRefund({
            payment: refunding.reference,
            amount,
            type: partial ? "partial" : "full",
            ...(v["reason"] ? { reason: v["reason"] } : {}),
          });
          void queryClient.invalidateQueries({ queryKey: ["live", "refunds"] });
          toast.success("Refund queued");
        }}
      />
    </LivePage>
  );
}
