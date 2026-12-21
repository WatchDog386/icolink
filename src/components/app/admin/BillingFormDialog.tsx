import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/app/Button";
import { fieldCls, modalDescCls, modalTitleCls } from "@/components/app/NewItemDialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ApiError,
  type AdminInvoice,
  type AdminInvoicePayload,
  type AdminReceipt,
  type AdminReceiptPayload,
} from "@/lib/api";

type ItemDraft = { description: string; quantity: string; unit_price: string };

interface FormState {
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  customer_location: string;
  client_account_number: string;
  plan_name: string;
  plan_price: string;
  plan_speed: string;
  connection_type: string;
  billing_cycle: string;
  invoice_date: string;
  due_date: string;
  status: string;
  payment_method: string;
  payment_terms: string;
  tax_rate: string;
  discount_type: string;
  discount: string;
  amount_paid: string;
  notes: string;
  terms: string;
  features: string;
  service_description: string;
  payment_date: string;
  receipt_date: string;
  invoice_number: string;
  payment_reference: string;
  transaction_id: string;
  bank_reference: string;
  items: ItemDraft[];
}

type BillingFormDialogProps =
  | {
      kind: "invoice";
      open: boolean;
      onOpenChange: (open: boolean) => void;
      record?: AdminInvoice | null;
      onSubmit: (payload: AdminInvoicePayload) => Promise<void>;
    }
  | {
      kind: "receipt";
      open: boolean;
      onOpenChange: (open: boolean) => void;
      record?: AdminReceipt | null;
      onSubmit: (payload: AdminReceiptPayload) => Promise<void>;
    };

const EMPTY_ITEM: ItemDraft = { description: "", quantity: "1", unit_price: "" };

const INVOICE_STATUSES = [
  { value: "draft", label: "Draft" },
  { value: "pending", label: "Pending" },
  { value: "sent", label: "Sent" },
  { value: "paid", label: "Paid" },
  { value: "partially_paid", label: "Partially paid" },
  { value: "overdue", label: "Overdue" },
  { value: "cancelled", label: "Cancelled" },
  { value: "completed", label: "Completed" },
];

const RECEIPT_STATUSES = [
  { value: "draft", label: "Draft" },
  { value: "issued", label: "Issued" },
  { value: "paid", label: "Paid" },
  { value: "cancelled", label: "Cancelled" },
  { value: "refunded", label: "Refunded" },
];

const PAYMENT_METHODS = [
  { value: "mobile_money", label: "Mobile money" },
  { value: "cash", label: "Cash" },
  { value: "card", label: "Card" },
  { value: "bank_transfer", label: "Bank transfer" },
  { value: "cheque", label: "Cheque" },
  { value: "other", label: "Other" },
];

const CONNECTION_TYPES = ["Fiber Optic", "Wireless", "Satellite", "Copper"];
const BILLING_CYCLES = [
  { value: "monthly", label: "Monthly" },
  { value: "quarterly", label: "Quarterly" },
  { value: "annually", label: "Annually" },
  { value: "one_time", label: "One-time" },
];

const inputCls = `${fieldCls} h-[38px]`;
const selectCls = `${fieldCls} h-[38px]`;

const today = () => new Date().toISOString().slice(0, 10);
const daysFromToday = (days: number) =>
  new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);
const minorToInput = (value: number | null | undefined) => (value ? String(value / 100) : "0");
const dateInput = (value: string | null | undefined) => (value ? value.slice(0, 10) : "");
const discountToInput = (value: number, type: string | null | undefined) =>
  type === "percentage" ? String(value) : minorToInput(value);
const nullIfEmpty = (value: string) => (value.trim() ? value.trim() : null);
const toCents = (value: string) => Math.max(0, Math.round((Number(value) || 0) * 100));
const toNumber = (value: string) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
};

function initialState(
  kind: "invoice" | "receipt",
  record: AdminInvoice | AdminReceipt | null | undefined,
): FormState {
  const base: FormState = {
    customer_name: "",
    customer_email: "",
    customer_phone: "",
    customer_location: "",
    client_account_number: "",
    plan_name: "Custom",
    plan_price: "0",
    plan_speed: "",
    connection_type: "Fiber Optic",
    billing_cycle: "monthly",
    invoice_date: today(),
    due_date: daysFromToday(30),
    status: kind === "invoice" ? "pending" : "issued",
    payment_method: "mobile_money",
    payment_terms: "Due upon receipt",
    tax_rate: "0",
    discount_type: "none",
    discount: "0",
    amount_paid: "0",
    notes: "",
    terms: "",
    features: "",
    service_description: "",
    payment_date: today(),
    receipt_date: today(),
    invoice_number: "",
    payment_reference: "",
    transaction_id: "",
    bank_reference: "",
    items: [{ ...EMPTY_ITEM }],
  };

  if (!record) return base;

  const common = {
    customer_name: record.customer_name,
    customer_email: record.customer_email,
    customer_phone: record.customer_phone ?? "",
    customer_location: record.customer_location ?? "",
    tax_rate: String(record.tax_rate ?? 0),
    discount_type: record.discount_type || "none",
    discount: discountToInput(record.discount, record.discount_type),
    amount_paid: minorToInput(record.amount_paid),
    notes: record.notes ?? "",
    terms: record.terms ?? "",
    items:
      record.items.length > 0
        ? record.items.map((item) => ({
            description: item.description,
            quantity: String(item.quantity),
            unit_price: minorToInput(item.unit_price),
          }))
        : [{ ...EMPTY_ITEM }],
  };

  if (kind === "invoice") {
    const inv = record as AdminInvoice;
    return {
      ...base,
      ...common,
      client_account_number: inv.client_account_number ?? "",
      plan_name: inv.plan_name || "Custom",
      plan_price: minorToInput(inv.plan_price),
      plan_speed: inv.plan_speed ?? "",
      connection_type: inv.connection_type || "Fiber Optic",
      billing_cycle: inv.billing_cycle || "monthly",
      invoice_date: dateInput(inv.invoice_date),
      due_date: dateInput(inv.due_date),
      status: inv.status || "pending",
      payment_method: inv.payment_method || "mobile_money",
      payment_terms: inv.payment_terms || "Due upon receipt",
      features: (inv.features ?? []).join(", "),
    };
  }

  const rec = record as AdminReceipt;
  return {
    ...base,
    ...common,
    plan_name: rec.plan_name || "Custom",
    plan_price: minorToInput(rec.plan_price),
    plan_speed: rec.plan_speed ?? "",
    status: rec.status || "issued",
    payment_method: rec.payment_method || "mobile_money",
    service_description: rec.service_description ?? "",
    payment_date: dateInput(rec.payment_date),
    receipt_date: dateInput(rec.receipt_date),
    invoice_number: rec.invoice_number ?? "",
    payment_reference: rec.payment_reference ?? "",
    transaction_id: rec.transaction_id ?? "",
    bank_reference: rec.bank_reference ?? "",
  };
}

function errorMessage(err: unknown): string {
  if (err instanceof ApiError) {
    const body = err.body as { errors?: Record<string, string[]> } | null;
    const firstError = body?.errors ? Object.values(body.errors).flat()[0] : undefined;
    return firstError ?? err.message;
  }
  return "Could not save this document. Try again.";
}

function Field({
  label,
  required,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-[13px] text-dash-muted">
        {label}
        {required ? <span className="text-dash-red">*</span> : null}
      </span>
      {children}
      {hint ? <span className="mt-[4px] block text-[12px] text-dash-muted">{hint}</span> : null}
    </label>
  );
}

export function BillingFormDialog(props: BillingFormDialogProps) {
  const { kind, open, onOpenChange } = props;
  const record = props.record ?? null;
  const recordId = record?.id ?? "new";
  const [form, setForm] = useState<FormState>(() => initialState(kind, record));
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(initialState(kind, props.record ?? null));
      setError(null);
      setBusy(false);
    }
    // The dialog remounts content when reopened for a different record.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, kind, recordId]);

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const setItem = (index: number, patch: Partial<ItemDraft>) =>
    setForm((prev) => ({
      ...prev,
      items: prev.items.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    }));

  const addItem = () => setForm((prev) => ({ ...prev, items: [...prev.items, { ...EMPTY_ITEM }] }));

  const removeItem = (index: number) =>
    setForm((prev) => {
      const next = prev.items.filter((_, i) => i !== index);
      return { ...prev, items: next.length > 0 ? next : [{ ...EMPTY_ITEM }] };
    });

  const isInvoice = kind === "invoice";
  const statuses = isInvoice ? INVOICE_STATUSES : RECEIPT_STATUSES;

  const buildPayload = (): AdminInvoicePayload | AdminReceiptPayload | null => {
    const customerName = form.customer_name.trim();
    const customerEmail = form.customer_email.trim();
    if (!customerName) {
      setError("Customer name is required.");
      return null;
    }
    if (!customerEmail || !customerEmail.includes("@")) {
      setError("A valid customer email is required.");
      return null;
    }

    const items = form.items
      .filter((item) => item.description.trim() !== "" || item.unit_price.trim() !== "")
      .map((item) => ({
        description: item.description.trim() || "Item",
        quantity: Math.max(1, Math.floor(toNumber(item.quantity) || 1)),
        unit_price: toCents(item.unit_price),
      }));
    if (items.length === 0 && toCents(form.plan_price) === 0) {
      setError("Add at least one line item or a plan price.");
      return null;
    }

    const discount =
      form.discount_type === "percentage"
        ? Math.max(0, Math.min(100, Math.round(toNumber(form.discount))))
        : toCents(form.discount);

    const common = {
      customer_name: customerName,
      customer_email: customerEmail,
      customer_phone: nullIfEmpty(form.customer_phone),
      customer_location: nullIfEmpty(form.customer_location),
      plan_name: form.plan_name.trim() || "Custom",
      plan_price: toCents(form.plan_price),
      plan_speed: nullIfEmpty(form.plan_speed),
      items,
      tax_rate: Math.max(0, Math.min(100, toNumber(form.tax_rate))),
      discount,
      discount_type: form.discount_type,
      amount_paid: toCents(form.amount_paid),
      notes: nullIfEmpty(form.notes),
      terms: nullIfEmpty(form.terms),
      status: form.status,
      payment_method: form.payment_method,
    };

    if (isInvoice) {
      const payload: AdminInvoicePayload = {
        ...common,
        client_account_number: nullIfEmpty(form.client_account_number),
        connection_type: form.connection_type,
        billing_cycle: form.billing_cycle,
        invoice_date: form.invoice_date || today(),
        due_date: form.due_date || daysFromToday(30),
        payment_terms: form.payment_terms.trim() || "Due upon receipt",
        features: form.features
          .split(",")
          .map((feature) => feature.trim())
          .filter(Boolean),
      };
      return payload;
    }

    const payload: AdminReceiptPayload = {
      ...common,
      invoice_number: nullIfEmpty(form.invoice_number),
      service_description: nullIfEmpty(form.service_description),
      payment_date: form.payment_date || today(),
      receipt_date: form.receipt_date || today(),
      payment_reference: nullIfEmpty(form.payment_reference),
      transaction_id: nullIfEmpty(form.transaction_id),
      bank_reference: nullIfEmpty(form.bank_reference),
    };
    return payload;
  };

  const submit = async () => {
    setError(null);
    const payload = buildPayload();
    if (!payload) return;
    setBusy(true);
    try {
      if (props.kind === "invoice") {
        await props.onSubmit(payload as AdminInvoicePayload);
      } else {
        await props.onSubmit(payload as AdminReceiptPayload);
      }
      onOpenChange(false);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const docLabel = isInvoice ? "invoice" : "receipt";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] gap-[16px] overflow-y-auto rounded-[6px] border-dash-line p-[24px] sm:max-w-[860px]">
        <DialogHeader>
          <DialogTitle className={modalTitleCls}>
            {record ? `Edit ${docLabel}` : `New ${docLabel}`}
          </DialogTitle>
          <DialogDescription className={modalDescCls}>
            {record
              ? `Update ${isInvoice ? (record as AdminInvoice).invoice_number : (record as AdminReceipt).receipt_number}. Totals recalculate automatically.`
              : `Create a new ${docLabel} for a customer. Amounts are in Kenyan shillings.`}
          </DialogDescription>
        </DialogHeader>

        {error ? (
          <p className="rounded-[5px] border border-dash-red/25 bg-dash-red/8 px-[12px] py-[9px] text-[13px] text-dash-red">
            {error}
          </p>
        ) : null}

        <div className="grid gap-[16px]">
          <section>
            <h3 className="mb-[10px] text-[13px] font-semibold uppercase tracking-[0.04em] text-dash-muted">
              Customer
            </h3>
            <div className="grid gap-[12px] sm:grid-cols-2">
              <Field label="Customer name" required>
                <input
                  className={inputCls}
                  value={form.customer_name}
                  onChange={(e) => setField("customer_name", e.target.value)}
                  placeholder="e.g. Jane Mwangi"
                />
              </Field>
              <Field label="Customer email" required>
                <input
                  type="email"
                  className={inputCls}
                  value={form.customer_email}
                  onChange={(e) => setField("customer_email", e.target.value)}
                  placeholder="jane@example.com"
                />
              </Field>
              <Field label="Phone">
                <input
                  className={inputCls}
                  value={form.customer_phone}
                  onChange={(e) => setField("customer_phone", e.target.value)}
                  placeholder="+254 7XX XXX XXX"
                />
              </Field>
              <Field label="Location">
                <input
                  className={inputCls}
                  value={form.customer_location}
                  onChange={(e) => setField("customer_location", e.target.value)}
                  placeholder="Town / estate"
                />
              </Field>
              {isInvoice ? (
                <Field label="Client account number">
                  <input
                    className={inputCls}
                    value={form.client_account_number}
                    onChange={(e) => setField("client_account_number", e.target.value)}
                    placeholder="Optional account reference"
                  />
                </Field>
              ) : (
                <Field label="Linked invoice number">
                  <input
                    className={inputCls}
                    value={form.invoice_number}
                    onChange={(e) => setField("invoice_number", e.target.value)}
                    placeholder="Optional invoice reference"
                  />
                </Field>
              )}
            </div>
          </section>

          <section>
            <h3 className="mb-[10px] text-[13px] font-semibold uppercase tracking-[0.04em] text-dash-muted">
              Plan &amp; service
            </h3>
            <div className="grid gap-[12px] sm:grid-cols-3">
              <Field label="Plan name">
                <input
                  className={inputCls}
                  value={form.plan_name}
                  onChange={(e) => setField("plan_name", e.target.value)}
                  placeholder="Home Fiber 50"
                />
              </Field>
              <Field label="Plan price (KES)">
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className={inputCls}
                  value={form.plan_price}
                  onChange={(e) => setField("plan_price", e.target.value)}
                />
              </Field>
              <Field label="Speed">
                <input
                  className={inputCls}
                  value={form.plan_speed}
                  onChange={(e) => setField("plan_speed", e.target.value)}
                  placeholder="50 Mbps"
                />
              </Field>
              {isInvoice ? (
                <>
                  <Field label="Connection type">
                    <select
                      className={selectCls}
                      value={form.connection_type}
                      onChange={(e) => setField("connection_type", e.target.value)}
                    >
                      {CONNECTION_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Billing cycle">
                    <select
                      className={selectCls}
                      value={form.billing_cycle}
                      onChange={(e) => setField("billing_cycle", e.target.value)}
                    >
                      {BILLING_CYCLES.map((cycle) => (
                        <option key={cycle.value} value={cycle.value}>
                          {cycle.label}
                        </option>
                      ))}
                    </select>
                  </Field>
                </>
              ) : (
                <div className="sm:col-span-2">
                  <Field label="Service description">
                    <input
                      className={inputCls}
                      value={form.service_description}
                      onChange={(e) => setField("service_description", e.target.value)}
                      placeholder="Home Fiber 50 - monthly subscription"
                    />
                  </Field>
                </div>
              )}
            </div>
          </section>

          <section>
            <h3 className="mb-[10px] text-[13px] font-semibold uppercase tracking-[0.04em] text-dash-muted">
              Dates &amp; payment
            </h3>
            <div className="grid gap-[12px] sm:grid-cols-4">
              {isInvoice ? (
                <>
                  <Field label="Invoice date">
                    <input
                      type="date"
                      className={inputCls}
                      value={form.invoice_date}
                      onChange={(e) => setField("invoice_date", e.target.value)}
                    />
                  </Field>
                  <Field label="Due date">
                    <input
                      type="date"
                      className={inputCls}
                      value={form.due_date}
                      onChange={(e) => setField("due_date", e.target.value)}
                    />
                  </Field>
                </>
              ) : (
                <>
                  <Field label="Payment date">
                    <input
                      type="date"
                      className={inputCls}
                      value={form.payment_date}
                      onChange={(e) => setField("payment_date", e.target.value)}
                    />
                  </Field>
                  <Field label="Receipt date">
                    <input
                      type="date"
                      className={inputCls}
                      value={form.receipt_date}
                      onChange={(e) => setField("receipt_date", e.target.value)}
                    />
                  </Field>
                </>
              )}
              <Field label="Status">
                <select
                  className={selectCls}
                  value={form.status}
                  onChange={(e) => setField("status", e.target.value)}
                >
                  {statuses.map((status) => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Payment method">
                <select
                  className={selectCls}
                  value={form.payment_method}
                  onChange={(e) => setField("payment_method", e.target.value)}
                >
                  {PAYMENT_METHODS.map((method) => (
                    <option key={method.value} value={method.value}>
                      {method.label}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            {isInvoice ? (
              <div className="mt-[12px] grid gap-[12px] sm:grid-cols-2">
                <Field label="Payment terms">
                  <input
                    className={inputCls}
                    value={form.payment_terms}
                    onChange={(e) => setField("payment_terms", e.target.value)}
                  />
                </Field>
                <Field label="Features" hint="Comma-separated, shown on the invoice.">
                  <input
                    className={inputCls}
                    value={form.features}
                    onChange={(e) => setField("features", e.target.value)}
                    placeholder="Unlimited data, Free router"
                  />
                </Field>
              </div>
            ) : (
              <div className="mt-[12px] grid gap-[12px] sm:grid-cols-3">
                <Field label="Payment reference">
                  <input
                    className={inputCls}
                    value={form.payment_reference}
                    onChange={(e) => setField("payment_reference", e.target.value)}
                    placeholder="M-Pesa code / slip number"
                  />
                </Field>
                <Field label="Transaction ID">
                  <input
                    className={inputCls}
                    value={form.transaction_id}
                    onChange={(e) => setField("transaction_id", e.target.value)}
                  />
                </Field>
                <Field label="Bank reference">
                  <input
                    className={inputCls}
                    value={form.bank_reference}
                    onChange={(e) => setField("bank_reference", e.target.value)}
                  />
                </Field>
              </div>
            )}
          </section>

          <section>
            <div className="flex items-center justify-between">
              <h3 className="text-[13px] font-semibold uppercase tracking-[0.04em] text-dash-muted">
                Line items
              </h3>
              <Button size="sm" variant="outline" icon={Plus} onClick={addItem}>
                Add item
              </Button>
            </div>
            <div className="mt-[10px] space-y-[8px]">
              {form.items.map((item, index) => (
                <div
                  key={index}
                  className="grid min-w-0 grid-cols-[1fr_72px_120px_32px] items-center gap-[8px]"
                >
                  <input
                    className={`${fieldCls} h-[38px]`}
                    value={item.description}
                    onChange={(e) => setItem(index, { description: e.target.value })}
                    placeholder="Item description"
                    aria-label={`Item ${index + 1} description`}
                  />
                  <input
                    type="number"
                    min="1"
                    step="1"
                    className={`${fieldCls} h-[38px]`}
                    value={item.quantity}
                    onChange={(e) => setItem(index, { quantity: e.target.value })}
                    aria-label={`Item ${index + 1} quantity`}
                  />
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    className={`${fieldCls} h-[38px]`}
                    value={item.unit_price}
                    onChange={(e) => setItem(index, { unit_price: e.target.value })}
                    placeholder="Unit price"
                    aria-label={`Item ${index + 1} unit price (KES)`}
                  />
                  <button
                    type="button"
                    onClick={() => removeItem(index)}
                    aria-label={`Remove item ${index + 1}`}
                    className="grid size-[32px] place-items-center rounded-[4px] text-dash-muted transition-colors hover:bg-dash-red/10 hover:text-dash-red"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h3 className="mb-[10px] text-[13px] font-semibold uppercase tracking-[0.04em] text-dash-muted">
              Totals &amp; notes
            </h3>
            <div className="grid gap-[12px] sm:grid-cols-4">
              <Field label="Tax rate (%)">
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  className={inputCls}
                  value={form.tax_rate}
                  onChange={(e) => setField("tax_rate", e.target.value)}
                />
              </Field>
              <Field label="Discount type">
                <select
                  className={selectCls}
                  value={form.discount_type}
                  onChange={(e) => setField("discount_type", e.target.value)}
                >
                  <option value="none">None</option>
                  <option value="fixed">Fixed amount (KES)</option>
                  <option value="percentage">Percentage (%)</option>
                </select>
              </Field>
              <Field
                label={form.discount_type === "percentage" ? "Discount (%)" : "Discount (KES)"}
              >
                <input
                  type="number"
                  min="0"
                  step={form.discount_type === "percentage" ? "1" : "0.01"}
                  className={inputCls}
                  value={form.discount}
                  disabled={form.discount_type === "none"}
                  onChange={(e) => setField("discount", e.target.value)}
                />
              </Field>
              <Field label="Amount paid (KES)">
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className={inputCls}
                  value={form.amount_paid}
                  onChange={(e) => setField("amount_paid", e.target.value)}
                />
              </Field>
            </div>
            <div className="mt-[12px] grid gap-[12px] sm:grid-cols-2">
              <Field label="Notes">
                <textarea
                  rows={3}
                  className={`${fieldCls} py-[10px] leading-[20px]`}
                  value={form.notes}
                  onChange={(e) => setField("notes", e.target.value)}
                  placeholder="Visible on the document"
                />
              </Field>
              <Field label="Terms & conditions">
                <textarea
                  rows={3}
                  className={`${fieldCls} py-[10px] leading-[20px]`}
                  value={form.terms}
                  onChange={(e) => setField("terms", e.target.value)}
                  placeholder="Payment instructions or terms"
                />
              </Field>
            </div>
          </section>
        </div>

        <div className="flex items-center justify-between gap-[12px] border-t border-dash-line pt-[16px]">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={busy}>
            Cancel
          </Button>
          <Button onClick={() => void submit()} disabled={busy}>
            {busy ? "Saving…" : record ? "Save changes" : `Create ${docLabel}`}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
