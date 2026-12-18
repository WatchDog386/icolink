import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Send } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  DetailSheet,
  EmptyNote,
  FormDialog,
  LiveButton,
  LivePage,
  LiveTable,
  Pager,
  StatusBadge,
  TextLink,
  money,
  toMinor,
  useLiveQuery,
  type LiveColumn,
} from "@/components/app/live/ui";
import { recipientType, useRecipients } from "@/components/app/live/recipients";
import { liveApi, type LiveTransfer } from "@/lib/live-api";
import { toast } from "@/lib/actions";
import { shortDate } from "@/lib/format";

export const Route = createFileRoute("/v2/transfers/single")({
  validateSearch: (s: Record<string, unknown>): { to?: string } =>
    typeof s["to"] === "string" ? { to: s["to"] } : {},
  head: () => ({ meta: [{ title: "Transfers — ICOLINK" }] }),
  component: TransfersPage,
});

/** The recipient's name, or the channel text when the recipient was removed. */
const payee = (t: LiveTransfer) => t.recipient?.name ?? t.channel;

function TransfersPage() {
  const { to } = Route.useSearch();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const recipientsQuery = useRecipients();
  const recipients = useMemo(() => recipientsQuery.data?.data ?? [], [recipientsQuery.data]);
  const [page, setPage] = useState(1);
  const [sending, setSending] = useState(false);
  const [selected, setSelected] = useState<LiveTransfer | null>(null);

  const query = useLiveQuery(["transfers", page], () => liveApi.transfers({ page, per_page: 20 }));
  const balance = useLiveQuery(["balance", "KES"], () =>
    liveApi.balanceHistory({ currency: "KES" }),
  );
  const available = balance.data?.balance;

  // "Send money" on a recipient lands here with ?to=… and opens the form.
  useEffect(() => {
    if (to && recipients.some((r) => r.id === to)) setSending(true);
  }, [to, recipients]);

  const open = () => {
    if (recipientsQuery.data && !recipients.length) {
      toast.info("Add who you're paying first.");
      void navigate({ to: "/v2/transfer-recipients" });
      return;
    }
    setSending(true);
  };

  const columns: LiveColumn<LiveTransfer>[] = [
    {
      key: "amount",
      header: "Amount",
      cell: (t) => (
        <span className="numeric font-medium text-lv-text">{money(t.amount, t.currency)}</span>
      ),
    },
    { key: "status", header: "Status", cell: (t) => <StatusBadge status={t.status} /> },
    {
      key: "to",
      header: "Recipient",
      cell: (t) => <span className="block max-w-[280px] truncate">{payee(t)}</span>,
    },
    {
      key: "id",
      header: "Reference",
      cell: (t) => <span className="font-mono text-[12px] text-lv-muted">{t.id}</span>,
      wide: true,
    },
    {
      key: "date",
      header: "Date",
      align: "right",
      cell: (t) => (
        <span className="text-lv-muted">{t.requested ? shortDate(t.requested) : "—"}</span>
      ),
    },
  ];

  return (
    <LivePage
      title="Transfers"
      description={
        available === undefined ? (
          "Money you've sent from your balance to your recipients."
        ) : (
          <>
            Available balance:{" "}
            <span className="numeric font-medium text-lv-text">{money(available)}</span> ·{" "}
            <TextLink to="/v2/balance/history">Balance history</TextLink>
          </>
        )
      }
      actions={
        <LiveButton variant="primary" icon={Send} onClick={open}>
          Send money
        </LiveButton>
      }
      footer={<Pager meta={query.data?.meta} onPage={setPage} />}
    >
      <LiveTable
        columns={columns}
        rows={query.data?.data}
        rowKey={(t) => t.id}
        loading={query.isLoading}
        error={query.error}
        onRetry={() => void query.refetch()}
        onRowClick={setSelected}
        empty={
          <EmptyNote title="No transfers">
            Pay suppliers, staff and partners straight from your ICOLINK balance.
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
                ["Recipient", payee(selected)],
                ...(selected.recipient
                  ? ([
                      [
                        "Paid to",
                        `${selected.recipient.type === "bank" ? (selected.recipient.bank ?? "Bank") : recipientType(selected.recipient.type)} ${selected.recipient.account}`,
                      ],
                    ] as [string, string][])
                  : []),
                ["Reason", selected.reason ?? "—"],
                ["Provider reference", selected.reference ?? "—"],
                ["Requested", selected.requested ? shortDate(selected.requested) : "—"],
                ["Completed", selected.settled_at ? shortDate(selected.settled_at) : "—"],
              ]
            : []
        }
      >
        {selected?.status === "processing" && selected.awaiting_operator ? (
          <p className="rounded-[8px] bg-lv-soft px-[12px] py-[10px] text-[13px] text-lv-body">
            Bank transfers are sent by the ICOLINK team during business hours. The money has left
            your balance and this updates once it's sent.
          </p>
        ) : null}
      </DetailSheet>

      <FormDialog
        open={sending}
        onOpenChange={(o) => {
          setSending(o);
          if (!o && to) void navigate({ to: "/v2/transfers/single", search: {}, replace: true });
        }}
        title="Send money"
        description={available === undefined ? undefined : `Available balance: ${money(available)}`}
        fields={[
          {
            id: "recipient",
            label: "Recipient",
            type: "select",
            options: recipients.map((r) => ({
              value: r.id,
              label: `${r.name} — ${r.type === "bank" ? (r.bank ?? "Bank") : recipientType(r.type)} ${r.account}`,
            })),
          },
          { id: "amount", label: "Amount (KES)", type: "money", placeholder: "2500" },
          { id: "reason", label: "Reason", placeholder: "Stock for October", optional: true },
        ]}
        initial={to ? { recipient: to } : undefined}
        submitLabel="Send"
        onSubmit={async (v) => {
          const recipient = recipients.find((r) => r.id === v["recipient"]);
          if (!recipient) throw new Error("Choose a recipient.");
          const amount = toMinor(v["amount"]);
          if (!(amount >= 100)) throw new Error("The amount must be at least KES 1.00.");
          if (available !== undefined && amount > available) {
            throw new Error(`That's more than your available balance of ${money(available)}.`);
          }
          const reason = v["reason"]?.trim();
          const { data } = await liveApi.createTransfer({
            recipient: recipient.id,
            amount,
            currency: "KES",
            ...(reason ? { reason } : {}),
          });
          void queryClient.invalidateQueries({ queryKey: ["live", "transfers"] });
          void queryClient.invalidateQueries({ queryKey: ["live", "balance"] });
          if (data.status === "failed") {
            toast.error(
              `The transfer to ${recipient.name} failed${data.failure_reason ? `: ${data.failure_reason}` : ""}. The money is back in your balance.`,
            );
          } else {
            toast.success(
              data.status === "success"
                ? `${money(amount)} sent to ${recipient.name}`
                : `${money(amount)} to ${recipient.name} is on its way`,
            );
          }
        }}
      />
    </LivePage>
  );
}
