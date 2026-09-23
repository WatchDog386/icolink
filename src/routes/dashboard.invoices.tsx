import { createFileRoute } from "@tanstack/react-router";
import { Folder, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/app/Button";
import { DataTable, type Column } from "@/components/app/DataTable";
import {
  DialogActions,
  fieldCls,
  modalCls,
  modalDescCls,
  modalTitleCls,
} from "@/components/app/NewItemDialog";
import { Card, DetailRow, EmptyState, Page, RailRow, RailStat } from "@/components/app/PageHeader";
import { StatusPill, StatusText } from "@/components/app/StatusPill";
import { FilterMenu, SearchField, ToolbarDivider } from "@/components/app/Toolbar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatMoney, invoices as seed } from "@/lib/mock";
import { shortDate } from "@/lib/format";
import { copyText, toast } from "@/lib/actions";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dashboard/invoices")({
  head: () => ({
    meta: [
      { title: "Invoices — TrioPay" },
      {
        name: "description",
        content: "Bill customers by email with professional or simple invoices they pay online.",
      },
      { property: "og:title", content: "Invoices — TrioPay" },
      {
        property: "og:description",
        content: "Request payments with invoices — no website needed.",
      },
    ],
  }),
  component: Invoices,
});

type Invoice = (typeof seed)[number];

const TYPES = [
  {
    id: "Professional",
    title: "Professional Invoice",
    detail: "Set line items, tax, and more, and invoice a customer. PDF included.",
  },
  {
    id: "Simple",
    title: "Simple Invoice",
    detail: "Set amount, description and request payment from a customer.",
  },
] as const;

/** Paystack's "Request Payment" modal: pick an invoice type, then who and how much. */
function RequestPaymentDialog({
  open,
  onOpenChange,
  onCreate,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onCreate: (invoice: Invoice) => void;
}) {
  const [type, setType] = useState<(typeof TYPES)[number]["id"]>("Professional");
  const [form, setForm] = useState({
    customer: "",
    email: "",
    amount: "",
    due: "",
    description: "",
  });
  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));
  const amount = Math.round(parseFloat(form.amount || "0") * 100);
  const valid = /\S+@\S+\.\S+/.test(form.email) && amount > 0 && form.description.trim() !== "";

  const close = () => {
    onOpenChange(false);
    setForm({ customer: "", email: "", amount: "", due: "", description: "" });
  };

  return (
    <Dialog open={open} onOpenChange={(o) => (o ? onOpenChange(true) : close())}>
      <DialogContent className={cn(modalCls, "sm:max-w-[560px]")}>
        <DialogHeader>
          <DialogTitle className={modalTitleCls}>Request Payment</DialogTitle>
          <DialogDescription className={modalDescCls}>
            Your customer gets an email with a link to pay by M-Pesa, Airtel Money or card.
          </DialogDescription>
        </DialogHeader>
        <div role="radiogroup" aria-label="Invoice type" className="grid gap-[12px] sm:grid-cols-2">
          {TYPES.map((t) => (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={type === t.id}
              onClick={() => setType(t.id)}
              className={cn(
                "flex gap-[10px] rounded-[4px] border p-[14px] text-left transition-colors",
                type === t.id
                  ? "border-dash-blue bg-[#f4f8fd]"
                  : "border-dash-line hover:border-[#d6d6d6]",
              )}
            >
              <span
                className={cn(
                  "mt-[2px] grid size-[16px] shrink-0 place-items-center rounded-full border-2",
                  type === t.id ? "border-dash-blue" : "border-[#cfcfcf]",
                )}
              >
                {type === t.id ? <span className="size-[6px] rounded-full bg-dash-blue" /> : null}
              </span>
              <span>
                <span className="block text-[14px] font-medium text-dash-text">{t.title}</span>
                <span className="block text-[12px] leading-[17px] text-dash-muted">{t.detail}</span>
              </span>
            </button>
          ))}
        </div>
        <div className="grid gap-[14px] sm:grid-cols-2">
          <label className="block">
            <span className="text-[14px] text-dash-muted">
              Customer email<span className="text-dash-red">*</span>
            </span>
            <input
              type="email"
              value={form.email}
              onChange={(e) => set("email", e.target.value)}
              placeholder="customer@example.co.ke"
              className={`${fieldCls} h-[40px]`}
            />
          </label>
          <label className="block">
            <span className="text-[14px] text-dash-muted">Customer name</span>
            <input
              value={form.customer}
              onChange={(e) => set("customer", e.target.value)}
              placeholder="Kilimani Coffee House"
              className={`${fieldCls} h-[40px]`}
            />
          </label>
          <label className="block">
            <span className="text-[14px] text-dash-muted">
              Amount (KES)<span className="text-dash-red">*</span>
            </span>
            <input
              inputMode="decimal"
              value={form.amount}
              onChange={(e) => set("amount", e.target.value)}
              placeholder="12,750"
              className={`${fieldCls} numeric h-[40px]`}
            />
          </label>
          <label className="block">
            <span className="text-[14px] text-dash-muted">Due date</span>
            <input
              type="date"
              value={form.due}
              onChange={(e) => set("due", e.target.value)}
              className={`${fieldCls} h-[40px]`}
            />
          </label>
        </div>
        <label className="block">
          <span className="text-[14px] text-dash-muted">
            {type === "Professional" ? "Line items" : "Description"}
            <span className="text-dash-red">*</span>
          </span>
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
            placeholder={
              type === "Professional"
                ? "Milk (1L) × 40 — KES 4,800\nFresh juice (1L) × 25 — KES 8,000"
                : "Catering fruit platter for Saturday"
            }
            className={`${fieldCls} py-[10px] leading-[20px]`}
          />
        </label>
        <DialogActions
          onCancel={close}
          disabled={!valid}
          confirmLabel="Send Invoice"
          onConfirm={() => {
            const invoice: Invoice = {
              id: `INV_${String(18 + Math.floor(Math.random() * 80)).padStart(4, "0")}`,
              customer: form.customer.trim() || form.email.split("@")[0]!,
              email: form.email.trim(),
              amount,
              status: "PENDING",
              type,
              description: form.description.trim().split("\n")[0]!,
              created: new Date().toISOString().slice(0, 10),
              due: form.due || new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10),
            };
            onCreate(invoice);
            toast.success(`Invoice ${invoice.id} sent to ${invoice.email}`);
            close();
          }}
        />
      </DialogContent>
    </Dialog>
  );
}

const STATUS_OPTIONS = [
  { value: "", label: "All invoices" },
  { value: "PAID", label: "Paid" },
  { value: "PENDING", label: "Pending" },
  { value: "OVERDUE", label: "Overdue" },
  { value: "DRAFT", label: "Draft" },
];

function Invoices() {
  const [rows, setRows] = useState(seed);
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({ status: "" });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter(
      (i) =>
        (!filters["status"] || i.status === filters["status"]) &&
        (!q || `${i.id} ${i.email} ${i.customer}`.toLowerCase().includes(q)),
    );
  }, [rows, query, filters]);

  const received = rows.filter((i) => i.status === "PAID").reduce((s, i) => s + i.amount, 0);
  const pending = rows
    .filter((i) => i.status === "PENDING" || i.status === "OVERDUE")
    .reduce((s, i) => s + i.amount, 0);

  const setStatus = (id: string, status: string) =>
    setRows((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));

  const newButton = (
    <Button icon={Plus} onClick={() => setDialogOpen(true)}>
      Request a Payment
    </Button>
  );

  const dialog = (
    <RequestPaymentDialog
      open={dialogOpen}
      onOpenChange={setDialogOpen}
      onCreate={(i) => setRows((prev) => [i, ...prev])}
    />
  );

  const selected = rows.find((i) => i.id === selectedId);
  if (selected) {
    const open = selected.status === "PENDING" || selected.status === "OVERDUE";
    return (
      <Page
        title="Invoices"
        crumbs={[{ label: "Invoices", onClick: () => setSelectedId(null) }, { label: selected.id }]}
      >
        <Card className="max-w-[720px]">
          <div className="flex items-start justify-between gap-4 pb-[24px]">
            <div>
              <p className="text-[15px] text-dash-muted">Amount</p>
              <p className="numeric mt-[6px] text-[26px] text-dash-text">
                {formatMoney(selected.amount)}
              </p>
            </div>
            <StatusPill status={selected.status} />
          </div>
          <div className="border-t border-dash-line">
            <DetailRow label="Invoice ID" value={selected.id} copy={selected.id} />
            <DetailRow label="Customer" value={selected.customer} />
            <DetailRow label="Email" value={selected.email} />
            <DetailRow label="Description" value={selected.description} />
            <DetailRow label="Invoice type" value={selected.type} />
            <DetailRow label="Created" value={shortDate(selected.created)} />
            <DetailRow label="Due date" value={shortDate(selected.due)} />
          </div>
          <div className="flex flex-wrap justify-end gap-[10px] pt-[24px]">
            <Button
              variant="secondary"
              onClick={() =>
                void copyText(
                  `https://pay.triopay.io/invoice/${selected.id.toLowerCase()}`,
                  "Payment link copied",
                )
              }
            >
              Copy payment link
            </Button>
            {selected.status === "DRAFT" ? (
              <Button
                onClick={() => {
                  setStatus(selected.id, "PENDING");
                  toast.success(`Invoice sent to ${selected.email}`);
                }}
              >
                Send invoice
              </Button>
            ) : null}
            {open ? (
              <>
                <Button
                  variant="secondary"
                  onClick={() => toast.success(`Reminder sent to ${selected.email}`)}
                >
                  Send reminder
                </Button>
                <Button
                  onClick={() => {
                    setStatus(selected.id, "PAID");
                    toast.success(`${selected.id} marked as paid`);
                  }}
                >
                  Mark as paid
                </Button>
              </>
            ) : null}
          </div>
        </Card>
      </Page>
    );
  }

  const columns: Column<Invoice>[] = [
    {
      key: "amount",
      header: "Amount",
      cell: (r) => <span className="numeric font-semibold">{formatMoney(r.amount)}</span>,
    },
    { key: "customer", header: "Customer", cell: (r) => r.customer },
    { key: "id", header: "Invoice ID", cell: (r) => r.id },
    { key: "status", header: "Status", cell: (r) => <StatusText status={r.status} /> },
    { key: "due", header: "Due Date", cell: (r) => shortDate(r.due) },
  ];

  return (
    <Page
      title="Invoices"
      help="Send invoices by email. Customers pay online with M-Pesa, Airtel Money or card, and you see it here."
      filters={
        <>
          <FilterMenu
            fields={[{ id: "status", label: "Status", options: STATUS_OPTIONS }]}
            values={filters}
            onApply={setFilters}
          />
          <ToolbarDivider />
          <SearchField
            value={query}
            onChange={setQuery}
            placeholder="Invoice ID, customer email or name"
            className="sm:w-[300px]"
          />
        </>
      }
      actions={newButton}
      railTitle="Statistics"
      rail={
        <>
          <RailStat icon={Folder} label="Received" value={formatMoney(received)} />
          <RailRow label="Pending" value={formatMoney(pending)} />
          <RailRow label="Total" value={formatMoney(rows.reduce((s, i) => s + i.amount, 0))} />
        </>
      }
      {...(rows.length === 0 ? { surface: "white" as const } : {})}
    >
      {rows.length === 0 ? (
        <EmptyState
          title="No invoices sent"
          description="Use this feature to bill your customers easily or send professional invoices."
          action={newButton}
        />
      ) : (
        <DataTable
          columns={columns}
          rows={visible}
          caption="Invoices"
          status={(i) => i.status}
          onRowClick={(i) => setSelectedId(i.id)}
          pageSize={10}
          noun="invoices"
          emptyTitle="No invoices match"
          emptyDescription="Try clearing your filters."
        />
      )}
      {dialog}
    </Page>
  );
}
