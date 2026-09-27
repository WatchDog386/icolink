import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useState } from "react";
import {
  DetailSheet,
  EmptyNote,
  FormDialog,
  LiveButton,
  LivePage,
  LiveTable,
  Pager,
  StatusBadge,
  channelName,
  humanize,
  money,
  toMinor,
  useLiveQuery,
  type LiveColumn,
} from "@/components/app/live/ui";
import { liveApi, type LiveRefund } from "@/lib/live-api";
import { toast } from "@/lib/actions";
import { shortDate } from "@/lib/format";

export const Route = createFileRoute("/v2/refunds")({
  head: () => ({ meta: [{ title: "Refunds — TrioPay" }] }),
  component: RefundsPage,
});

function RefundsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);
  const [selected, setSelected] = useState<LiveRefund | null>(null);

  const query = useLiveQuery(["refunds", page], () => liveApi.refunds({ page, per_page: 20 }));

  const columns: LiveColumn<LiveRefund>[] = [
    {
      key: "amount",
      header: "Amount",
      cell: (r) => (
        <span className="numeric font-medium text-lv-text">{money(r.amount, r.currency)}</span>
      ),
    },
    { key: "status", header: "Status", cell: (r) => <StatusBadge status={r.status} /> },
    { key: "type", header: "Type", cell: (r) => humanize(r.type), wide: true },
    {
      key: "payment",
      header: "Transaction",
      cell: (r) => <span className="font-mono text-[12px] text-lv-muted">{r.payment ?? "—"}</span>,
    },
    {
      key: "id",
      header: "Refund ID",
      cell: (r) => <span className="font-mono text-[12px] text-lv-muted">{r.id}</span>,
      wide: true,
    },
    {
      key: "date",
      header: "Date",
      align: "right",
      cell: (r) => <span className="text-lv-muted">{r.created ? shortDate(r.created) : "—"}</span>,
    },
  ];

  return (
    <LivePage
      title="Refunds"
      description="Money returned to customers, in full or in part."
      actions={
        <LiveButton variant="primary" icon={Plus} onClick={() => setCreating(true)}>
          New refund
        </LiveButton>
      }
      footer={<Pager meta={query.data?.meta} onPage={setPage} />}
    >
      <LiveTable
        columns={columns}
        rows={query.data?.data}
        rowKey={(r) => r.id}
        loading={query.isLoading}
        error={query.error}
        onRetry={() => void query.refetch()}
        onRowClick={setSelected}
        empty={
          <EmptyNote title="No refunds">
            Refund a successful payment from here or from its transaction.
          </EmptyNote>
        }
      />

      <DetailSheet
        open={selected !== null}
        onOpenChange={(o) => !o && setSelected(null)}
        title={selected ? money(selected.amount, selected.currency) : ""}
        subtitle={selected?.id}
        rows={
          selected
            ? [
                ["Status", <StatusBadge key="s" status={selected.status} />],
                ...(selected.failure_reason
                  ? ([["Why it failed", selected.failure_reason]] as [string, string][])
                  : []),
                ["Type", humanize(selected.type)],
                ["Transaction", selected.payment ?? "—"],
                [
                  "Transaction amount",
                  selected.transaction_amount == null
                    ? "—"
                    : money(selected.transaction_amount, selected.currency),
                ],
                ["Refunded to", selected.channel ? channelName(selected.channel) : "—"],
                ["Customer", selected.customer ?? "—"],
                ["Reason", selected.reason ?? "—"],
                ["Requested", selected.created ? shortDate(selected.created) : "—"],
                ["Completed", selected.completed_at ? shortDate(selected.completed_at) : "—"],
              ]
            : []
        }
      >
        {selected?.status === "processing" && selected.awaiting_operator ? (
          <p className="rounded-[8px] bg-lv-soft px-[12px] py-[10px] text-[13px] text-lv-body">
            This channel has no automatic refunds yet, so the TrioPay team sends it by hand during
            business hours. The money has left your balance.
          </p>
        ) : selected?.status === "failed" ? (
          <p className="rounded-[8px] bg-lv-soft px-[12px] py-[10px] text-[13px] text-lv-body">
            The refund amount is back in your balance. You can try again or refund the customer
            another way.
          </p>
        ) : null}
      </DetailSheet>

      <FormDialog
        open={creating}
        onOpenChange={setCreating}
        title="New refund"
        description="Refunds go back through the channel the customer paid with."
        fields={[
          {
            id: "payment",
            label: "Transaction reference",
            placeholder: "ORDER-10234",
            hint: "Find it in Transactions.",
          },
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
            label: "Amount",
            type: "money",
            optional: true,
            hint: "Only used for a partial refund.",
          },
          { id: "reason", label: "Reason", type: "textarea", optional: true },
        ]}
        initial={{ type: "full" }}
        submitLabel="Refund"
        onSubmit={async (v) => {
          const partial = v["type"] === "partial";
          const amount = toMinor(v["amount"]);
          if (partial && !(amount >= 100)) {
            throw new Error("Enter the amount to refund, at least 1.00.");
          }
          const { data } = await liveApi.createRefund({
            payment: (v["payment"] ?? "").trim(),
            // A full refund returns whatever is left of the payment.
            ...(partial ? { amount } : {}),
            type: partial ? "partial" : "full",
            ...(v["reason"] ? { reason: v["reason"] } : {}),
          });
          void queryClient.invalidateQueries({ queryKey: ["live", "refunds"] });
          void queryClient.invalidateQueries({ queryKey: ["live", "balance"] });
          if (data.status === "failed") {
            toast.error(
              `The refund failed${data.failure_reason ? `: ${data.failure_reason}` : ""}. The money is back in your balance.`,
            );
          } else {
            toast.success(
              data.status === "success"
                ? `${money(data.amount, data.currency)} refunded`
                : `Refund of ${money(data.amount, data.currency)} is on its way`,
            );
          }
        }}
      />
    </LivePage>
  );
}
