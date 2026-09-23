import { createFileRoute } from "@tanstack/react-router";
import { Plus, RefreshCw, ShoppingBag, Wallet } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/app/Button";
import { DataTable, type Column } from "@/components/app/DataTable";
import {
  NewItemDialog,
  modalCls,
  modalDescCls,
  modalTitleCls,
} from "@/components/app/NewItemDialog";
import { DetailRow, EmptyState, Page, Tabs, Toggle } from "@/components/app/PageHeader";
import { StatusDot, TypePill } from "@/components/app/StatusPill";
import { FilterMenu, SearchField, ToolbarDivider } from "@/components/app/Toolbar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { customerName, formatMoney, paymentLinks as seed, payments, plans } from "@/lib/mock";
import { longDateTime, shortDate } from "@/lib/format";
import { copyText, toast } from "@/lib/actions";

export const Route = createFileRoute("/dashboard/payment-links")({
  head: () => ({
    meta: [
      { title: "Payment Pages — TrioPay" },
      {
        name: "description",
        content: "Shareable pages that take one-time payments, subscriptions or product orders.",
      },
      { property: "og:title", content: "Payment Pages — TrioPay" },
      {
        property: "og:description",
        content: "Get paid with a link you can share on WhatsApp, SMS or social media.",
      },
    ],
  }),
  component: PaymentPages,
});

type PaymentPage = (typeof seed)[number];
type PageType = "Payment" | "Subscription" | "Product";

const BASE_URL = "pay.triopay.io/";

const PAGE_TYPES: { type: PageType; title: string; detail: string; icon: typeof Wallet }[] = [
  {
    type: "Payment",
    title: "One-time Payment",
    detail: "Create a simple page for your customers to pay you.",
    icon: Wallet,
  },
  {
    type: "Subscription",
    title: "Subscription Payment",
    detail: "Create a page for recurring payments and subscriptions.",
    icon: RefreshCw,
  },
  {
    type: "Product",
    title: "Product Payment",
    detail: "Create a page to sell one or more products from your inventory.",
    icon: ShoppingBag,
  },
];

/** Paystack's "New Payment Page" chooser: three page types, each with "Choose". */
function TypeChooser({
  open,
  onOpenChange,
  onChoose,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onChoose: (t: PageType) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={modalCls}>
        <DialogHeader>
          <DialogTitle className={modalTitleCls}>New Payment Page</DialogTitle>
          <DialogDescription className={modalDescCls}>
            What kind of page do you want to create?
          </DialogDescription>
        </DialogHeader>
        <ul className="divide-y divide-dash-line">
          {PAGE_TYPES.map((t) => (
            <li key={t.type} className="flex items-center gap-[16px] py-[16px]">
              <t.icon
                size={26}
                strokeWidth={1.4}
                className="shrink-0 text-dash-green"
                aria-hidden
              />
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-medium text-dash-text">{t.title}</span>
                <span className="block text-[13px] leading-[18px] text-dash-muted">{t.detail}</span>
              </span>
              <Button variant="secondary" size="sm" onClick={() => onChoose(t.type)}>
                Choose
              </Button>
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  );
}

function PageDetail({
  page: p,
  onBack,
  onChange,
  onDelete,
}: {
  page: PaymentPage;
  onBack: () => void;
  onChange: (next: PaymentPage) => void;
  onDelete: () => void;
}) {
  const url = `${BASE_URL}${p.slug}`;
  // Fixture payments have no page; show a few for the busiest pages only.
  const recent = p.payments > 40 ? payments.filter((x) => x.status === "SUCCESS").slice(0, 5) : [];

  return (
    <Page
      title="Payment Pages"
      crumbs={[{ label: "Pages", onClick: onBack }, { label: p.title }]}
      surface="white"
      railWidth="half"
      rail={
        <div className="px-[16px] pb-[40px] sm:px-[30px]">
          <Tabs
            tabs={[{ id: "recent", label: "Recent Payments" }]}
            value="recent"
            className="mt-[14px]"
          />
          {recent.length === 0 ? (
            <EmptyState
              compact
              title="No transactions"
              description="No payments have been made on this page."
            />
          ) : (
            <ul className="mt-[8px]">
              {recent.map((x) => (
                <li
                  key={x.id}
                  className="flex items-center gap-[14px] border-b border-dash-row py-[14px] text-[14px] last:border-0"
                >
                  <StatusDot status={x.status} />
                  <span className="numeric w-[110px] font-semibold">{formatMoney(x.amount)}</span>
                  <span className="min-w-0 flex-1 truncate">{customerName(x.customer)}</span>
                  <span className="hidden text-dash-muted xl:inline">
                    {longDateTime(x.created_at)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      }
    >
      <div className="max-w-[560px]">
        <p className="text-[14px] text-dash-muted">Page Name</p>
        <p className="mt-[4px] text-[20px] text-dash-text">{p.title}</p>

        <div className="mt-[18px] flex">
          <input
            readOnly
            value={`https://${url}`}
            aria-label="Page link"
            className="numeric h-[36px] min-w-0 flex-1 rounded-l-[3px] border border-r-0 border-[#e3e3e3] bg-[#fafafa] px-[12px] text-[14px] text-dash-muted outline-none"
          />
          <button
            onClick={() => void copyText(`https://${url}`, "Page link copied")}
            className="h-[36px] rounded-r-[3px] border border-dash-line bg-[#f7f7f7] px-[14px] text-[14px] font-medium text-dash-text hover:bg-[#efefef]"
          >
            Copy Link
          </button>
        </div>

        <div className="mt-[18px] border-t border-dash-line">
          <DetailRow
            label="Status"
            value={
              <span className="inline-flex items-center gap-[10px]">
                <Toggle
                  label="Published"
                  checked={p.status === "ACTIVE"}
                  onChange={(on) => {
                    onChange({ ...p, status: on ? "ACTIVE" : "INACTIVE" });
                    toast.success(
                      on ? `${p.title} is live again` : `${p.title} no longer takes payments`,
                    );
                  }}
                />
                {p.status === "ACTIVE" ? "Published" : "Unpublished"}
              </span>
            }
          />
          <DetailRow label="Page Type" value={p.type} />
          <DetailRow label="Currency" value="KES" />
          <DetailRow label="Amount" value={p.amount ? formatMoney(p.amount) : "Customer decides"} />
          <DetailRow label="Description" value={p.description} />
          <DetailRow label="Payments" value={p.payments} />
          <DetailRow label="Created On" value={shortDate(p.created)} />
        </div>

        <div className="mt-[24px] flex flex-wrap gap-[10px]">
          <Button variant="secondary" onClick={() => window.open(`/pay/${p.slug}`, "_blank")}>
            Preview Page
          </Button>
          <Button variant="danger" onClick={onDelete}>
            Delete
          </Button>
        </div>
      </div>
    </Page>
  );
}

function PaymentPages() {
  const [rows, setRows] = useState(seed);
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({ type: "", status: "" });
  const [chooserOpen, setChooserOpen] = useState(false);
  const [creating, setCreating] = useState<PageType | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter(
      (p) =>
        (!filters["type"] || p.type === filters["type"]) &&
        (!filters["status"] || p.status === filters["status"]) &&
        (!q || `${p.title} ${p.slug}`.toLowerCase().includes(q)),
    );
  }, [rows, query, filters]);

  const selected = rows.find((p) => p.id === selectedId);
  if (selected) {
    return (
      <PageDetail
        page={selected}
        onBack={() => setSelectedId(null)}
        onChange={(next) => setRows((prev) => prev.map((p) => (p.id === next.id ? next : p)))}
        onDelete={() => {
          setRows((prev) => prev.filter((p) => p.id !== selected.id));
          setSelectedId(null);
          toast.success(`${selected.title} was deleted`);
        }}
      />
    );
  }

  const columns: Column<PaymentPage>[] = [
    { key: "name", header: "Name", cell: (r) => r.title },
    { key: "type", header: "Type", cell: (r) => <TypePill>{r.type}</TypePill> },
    {
      key: "amount",
      header: "Amount",
      cell: (r) => (r.amount ? <span className="numeric">{formatMoney(r.amount)}</span> : "-"),
    },
    { key: "created", header: "Created", cell: (r) => shortDate(r.created) },
    {
      key: "link",
      header: "Link",
      cell: (r) => (
        <span className="inline-flex items-center gap-[16px]">
          <a
            href={`/pay/${r.slug}`}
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
              void copyText(`https://${BASE_URL}${r.slug}`, "Page link copied");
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
    <Button icon={Plus} onClick={() => setChooserOpen(true)}>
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
                id: "type",
                label: "Type",
                options: [
                  { value: "", label: "All types" },
                  ...PAGE_TYPES.map((t) => ({ value: t.type, label: t.type })),
                ],
              },
              {
                id: "status",
                label: "Status",
                options: [
                  { value: "", label: "All pages" },
                  { value: "ACTIVE", label: "Published" },
                  { value: "INACTIVE", label: "Unpublished" },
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
        emptyTitle="No payment pages"
        emptyDescription="Create a page to collect payments with a link — no website needed."
        emptyAction={newButton}
      />

      <TypeChooser
        open={chooserOpen}
        onOpenChange={setChooserOpen}
        onChoose={(t) => {
          setChooserOpen(false);
          setCreating(t);
        }}
      />

      <NewItemDialog
        key={creating ?? "none"}
        open={creating !== null}
        onOpenChange={(o) => (o ? null : setCreating(null))}
        title={PAGE_TYPES.find((t) => t.type === creating)?.title ?? "New Page"}
        description="Your page goes live as soon as you create it."
        fields={[
          { id: "title", label: "Page name", placeholder: "Duka Fresh Deliveries" },
          {
            id: "description",
            label: "Description",
            type: "textarea",
            required: false,
            placeholder: "Tell customers what they're paying for",
          },
          creating === "Subscription"
            ? {
                id: "plan",
                label: "Plan",
                placeholder: "Choose a plan",
                options: plans
                  .filter((p) => p.status === "ACTIVE")
                  .map((p) => ({ value: p.id, label: `${p.name} — ${formatMoney(p.amount)}` })),
              }
            : {
                id: "amount",
                label: "Amount (KES)",
                type: "number",
                required: false,
                placeholder: "Leave empty to let customers enter an amount",
              },
          {
            id: "slug",
            label: "Custom link",
            required: false,
            placeholder: "veg-box",
            hint: `Your page will live at ${BASE_URL}your-link`,
          },
        ]}
        submitLabel="Create Page"
        onSubmit={(v) => {
          const type = creating ?? "Payment";
          const plan = plans.find((p) => p.id === v["plan"]);
          const typed = parseFloat(v["amount"] ?? "");
          const title = v["title"]!.trim();
          const slug =
            v["slug"]?.trim() ||
            title
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/^-|-$/g, "");
          setRows((prev) => [
            {
              id: `lnk_${Date.now().toString(36)}`,
              title,
              type,
              amount: plan ? plan.amount : typed > 0 ? Math.round(typed * 100) : null,
              slug,
              payments: 0,
              status: "ACTIVE",
              created: new Date().toISOString().slice(0, 10),
              description: v["description"]?.trim() || title,
            },
            ...prev,
          ]);
          toast.success(`"${title}" is live at ${BASE_URL}${slug}`);
        }}
      />
    </Page>
  );
}
