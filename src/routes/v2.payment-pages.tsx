import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Copy, ExternalLink, Plus } from "lucide-react";
import { useState } from "react";
import {
  EmptyNote,
  FormDialog,
  LiveButton,
  LivePage,
  LiveTable,
  Pager,
  StatusBadge,
  money,
  toMinor,
  useLiveQuery,
  type LiveColumn,
} from "@/components/app/live/ui";
import { liveApi, type LivePaymentPage } from "@/lib/live-api";
import { copyText } from "@/lib/actions";
import { shortDate } from "@/lib/format";

export const Route = createFileRoute("/v2/payment-pages")({
  head: () => ({ meta: [{ title: "Payment pages — ICOLINK" }] }),
  component: PaymentPagesPage,
});

/** The checkout page is served by this app, not the API host. */
const linkFor = (page: LivePaymentPage) =>
  typeof window === "undefined" ? page.url : `${window.location.origin}/pay/${page.id}`;

function PaymentPagesPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);
  const query = useLiveQuery(["payment-pages", page], () =>
    liveApi.paymentPages({ page, per_page: 20 }),
  );

  const columns: LiveColumn<LivePaymentPage>[] = [
    {
      key: "title",
      header: "Name",
      cell: (p) => <span className="font-medium text-lv-text">{p.title}</span>,
    },
    {
      key: "amount",
      header: "Amount",
      cell: (p) => <span className="numeric">{money(p.amount, p.currency)}</span>,
    },
    { key: "status", header: "Status", cell: (p) => <StatusBadge status={p.status} /> },
    {
      key: "uses",
      header: "Payments",
      align: "right",
      cell: (p) => <span className="numeric">{(p.uses ?? 0).toLocaleString("en-KE")}</span>,
      wide: true,
    },
    {
      key: "expires",
      header: "Expires",
      cell: (p) => (
        <span className="text-lv-muted">{p.expires ? shortDate(p.expires) : "Never"}</span>
      ),
      wide: true,
    },
    {
      key: "link",
      header: "",
      align: "right",
      cell: (p) => (
        <span className="inline-flex gap-[4px]">
          <LiveButton
            size="sm"
            variant="ghost"
            icon={Copy}
            aria-label={`Copy link to ${p.title}`}
            onClick={() => void copyText(linkFor(p), "Link copied")}
          />
          <a
            href={linkFor(p)}
            target="_blank"
            rel="noreferrer"
            aria-label={`Open ${p.title}`}
            className="grid size-[30px] place-items-center rounded-[8px] text-lv-body hover:bg-lv-soft"
          >
            <ExternalLink size={14} />
          </a>
        </span>
      ),
    },
  ];

  return (
    <LivePage
      title="Payment pages"
      description="Shareable links your customers can pay through with M-Pesa, Airtel Money or card — no website needed."
      actions={
        <LiveButton variant="primary" icon={Plus} onClick={() => setCreating(true)}>
          Create page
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
            title="No payment pages"
            action={
              <LiveButton variant="primary" icon={Plus} onClick={() => setCreating(true)}>
                Create page
              </LiveButton>
            }
          >
            Share the link on WhatsApp, social media or email to start collecting.
          </EmptyNote>
        }
      />

      <FormDialog
        open={creating}
        onOpenChange={setCreating}
        title="Create a payment page"
        description="A fixed-amount page. You'll get a link to share as soon as it's created."
        fields={[
          { id: "title", label: "Page name", placeholder: "Nairobi fun run entry" },
          { id: "amount", label: "Amount", type: "money", placeholder: "1500" },
          {
            id: "currency",
            label: "Currency",
            type: "select",
            options: [
              { value: "KES", label: "KES — Kenyan shilling" },
              { value: "USD", label: "USD — US dollar (card only)" },
            ],
          },
          { id: "expires", label: "Expires on", type: "date", optional: true },
        ]}
        initial={{ currency: "KES" }}
        submitLabel="Create page"
        onSubmit={async (v) => {
          const amount = toMinor(v["amount"]);
          if (!(amount >= 100)) throw new Error("The amount must be at least 1.00.");
          const res = await liveApi.createPaymentPage({
            title: (v["title"] ?? "").trim(),
            amount,
            currency: v["currency"] ?? "KES",
            ...(v["expires"] ? { expires: v["expires"] } : {}),
          });
          void queryClient.invalidateQueries({ queryKey: ["live", "payment-pages"] });
          void copyText(linkFor(res.data), "Page created — link copied");
        }}
      />
    </LivePage>
  );
}
