import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Eye } from "lucide-react";
import { ExportCsvButton, Pager, when } from "@/components/app/admin/AdminUi";
import { Button, IconButton } from "@/components/app/Button";
import { DataTable, type Column } from "@/components/app/DataTable";
import { fieldCls, NewItemDialog } from "@/components/app/NewItemDialog";
import { Page } from "@/components/app/PageHeader";
import { StatusText, statusLabel } from "@/components/app/StatusPill";
import { FilterMenu, SearchField, ToolbarDivider } from "@/components/app/Toolbar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "@/lib/actions";
import { adminApi, ApiError, type AdminServiceRequest } from "@/lib/api";

export const Route = createFileRoute("/admin/requests")({
  component: AdminRequestsPage,
});

const STATUSES = ["new", "contacted", "quoted", "converted", "closed"];

const STATUS_OPTIONS = [
  { value: "", label: "All requests" },
  ...STATUSES.map((status) => ({ value: status, label: statusLabel(status) })),
];

const SOURCE_OPTIONS = [
  { value: "", label: "All sources" },
  { value: "contact_form", label: "Contact form" },
  { value: "package_request", label: "Package request" },
];

const sourceLabel = (source: string) =>
  SOURCE_OPTIONS.find((option) => option.value === source)?.label ?? source;

const columns: Column<AdminServiceRequest>[] = [
  {
    key: "name",
    header: "Contact",
    cell: (row) => (
      <>
        <span className="block font-medium text-dash-text">{row.name}</span>
        <span className="block text-[12px] text-dash-muted">
          {row.phone}
          {row.email ? ` · ${row.email}` : ""}
        </span>
      </>
    ),
  },
  {
    key: "source",
    header: "Source",
    cell: (row) => <span className="text-dash-muted">{sourceLabel(row.source)}</span>,
  },
  {
    key: "package",
    header: "Package",
    cell: (row) => (
      <span className="text-dash-muted">
        {row.package?.name ?? row.package_name ?? row.topic ?? "—"}
        {row.location ? ` · ${row.location}` : ""}
      </span>
    ),
  },
  {
    key: "status",
    header: "Status",
    cell: (row) => <StatusText status={row.status.toUpperCase()} />,
  },
  {
    key: "created",
    header: "Received",
    cell: (row) => (
      <span className="whitespace-nowrap text-dash-muted">
        {row.created_at ? when(row.created_at) : "—"}
      </span>
    ),
  },
];

function AdminRequestsPage() {
  const queryClient = useQueryClient();
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({
    status: "",
    source: "",
  });
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<AdminServiceRequest | null>(null);
  const [status, setStatus] = useState("new");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [accountBusy, setAccountBusy] = useState(false);
  const [invoiceTarget, setInvoiceTarget] = useState<AdminServiceRequest | null>(null);
  const [receiptTarget, setReceiptTarget] = useState<AdminServiceRequest | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin", "requests", query, filters["status"], filters["source"], page],
    queryFn: () =>
      adminApi.serviceRequests({
        search: query,
        status: filters["status"] ?? "",
        source: filters["source"] ?? "",
        page,
      }),
  });

  const rows = data?.data ?? [];

  const openRequest = (request: AdminServiceRequest) => {
    setSelected(request);
    setStatus(request.status);
    setNotes(request.admin_notes ?? "");
  };

  const syncSelected = (request: AdminServiceRequest) => {
    setSelected(request);
    setStatus(request.status);
    setNotes(request.admin_notes ?? "");
  };

  const saveRequest = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      const res = await adminApi.updateServiceRequest(selected.id, {
        status,
        admin_notes: notes.trim() || null,
      });
      syncSelected(res.data);
      toast.success("Request updated.");
      await queryClient.invalidateQueries({ queryKey: ["admin"] });
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not update request.");
    } finally {
      setSaving(false);
    }
  };

  const createAccount = async () => {
    if (!selected) return;
    setAccountBusy(true);
    try {
      const res = await adminApi.createClientAccount(selected.id);
      syncSelected(res.request);
      toast.success(`Client account ${res.data.account_number} ready.`);
      await queryClient.invalidateQueries({ queryKey: ["admin"] });
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not create client account.");
    } finally {
      setAccountBusy(false);
    }
  };

  const createInvoice = async (request: AdminServiceRequest, values: Record<string, string>) => {
    const priceKes = Number(values["plan_price_kes"]);
    if (!Number.isFinite(priceKes) || priceKes < 0) {
      toast.error("Enter a valid plan price.");
      return false;
    }
    try {
      const res = await adminApi.createInvoiceFromRequest(request.id, {
        plan_name: values["plan_name"]?.trim() || "Custom",
        plan_speed: values["plan_speed"]?.trim() || null,
        plan_price: Math.round(priceKes * 100),
        billing_cycle: values["billing_cycle"] || "monthly",
        notes: values["notes"]?.trim() || null,
        send: values["send"] === "true",
      });
      syncSelected(res.request);
      toast.success(`Invoice ${res.data.invoice_number} created.`);
      if (values["send"] === "true" && !res.delivery.email_sent) {
        toast.error(res.delivery.message);
      }
      await queryClient.invalidateQueries({ queryKey: ["admin"] });
      setInvoiceTarget(null);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not create invoice.");
    }
    return true;
  };

  const createReceipt = async (request: AdminServiceRequest, values: Record<string, string>) => {
    const priceKes = Number(values["plan_price_kes"]);
    if (!Number.isFinite(priceKes) || priceKes < 0) {
      toast.error("Enter a valid plan price.");
      return false;
    }
    try {
      const res = await adminApi.createReceiptFromRequest(request.id, {
        plan_name: values["plan_name"]?.trim() || "Custom",
        plan_speed: values["plan_speed"]?.trim() || null,
        plan_price: Math.round(priceKes * 100),
        payment_method: values["payment_method"] || "mobile_money",
        payment_reference: values["payment_reference"]?.trim() || null,
        status: values["status"] || "paid",
        notes: values["notes"]?.trim() || null,
        send: values["send"] === "true",
      });
      syncSelected(res.request);
      toast.success(`Receipt ${res.data.receipt_number} created.`);
      if (values["send"] === "true" && !res.delivery.email_sent) {
        toast.error(res.delivery.message);
      }
      await queryClient.invalidateQueries({ queryKey: ["admin"] });
      setReceiptTarget(null);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not create receipt.");
    }
    return true;
  };

  const requestInitialValues = (request: AdminServiceRequest) => ({
    plan_name: request.package_name ?? request.package?.name ?? "Custom",
    plan_speed:
      request.plan_speed ?? (request.package ? `${request.package.speed_mbps} Mbps` : ""),
    plan_price_kes: String((request.plan_price || request.package?.price || 0) / 100),
    notes: request.message ?? "",
    send: "false",
  });

  return (
    <Page
      title="Service requests"
      count={data?.meta.total ?? 0}
      help="Review contact form messages and package requests from the website."
      filters={
        <>
          <FilterMenu
            fields={[
              { id: "status", label: "Status", options: STATUS_OPTIONS },
              { id: "source", label: "Source", options: SOURCE_OPTIONS },
            ]}
            values={filters}
            onApply={(next) => {
              setFilters(next);
              setPage(1);
            }}
          />
          <ToolbarDivider />
          <SearchField
            value={query}
            onChange={(v) => {
              setQuery(v);
              setPage(1);
            }}
            placeholder="Search name, phone, email or message"
          />
        </>
      }
      actions={
        <ExportCsvButton
          filename="service-requests.csv"
          headers={[
            "Received",
            "Source",
            "Name",
            "Phone",
            "Email",
            "Location",
            "Package",
            "Topic",
            "Message",
            "Status",
            "Notes",
          ]}
          fetchPage={(p, perPage) =>
            adminApi.serviceRequests({
              search: query,
              status: filters["status"] ?? "",
              source: filters["source"] ?? "",
              page: p,
              per_page: perPage,
            })
          }
          toRow={(row) => [
            row.created_at ?? "",
            row.source,
            row.name,
            row.phone,
            row.email ?? "",
            row.location ?? "",
            row.package_name ?? row.package?.name ?? "",
            row.topic ?? row.reason ?? "",
            row.message ?? "",
            row.status,
            row.admin_notes ?? "",
          ]}
        />
      }
    >
      <DataTable
        columns={[
          ...columns,
          {
            key: "actions",
            header: "",
            align: "right",
            cell: (row) => (
              <div className="flex justify-end">
                <IconButton
                  icon={Eye}
                  title={`View request from ${row.name}`}
                  onClick={() => openRequest(row)}
                />
              </div>
            ),
          },
        ]}
        rows={rows}
        loading={isLoading}
        emptyTitle={error ? "Could not load requests" : "No service requests yet"}
        emptyDescription={
          error
            ? "Check the API is reachable, then reload."
            : "Contact form messages and package requests will appear here."
        }
      />
      <Pager meta={data?.meta} page={page} onPage={setPage} />

      {selected ? (
        <Dialog
          open={selected !== null}
          onOpenChange={(open) => {
            if (!open) setSelected(null);
          }}
        >
          <DialogContent className="max-h-[90vh] gap-[16px] overflow-y-auto rounded-[6px] border-dash-line p-[24px] sm:max-w-[640px]">
            <DialogHeader>
              <DialogTitle className="text-[19px] font-semibold text-dash-text">
                {selected.name}
              </DialogTitle>
              <DialogDescription className="text-[13px] text-dash-muted">
                {sourceLabel(selected.source)} · received{" "}
                {selected.created_at ? when(selected.created_at) : "—"}
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-[10px] rounded-[6px] border border-dash-line bg-[#fafafa] p-[14px] text-[13px] sm:grid-cols-2">
              <p>
                <span className="block text-dash-muted">Phone</span>
                <span className="font-medium text-dash-text">{selected.phone}</span>
              </p>
              <p>
                <span className="block text-dash-muted">Email</span>
                <span className="font-medium text-dash-text">{selected.email ?? "—"}</span>
              </p>
              <p>
                <span className="block text-dash-muted">Location</span>
                <span className="font-medium text-dash-text">{selected.location ?? "—"}</span>
              </p>
              <p>
                <span className="block text-dash-muted">Package</span>
                <span className="font-medium text-dash-text">
                  {selected.package
                    ? `${selected.package.name} · ${selected.package.speed_mbps} Mbps`
                    : selected.package_name ?? "—"}
                </span>
              </p>
              {selected.address ? (
                <p className="sm:col-span-2">
                  <span className="block text-dash-muted">Address</span>
                  <span className="font-medium text-dash-text">{selected.address}</span>
                </p>
              ) : null}
              {selected.reason || selected.topic ? (
                <p className="sm:col-span-2">
                  <span className="block text-dash-muted">Reason / topic</span>
                  <span className="font-medium text-dash-text">
                    {[selected.reason, selected.topic].filter(Boolean).join(" · ")}
                  </span>
                </p>
              ) : null}
              {selected.message ? (
                <p className="sm:col-span-2">
                  <span className="block text-dash-muted">Message</span>
                  <span className="whitespace-pre-wrap font-medium text-dash-text">
                    {selected.message}
                  </span>
                </p>
              ) : null}
              {selected.client_account ? (
                <p className="sm:col-span-2">
                  <span className="block text-dash-muted">Client account</span>
                  <span className="font-medium text-dash-text">
                    {selected.client_account.account_number} · {selected.client_account.status}
                  </span>
                </p>
              ) : null}
            </div>

            <div className="grid gap-[12px]">
              <label className="block">
                <span className="text-[14px] text-dash-muted">Status</span>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className={`${fieldCls} h-[40px]`}
                >
                  {STATUSES.map((value) => (
                    <option key={value} value={value}>
                      {statusLabel(value)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-[14px] text-dash-muted">Internal notes</span>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  placeholder="Follow-up notes for the team"
                  className={`${fieldCls} py-[10px] leading-[20px]`}
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-[8px] border-t border-dash-line pt-[14px]">
              <div className="flex flex-wrap gap-[8px]">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={accountBusy || selected.client_account !== null}
                  onClick={() => void createAccount()}
                >
                  {selected.client_account ? "Account created" : accountBusy ? "Creating…" : "Create client account"}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setInvoiceTarget(selected)}
                >
                  Create invoice
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setReceiptTarget(selected)}
                >
                  Create receipt
                </Button>
              </div>
              <Button disabled={saving} onClick={() => void saveRequest()}>
                {saving ? "Saving…" : "Save changes"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      ) : null}

      {invoiceTarget ? (
        <NewItemDialog
          key={`invoice-${invoiceTarget.id}`}
          open={invoiceTarget !== null}
          onOpenChange={(open) => {
            if (!open) setInvoiceTarget(null);
          }}
          title="Create invoice"
          description={`Create an invoice for ${invoiceTarget.name}.`}
          submitLabel="Create invoice"
          initialValues={{
            ...requestInitialValues(invoiceTarget),
            billing_cycle: "monthly",
          }}
          fields={[
            { id: "plan_name", label: "Plan name", placeholder: "Standard" },
            { id: "plan_speed", label: "Plan speed", required: false, placeholder: "20 Mbps" },
            { id: "plan_price_kes", label: "Plan price (KES)", type: "number", placeholder: "2500" },
            {
              id: "billing_cycle",
              label: "Billing cycle",
              options: [
                { value: "monthly", label: "Monthly" },
                { value: "quarterly", label: "Quarterly" },
                { value: "annually", label: "Annually" },
                { value: "one_time", label: "One time" },
              ],
            },
            {
              id: "send",
              label: "Email invoice",
              options: [
                { value: "false", label: "No" },
                { value: "true", label: "Yes" },
              ],
            },
            {
              id: "notes",
              label: "Notes",
              type: "textarea",
              rows: 3,
              required: false,
            },
          ]}
          onSubmit={(values) => void createInvoice(invoiceTarget, values)}
        />
      ) : null}

      {receiptTarget ? (
        <NewItemDialog
          key={`receipt-${receiptTarget.id}`}
          open={receiptTarget !== null}
          onOpenChange={(open) => {
            if (!open) setReceiptTarget(null);
          }}
          title="Create receipt"
          description={`Create a receipt for ${receiptTarget.name}.`}
          submitLabel="Create receipt"
          initialValues={{
            ...requestInitialValues(receiptTarget),
            payment_method: "mobile_money",
            payment_reference: "",
            status: "paid",
          }}
          fields={[
            { id: "plan_name", label: "Plan name", placeholder: "Standard" },
            { id: "plan_speed", label: "Plan speed", required: false, placeholder: "20 Mbps" },
            { id: "plan_price_kes", label: "Plan price (KES)", type: "number", placeholder: "2500" },
            {
              id: "payment_method",
              label: "Payment method",
              options: [
                { value: "mobile_money", label: "Mobile money" },
                { value: "cash", label: "Cash" },
                { value: "card", label: "Card" },
                { value: "bank_transfer", label: "Bank transfer" },
                { value: "cheque", label: "Cheque" },
                { value: "other", label: "Other" },
              ],
            },
            {
              id: "payment_reference",
              label: "Payment reference",
              required: false,
              placeholder: "M-Pesa code or bank ref",
            },
            {
              id: "status",
              label: "Status",
              options: [
                { value: "paid", label: "Paid" },
                { value: "issued", label: "Issued" },
              ],
            },
            {
              id: "send",
              label: "Email receipt",
              options: [
                { value: "false", label: "No" },
                { value: "true", label: "Yes" },
              ],
            },
            {
              id: "notes",
              label: "Notes",
              type: "textarea",
              rows: 3,
              required: false,
            },
          ]}
          onSubmit={(values) => void createReceipt(receiptTarget, values)}
        />
      ) : null}
    </Page>
  );
}
