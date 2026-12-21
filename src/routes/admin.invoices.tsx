import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { FileText, MoreHorizontal, Plus } from "lucide-react";
import { ExportCsvButton, kes, Pager } from "@/components/app/admin/AdminUi";
import { BillingFormDialog } from "@/components/app/admin/BillingFormDialog";
import { Button, IconButton } from "@/components/app/Button";
import { DataTable, type Column } from "@/components/app/DataTable";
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
import { adminApi, ApiError, type AdminInvoice, type AdminInvoicePayload } from "@/lib/api";
import { shortDate } from "@/lib/format";
import { printInvoice } from "@/lib/print-document";

export const Route = createFileRoute("/admin/invoices")({
  component: AdminInvoicesPage,
});

const STATUS_OPTIONS = [
  { value: "", label: "All invoices" },
  { value: "draft", label: "Draft" },
  { value: "pending", label: "Pending" },
  { value: "sent", label: "Sent" },
  { value: "paid", label: "Paid" },
  { value: "partially_paid", label: "Partially paid" },
  { value: "overdue", label: "Overdue" },
  { value: "cancelled", label: "Cancelled" },
  { value: "completed", label: "Completed" },
];

const columns: Column<AdminInvoice>[] = [
  {
    key: "invoice",
    header: "Invoice",
    cell: (row) => (
      <>
        <span className="numeric block font-medium text-dash-text">{row.invoice_number}</span>
        <span className="block text-[13px] text-dash-muted">{row.customer_name}</span>
        <span className="block text-[12px] text-dash-muted">{row.customer_email}</span>
      </>
    ),
  },
  {
    key: "plan",
    header: "Plan",
    cell: (row) => (
      <>
        <span className="block">{row.plan_name}</span>
        {row.plan_speed ? (
          <span className="block text-[12px] text-dash-muted">{row.plan_speed}</span>
        ) : null}
      </>
    ),
  },
  {
    key: "status",
    header: "Status",
    cell: (row) => <StatusText status={row.status.toUpperCase()} />,
  },
  {
    key: "issued",
    header: "Issued",
    cell: (row) => (
      <span className="whitespace-nowrap text-dash-muted">
        {row.invoice_date ? shortDate(row.invoice_date) : "—"}
      </span>
    ),
  },
  {
    key: "due",
    header: "Due",
    cell: (row) => (
      <span className="whitespace-nowrap text-dash-muted">
        {row.due_date ? shortDate(row.due_date) : "—"}
      </span>
    ),
  },
  {
    key: "total",
    header: "Total",
    align: "right",
    cell: (row) => <span className="numeric font-medium">KES {kes(row.total_amount)}</span>,
  },
  {
    key: "balance",
    header: "Balance",
    align: "right",
    cell: (row) => (
      <span
        className={
          row.balance_due > 0 ? "numeric font-semibold text-dash-amber" : "numeric text-dash-muted"
        }
      >
        KES {kes(row.balance_due)}
      </span>
    ),
  },
];

function AdminInvoicesPage() {
  const queryClient = useQueryClient();
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({ status: "" });
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<AdminInvoice | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin", "invoices", query, filters["status"], page],
    queryFn: () =>
      adminApi.invoices({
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

  const saveInvoice = async (payload: AdminInvoicePayload) => {
    const res = editing
      ? await adminApi.updateInvoice(editing.id, payload)
      : await adminApi.createInvoice(payload);
    toast.success(`Invoice ${res.data.invoice_number} saved.`);
    await queryClient.invalidateQueries({ queryKey: ["admin"] });
  };

  const openCreate = () => {
    setEditing(null);
    setDialogOpen(true);
  };

  return (
    <Page
      title="Invoices"
      count={data?.meta.total ?? 0}
      help="Create and manage customer invoices for internet plans and installations."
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
            placeholder="Search invoice, customer or plan"
          />
        </>
      }
      actions={
        <>
          <ExportCsvButton
            filename="invoices.csv"
            headers={[
              "Invoice",
              "Customer",
              "Email",
              "Plan",
              "Status",
              "Issued",
              "Due",
              "Total (KES)",
              "Paid (KES)",
              "Balance (KES)",
            ]}
            fetchPage={(p, perPage) =>
              adminApi.invoices({
                search: query,
                status: filters["status"] ?? "",
                page: p,
                per_page: perPage,
              })
            }
            toRow={(row) => [
              row.invoice_number,
              row.customer_name,
              row.customer_email,
              row.plan_name,
              row.status,
              row.invoice_date ?? "",
              row.due_date ?? "",
              row.total_amount / 100,
              row.amount_paid / 100,
              row.balance_due / 100,
            ]}
          />
          <Button icon={Plus} onClick={openCreate}>
            New invoice
          </Button>
        </>
      }
    >
      {billing ? (
        <div className="grid gap-[14px] sm:grid-cols-3">
          <div className="rounded-[8px] border border-dash-line bg-white px-[16px] py-[14px]">
            <p className="flex items-center gap-[6px] text-[13px] text-dash-muted">
              <FileText size={14} /> Total invoiced
            </p>
            <p className="numeric mt-[6px] text-[20px] font-semibold text-dash-text">
              KES {kes(billing.invoiced_total)}
            </p>
            <p className="mt-[2px] text-[12px] text-dash-muted">
              {billing.invoices.toLocaleString("en-KE")} invoices
            </p>
          </div>
          <div className="rounded-[8px] border border-dash-line bg-white px-[16px] py-[14px]">
            <p className="text-[13px] text-dash-muted">Collected</p>
            <p className="numeric mt-[6px] text-[20px] font-semibold text-dash-green">
              KES {kes(billing.collected_total)}
            </p>
            <p className="mt-[2px] text-[12px] text-dash-muted">Across all invoices</p>
          </div>
          <div className="rounded-[8px] border border-dash-line bg-white px-[16px] py-[14px]">
            <p className="text-[13px] text-dash-muted">Outstanding</p>
            <p className="numeric mt-[6px] text-[20px] font-semibold text-dash-amber">
              KES {kes(billing.outstanding_amount)}
            </p>
            <p className="mt-[2px] text-[12px] text-dash-muted">
              {billing.outstanding_invoices.toLocaleString("en-KE")} open invoices
            </p>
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
                    title={`Actions for ${row.invoice_number}`}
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
                    Edit invoice
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => printInvoice(row)} className="text-[13px]">
                    Print / Save PDF
                  </DropdownMenuItem>
                  {!["paid", "completed", "cancelled"].includes(row.status) ? (
                    <>
                      <DropdownMenuItem
                        onSelect={() =>
                          void runAction(
                            row.id,
                            () => adminApi.markInvoicePaid(row.id),
                            "Invoice marked as paid.",
                          )
                        }
                        className="text-[13px]"
                      >
                        Mark as paid
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onSelect={() =>
                          void runAction(row.id, async () => {
                            const res = await adminApi.generateReceiptFromInvoice(row.id);
                            toast.success(`Receipt ${res.data.receipt_number} created.`);
                          })
                        }
                        className="text-[13px]"
                      >
                        Generate receipt
                      </DropdownMenuItem>
                    </>
                  ) : null}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onSelect={() => {
                      if (window.confirm(`Delete invoice ${row.invoice_number}?`)) {
                        void runAction(
                          row.id,
                          () => adminApi.deleteInvoice(row.id),
                          "Invoice deleted.",
                        );
                      }
                    }}
                    className="text-[13px] font-medium text-dash-red focus:text-dash-red"
                  >
                    Delete invoice
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ),
          },
        ]}
        rows={rows}
        loading={isLoading}
        emptyTitle={error ? "Could not load invoices" : "No invoices yet"}
        emptyDescription={
          error
            ? "Check the API is reachable, then reload."
            : "Create an invoice for a customer or try a different search."
        }
        emptyAction={
          !error ? (
            <Button icon={Plus} onClick={openCreate}>
              New invoice
            </Button>
          ) : undefined
        }
      />
      <Pager meta={data?.meta} page={page} onPage={setPage} />

      <BillingFormDialog
        kind="invoice"
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) setEditing(null);
        }}
        record={editing}
        onSubmit={saveInvoice}
      />
    </Page>
  );
}
