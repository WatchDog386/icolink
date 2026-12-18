import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/app/Button";
import { DataTable, type Column } from "@/components/app/DataTable";
import { NewItemDialog } from "@/components/app/NewItemDialog";
import { DetailRow, Page } from "@/components/app/PageHeader";
import { StatusPill } from "@/components/app/StatusPill";
import { FilterMenu, SearchField, ToolbarDivider } from "@/components/app/Toolbar";
import { ApiError } from "@/lib/api";
import { liveApi, type LivePaymentPage } from "@/lib/live-api";
import { formatMoney } from "@/lib/mock";
import { shortDate } from "@/lib/format";
import { copyText, toast } from "@/lib/actions";

export const Route = createFileRoute("/dashboard/payment-links")({
  head: () => ({
    meta: [
      { title: "Payment Pages — ICOLINK" },
      {
        name: "description",
        content: "Shareable pages that take payments with M-Pesa, Airtel Money or card.",
      },
      { property: "og:title", content: "Payment Pages — ICOLINK" },
      {
        property: "og:description",
        content: "Hosted checkout pages you can share as a link, with no website needed.",
      },
    ],
  }),
  component: PaymentPages,
});

type PaymentPage = LivePaymentPage;

/** Pages are served by this app at /pay/<id>, whatever the API host is. */
const linkFor = (p: PaymentPage) =>
  typeof window === "undefined" ? p.url : `${window.location.origin}/pay/${p.id}`;

function PageDetail({ page: p, onBack }: { page: PaymentPage; onBack: () => void }) {
  const url = linkFor(p);
  return (
    <Page
      title="Payment Pages"
      crumbs={[{ label: "Pages", onClick: onBack }, { label: p.title }]}
      surface="white"
    >
      <div className="max-w-[560px]">
        <p className="text-[14px] text-dash-muted">Page Name</p>
        <p className="mt-[4px] text-[20px] text-dash-text">{p.title}</p>

        <div className="mt-[18px] flex">
          <input
            readOnly
            value={url}
            aria-label="Page link"
            className="numeric h-[36px] min-w-0 flex-1 rounded-l-[3px] border border-r-0 border-[#e3e3e3] bg-[#fafafa] px-[12px] text-[14px] text-dash-muted outline-none"
          />
          <button
            onClick={() => void copyText(url, "Page link copied")}
            className="h-[36px] rounded-r-[3px] border border-dash-line bg-[#f7f7f7] px-[14px] text-[14px] font-medium text-dash-text hover:bg-[#efefef]"
          >
            Copy Link
          </button>
        </div>

        <div className="mt-[18px] border-t border-dash-line">
          <DetailRow label="Status" value={<StatusPill status={p.status} />} />
          <DetailRow label="Currency" value={p.currency} />
          <DetailRow label="Amount" value={formatMoney(p.amount, p.currency)} />
          <DetailRow label="Payments" value={(p.uses ?? 0).toLocaleString("en-KE")} />
          <DetailRow label="Expires" value={p.expires ? shortDate(p.expires) : "Never"} />
          <DetailRow label="Created On" value={p.created ? shortDate(p.created) : "—"} />
        </div>

        <div className="mt-[24px] flex flex-wrap gap-[10px]">
          <Button variant="secondary" onClick={() => window.open(url, "_blank")}>
            Preview Page
          </Button>
        </div>
      </div>
    </Page>
  );
}

function PaymentPages() {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["live", "payment-pages", "classic"],
    queryFn: () => liveApi.paymentPages({ per_page: 200 }),
  });
  const rows = useMemo(() => query.data?.data ?? [], [query.data]);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({ status: "" });
  const [creating, setCreating] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter(
      (p) =>
        (!filters["status"] || p.status.toLowerCase() === filters["status"]) &&
        (!q || `${p.title} ${p.id}`.toLowerCase().includes(q)),
    );
  }, [rows, search, filters]);

  const selected = rows.find((p) => p.id === selectedId);
  if (selected) return <PageDetail page={selected} onBack={() => setSelectedId(null)} />;

  const columns: Column<PaymentPage>[] = [
    { key: "name", header: "Name", cell: (r) => r.title },
    {
      key: "amount",
      header: "Amount",
      cell: (r) => <span className="numeric">{formatMoney(r.amount, r.currency)}</span>,
    },
    {
      key: "payments",
      header: "Payments",
      cell: (r) => <span className="numeric">{(r.uses ?? 0).toLocaleString("en-KE")}</span>,
    },
    { key: "created", header: "Created", cell: (r) => (r.created ? shortDate(r.created) : "—") },
    {
      key: "link",
      header: "Link",
      cell: (r) => (
        <span className="inline-flex items-center gap-[16px]">
          <a
            href={linkFor(r)}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="text-dash-blue hover:underline"
          >
            Preview
          </a>
          <button
            onClick={(e) => {
              e.stopPropagation();
              void copyText(linkFor(r), "Page link copied");
            }}
            className="text-dash-muted hover:text-dash-text"
          >
            Copy link
          </button>
        </span>
      ),
    },
  ];

  const newButton = (
    <Button icon={Plus} onClick={() => setCreating(true)}>
      New Page
    </Button>
  );

  return (
    <Page
      title="Pages"
      count={visible.length}
      help="Payment pages are hosted checkout pages you can share as a link, with no website needed."
      filters={
        <>
          <FilterMenu
            fields={[
              {
                id: "status",
                label: "Status",
                options: [
                  { value: "", label: "All pages" },
                  { value: "active", label: "Active" },
                  { value: "inactive", label: "Inactive" },
                ],
              },
            ]}
            values={filters}
            onApply={setFilters}
          />
          <ToolbarDivider />
          <SearchField
            value={search}
            onChange={setSearch}
            placeholder="Search pages"
            className="sm:w-[200px]"
          />
        </>
      }
      actions={newButton}
    >
      <DataTable
        columns={columns}
        rows={visible}
        caption="Payment pages"
        status={(p) => p.status}
        onRowClick={(p) => setSelectedId(p.id)}
        pageSize={10}
        noun="pages"
        loading={query.isLoading}
        emptyTitle={query.error ? "Couldn't load payment pages" : "No payment pages"}
        emptyDescription={
          query.error
            ? "Check your connection and try again."
            : "Create a page to collect payments with a link — no website needed."
        }
        emptyAction={newButton}
      />

      <NewItemDialog
        open={creating}
        onOpenChange={setCreating}
        title="New Payment Page"
        description="A fixed-amount page. It goes live as soon as you create it."
        fields={[
          { id: "title", label: "Page name", placeholder: "Duka Fresh Deliveries" },
          { id: "amount", label: "Amount (KES)", type: "number", placeholder: "1500" },
          { id: "expires", label: "Expires on", type: "date", required: false },
        ]}
        submitLabel="Create Page"
        onSubmit={(v) => {
          const amount = Math.round((parseFloat(v["amount"] ?? "") || 0) * 100);
          if (amount < 100) {
            toast.error("The amount must be at least KES 1.00");
            return false;
          }
          const title = (v["title"] ?? "").trim();
          void liveApi
            .createPaymentPage({
              title,
              amount,
              currency: "KES",
              ...(v["expires"] ? { expires: v["expires"] } : {}),
            })
            .then(
              (res) => {
                void queryClient.invalidateQueries({ queryKey: ["live", "payment-pages"] });
                setCreating(false);
                void copyText(linkFor(res.data), `"${title}" is live — link copied`);
              },
              (err: unknown) =>
                toast.error(err instanceof ApiError ? err.message : "Couldn't create the page"),
            );
          // Closes once the API accepts it.
          return false;
        }}
      />
    </Page>
  );
}
