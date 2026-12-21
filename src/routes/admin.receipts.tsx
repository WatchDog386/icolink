import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { MoreHorizontal, Plus } from "lucide-react";
import { BillingFormDialog } from "@/components/app/admin/BillingFormDialog";
import { ExportCsvButton, kes, Pager } from "@/components/app/admin/AdminUi";
import { Button, IconButton } from "@/components/app/Button";
import { DataTable, type Column } from "@/components/app/DataTable";
import { NewItemDialog } from "@/components/app/NewItemDialog";
import { Page } from "@/components/app/PageHeader";
import { StatusText } from "@/components/app/StatusPill";
import { FilterMenu, SearchField, ToolbarDivider } from "@/components/app/Toolbar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "@/lib/actions";
import { adminApi, ApiError, type AdminReceipt, type AdminReceiptPayload } from "@/lib/api";
import { shortDate } from "@/lib/format";
import { printReceipt } from "@/lib/print-document";

export const Route = createFileRoute("/admin/receipts")({
  component: AdminReceiptsPage,
});

const STATUS_OPTIONS = [
  { value: "", label: "All receipts" },
  { value: "draft", label: "Draft" },
  { value: "issued", label: "Issued" },
  { value: "paid", label: "Paid" },
  { value: "cancelled", label: "Cancelled" },
  { value: "refunded", label: "Refunded" },
];

const METHOD_LABELS: Record<string, string> = {
  mobile_money: "Mobile money",
  cash: "Cash",
  card: "Card",
  bank_transfer: "Bank transfer",
  cheque: "Cheque",
  other: "Other",
};

const columns: Column<AdminReceipt>[] = [
  {
    key: "receipt",
    header: "Receipt",
    cell: (row) => (
      <>
        <span className="numeric block font-medium text-dash-text">{row.receipt_number}</span>
        <span className="block text-[13px] text-dash-muted">{row.customer_name}</span>
        <span className="block text-[12px] text-dash-muted">{row.customer_email}</span>
      </>
    ),
  },
  {
    key: "plan",
    header: "Details",
    cell: (row) => (
      <>
        <span className="block">{row.plan_name ?? row.service_description ?? "—"}</span>
        {row.invoice_number ? (
          <span className="block text-[12px] text-dash-muted">Invoice {row.invoice_number}</span>
        ) : (
          <span className="block text-[12px] text-dash-muted">Standalone receipt</span>
        )}
      </>
    ),
  },
  {
    key: "status",
    header: "Status",
    cell: (row) => <StatusText status={row.status.toUpperCase()} />,
  },
  {
    key: "payment",
    header: "Payment",
    cell: (row) => (
      <>
        <span className="block text-dash-muted">
          {row.payment_date ? shortDate(row.payment_date) : "—"}
        </span>
        <span className="block text-[12px] text-dash-muted">
          {METHOD_LABELS[row.payment_method] ?? row.payment_method}
        </span>
      </>
    ),
  },
  {
    key: "total",
    header: "Total",
    align: "right",
    cell: (row) => <span className="numeric font-medium">KES {kes(row.total)}</span>,
  },
  {
    key: "paid",
    header: "Paid",
    align: "right",
    cell: (row) => <span className="numeric text-dash-muted">KES {kes(row.amount_paid)}</span>,
  },
  {
    key: "balance",
    header: "Balance",
    align: "right",
    cell: (row) => (
      <span
        className={
          row.balance > 0 ? "numeric font-semibold text-dash-amber" : "numeric text-dash-muted"
        }
      >
        KES {kes(row.balance)}
      </span>
    ),
  },
];

function AdminReceiptsPage() {
  const queryClient = useQueryClient();
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({ status: "" });
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<AdminReceipt | null>(null);
  const [refundTarget, setRefundTarget] = useState<AdminReceipt | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin", "receipts", query, filters["status"], page],
    queryFn: () =>
      adminApi.receipts({
        search: query,
        status: filters["status"] ?? "",
        page,
      }),
  });
  const { data: overview } = useQuery({
    queryKey: ["admin", "overview", 30],
    queryFn: () => adminApi.overview(30),
  });

  const rows = data?.data ?? [];
  const billing = overview?.billing;
  const average = billing && billing.receipts > 0 ? billing.receipts_total / billing.receipts : 0;

  const runAction = async (id: string, action: () => Promise<unknown>, successMessage?: string) => {
    setBusyId(id);
    try {
      await action();
      if (successMessage) toast.success(successMessage);
      await queryClient.invalidateQueries({ queryKey: ["admin"] });
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Action failed. Try again.");
    } finally {
      setBusyId(null);
    }
  };

  const saveReceipt = async (payload: AdminReceiptPayload) => {
    const res = editing
      ? await adminApi.updateReceipt(editing.id, payload)
      : await adminApi.createReceipt(payload);
    toast.success(`Receipt ${res.data.receipt_number} saved.`);
    await queryClient.invalidateQueries({ queryKey: ["admin"] });
  };

  const openCreate = () => {
    setEditing(null);
    setDialogOpen(true);
  };

  return (
    <Page
      title="Receipts"
      count={data?.meta.total ?? 0}
      help="Record payments and issue receipts, including receipts generated from invoices."
      filters={
        <>
          <FilterMenu
            fields={[{ id: "status", label: "Status", options: STATUS_OPTIONS }]}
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
            placeholder="Search receipt, invoice or customer"
          />
        </>
      }
      actions={
        <>
          <ExportCsvButton
            filename="receipts.csv"
            headers={[
              "Receipt",
              "Invoice",
              "Customer",
              "Email",
              "Plan",
              "Status",
              "Payment date",
              "Method",
              "Total (KES)",
              "Paid (KES)",
              "Balance (KES)",
            ]}
            fetchPage={(p, perPage) =>
              adminApi.receipts({
                search: query,
                status: filters["status"] ?? "",
                page: p,
                per_page: perPage,
              })
            }
            toRow={(row) => [
              row.receipt_number,
              row.invoice_number ?? "",
              row.customer_name,
              row.customer_email,
              row.plan_name ?? "",
              row.status,
              row.payment_date ?? "",
              METHOD_LABELS[row.payment_method] ?? row.payment_method,
              row.total / 100,
              row.amount_paid / 100,
              row.balance / 100,
            ]}
          />
          <Button icon={Plus} onClick={openCreate}>
            New receipt
          </Button>
        </>
      }
    >
      {billing ? (
        <div className="grid gap-[14px] sm:grid-cols-3">
          <div className="rounded-[8px] border border-dash-line bg-white px-[16px] py-[14px]">
            <p className="text-[13px] text-dash-muted">Receipts recorded</p>
            <p className="numeric mt-[6px] text-[20px] font-semibold text-dash-text">
              {billing.receipts.toLocaleString("en-KE")}
            </p>
            <p className="mt-[2px] text-[12px] text-dash-muted">All issued receipts</p>
          </div>
          <div className="rounded-[8px] border border-dash-line bg-white px-[16px] py-[14px]">
            <p className="text-[13px] text-dash-muted">Receipts total</p>
            <p className="numeric mt-[6px] text-[20px] font-semibold text-dash-green">
              KES {kes(billing.receipts_total)}
            </p>
            <p className="mt-[2px] text-[12px] text-dash-muted">Recorded collections</p>
          </div>
          <div className="rounded-[8px] border border-dash-line bg-white px-[16px] py-[14px]">
            <p className="text-[13px] text-dash-muted">Average receipt</p>
            <p className="numeric mt-[6px] text-[20px] font-semibold text-dash-text">
              KES {kes(Math.round(average))}
            </p>
            <p className="mt-[2px] text-[12px] text-dash-muted">Mean receipt value</p>
          </div>
        </div>
      ) : null}

      <DataTable
        columns={[
          ...columns,
          {
            key: "actions",
            header: "",
            align: "right",
            cell: (row) => (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <IconButton
                    icon={MoreHorizontal}
                    title={`Actions for ${row.receipt_number}`}
                    disabled={busyId === row.id}
                  />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-[190px]">
                  <DropdownMenuItem
                    onSelect={() => {
                      setEditing(row);
                      setDialogOpen(true);
                    }}
                    className="text-[13px]"
                  >
                    Edit receipt
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => printReceipt(row)} className="text-[13px]">
                    Print / Save PDF
                  </DropdownMenuItem>
                  {!["paid", "refunded", "cancelled"].includes(row.status) ? (
                    <DropdownMenuItem
                      onSelect={() =>
                        void runAction(
                          row.id,
                          () => adminApi.markReceiptPaid(row.id),
                          "Receipt marked as paid.",
                        )
                      }
                      className="text-[13px]"
                    >
                      Mark as paid
                    </DropdownMenuItem>
                  ) : null}
                  {!["refunded", "cancelled"].includes(row.status) && row.amount_paid > 0 ? (
                    <DropdownMenuItem onSelect={() => setRefundTarget(row)} className="text-[13px]">
                      Refund receipt
                    </DropdownMenuItem>
                  ) : null}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onSelect={() => {
                      if (window.confirm(`Delete receipt ${row.receipt_number}?`)) {
                        void runAction(
                          row.id,
                          () => adminApi.deleteReceipt(row.id),
                          "Receipt deleted.",
                        );
                      }
                    }}
                    className="text-[13px] font-medium text-dash-red focus:text-dash-red"
                  >
                    Delete receipt
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ),
          },
        ]}
        rows={rows}
        loading={isLoading}
        emptyTitle={error ? "Could not load receipts" : "No receipts yet"}
        emptyDescription={
          error
            ? "Check the API is reachable, then reload."
            : "Record a receipt for a customer or generate one from an invoice."
        }
        emptyAction={
          !error ? (
            <Button icon={Plus} onClick={openCreate}>
              New receipt
            </Button>
          ) : undefined
        }
      />
      <Pager meta={data?.meta} page={page} onPage={setPage} />

      <BillingFormDialog
        kind="receipt"
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) setEditing(null);
        }}
        record={editing}
        onSubmit={saveReceipt}
      />

      {refundTarget ? (
        <NewItemDialog
          key={refundTarget.id}
          open={refundTarget !== null}
          onOpenChange={(open) => {
            if (!open) setRefundTarget(null);
          }}
          title={`Refund ${refundTarget.receipt_number}`}
          description={`Refund up to KES ${kes(refundTarget.amount_paid)} paid on this receipt.`}
          submitLabel="Refund receipt"
          fields={[
            {
              id: "refund_amount",
              label: "Refund amount (KES)",
              type: "number",
              placeholder: String(refundTarget.amount_paid / 100),
            },
            {
              id: "refund_reason",
              label: "Reason",
              type: "textarea",
              rows: 3,
              required: false,
              placeholder: "Reason for the refund (optional)",
            },
          ]}
          initialValues={{
            refund_amount: String(refundTarget.amount_paid / 100),
            refund_reason: refundTarget.refund_reason ?? "",
          }}
          onSubmit={(values) => {
            const amount = Math.round(Number(values["refund_amount"] ?? "0") * 100);
            if (!Number.isFinite(amount) || amount <= 0) {
              toast.error("Enter a refund amount greater than zero.");
              return false;
            }
            if (amount > refundTarget.amount_paid) {
              toast.error(`Refund cannot exceed KES ${kes(refundTarget.amount_paid)}.`);
              return false;
            }
            const reason = values["refund_reason"]?.trim();
            const target = refundTarget;
            void runAction(
              target.id,
              () =>
                adminApi.refundReceipt(target.id, {
                  refund_amount: amount,
                  ...(reason ? { refund_reason: reason } : {}),
                }),
              "Receipt refunded.",
            );
            return true;
          }}
        />
      ) : null}
    </Page>
  );
}
