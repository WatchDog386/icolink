import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  ChipSelect,
  DetailSheet,
  EmptyNote,
  LivePage,
  LiveTable,
  Pager,
  StatusBadge,
  TextLink,
  money,
  noResults,
  useLiveQuery,
  type LiveColumn,
} from "@/components/app/live/ui";
import { liveApi, type LiveDispute } from "@/lib/live-api";
import { shortDate } from "@/lib/format";

export const Route = createFileRoute("/v2/disputes")({
  head: () => ({ meta: [{ title: "Disputes — TrioPay" }] }),
  component: DisputesPage,
});

const OPEN = ["needs_response", "under_review"];

function DisputesPage() {
  const [page, setPage] = useState(1);
  const [show, setShow] = useState("");
  const [selected, setSelected] = useState<LiveDispute | null>(null);

  const query = useLiveQuery(["disputes", page], () => liveApi.disputes({ page, per_page: 20 }));
  // The API has no status filter for disputes, so this narrows the page in hand.
  const rows = query.data?.data.filter((d) =>
    show === "open" ? OPEN.includes(d.status) : show === "closed" ? !OPEN.includes(d.status) : true,
  );

  const columns: LiveColumn<LiveDispute>[] = [
    {
      key: "amount",
      header: "Amount",
      cell: (d) => (
        <span className="numeric font-medium text-lv-text">{money(d.amount, d.currency)}</span>
      ),
    },
    { key: "status", header: "Status", cell: (d) => <StatusBadge status={d.status} /> },
    {
      key: "customer",
      header: "Customer",
      cell: (d) => <span className="block max-w-[220px] truncate">{d.customer ?? "—"}</span>,
    },
    { key: "reason", header: "Reason", cell: (d) => d.reason ?? "—", wide: true },
    {
      key: "payment",
      header: "Transaction",
      cell: (d) => <span className="font-mono text-[12px] text-lv-muted">{d.payment ?? "—"}</span>,
      wide: true,
    },
    {
      key: "date",
      header: "Opened",
      align: "right",
      cell: (d) => <span className="text-lv-muted">{d.created ? shortDate(d.created) : "—"}</span>,
    },
  ];

  return (
    <LivePage
      title="Disputes"
      description="Chargebacks and fraud claims raised by customers or their banks."
      toolbar={
        <ChipSelect
          label="Show"
          value={show}
          onChange={setShow}
          options={[
            { value: "", label: "All" },
            { value: "open", label: "Needs attention" },
            { value: "closed", label: "Closed" },
          ]}
        />
      }
      footer={<Pager meta={query.data?.meta} onPage={setPage} />}
    >
      <LiveTable
        columns={columns}
        rows={rows}
        rowKey={(d) => d.id}
        loading={query.isLoading}
        error={query.error}
        onRetry={() => void query.refetch()}
        onRowClick={setSelected}
        empty={
          show ? (
            <EmptyNote title="No disputes">{noResults("disputes")}</EmptyNote>
          ) : (
            <EmptyNote title="No disputes">
              If a customer disputes a payment, it shows up here with a deadline to respond.
            </EmptyNote>
          )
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
                ["Reason", selected.reason ?? "—"],
                ["Customer", selected.customer ?? "—"],
                ["Transaction", selected.payment ?? "—"],
                ["Opened", selected.created ? shortDate(selected.created) : "—"],
              ]
            : []
        }
      >
        {selected && OPEN.includes(selected.status) ? (
          <p className="rounded-[10px] bg-lv-amber-soft px-[14px] py-[10px] text-[13px] leading-[19px] text-lv-amber">
            Reply to the dispute email with proof of delivery or service — receipts, delivery notes
            or messages with the customer. Make sure your{" "}
            <TextLink to="/v2/settings/contact">dispute email</TextLink> is up to date.
          </p>
        ) : null}
      </DetailSheet>
    </LivePage>
  );
}
