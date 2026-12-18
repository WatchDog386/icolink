import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useState } from "react";
import {
  DetailSheet,
  EmptyNote,
  FormDialog,
  LiveButton,
  LivePage,
  LiveTable,
  Pager,
  SearchBox,
  money,
  noResults,
  useLiveQuery,
  type LiveColumn,
} from "@/components/app/live/ui";
import { liveApi, type LiveCustomer } from "@/lib/live-api";
import { toast } from "@/lib/actions";
import { shortDate } from "@/lib/format";

export const Route = createFileRoute("/v2/customers")({
  head: () => ({ meta: [{ title: "Customers — ICOLINK" }] }),
  component: CustomersPage,
});

function CustomersPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [adding, setAdding] = useState(false);
  const [selected, setSelected] = useState<LiveCustomer | null>(null);

  const params = { page, per_page: 20, search };
  const query = useLiveQuery(["customers", params], () => liveApi.customers(params));

  const columns: LiveColumn<LiveCustomer>[] = [
    {
      key: "email",
      header: "Email",
      cell: (c) => <span className="font-medium text-lv-text">{c.email}</span>,
    },
    { key: "phone", header: "Phone", cell: (c) => c.phone ?? "—", wide: true },
    {
      key: "payments",
      header: "Payments",
      align: "right",
      cell: (c) => <span className="numeric">{(c.payments ?? 0).toLocaleString("en-KE")}</span>,
    },
    {
      key: "spend",
      header: "Total spend",
      align: "right",
      cell: (c) => <span className="numeric">{money(c.spend)}</span>,
      wide: true,
    },
    {
      key: "since",
      header: "Customer since",
      align: "right",
      cell: (c) => (
        <span className="text-lv-muted">{c.first_seen ? shortDate(c.first_seen) : "—"}</span>
      ),
    },
  ];

  return (
    <LivePage
      title="Customers"
      actions={
        <LiveButton variant="primary" icon={Plus} onClick={() => setAdding(true)}>
          Add customer
        </LiveButton>
      }
      toolbar={
        <SearchBox
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search by email"
        />
      }
      footer={<Pager meta={query.data?.meta} onPage={setPage} />}
    >
      <LiveTable
        columns={columns}
        rows={query.data?.data}
        rowKey={(c) => c.id}
        loading={query.isLoading}
        error={query.error}
        onRetry={() => void query.refetch()}
        onRowClick={setSelected}
        empty={
          search ? (
            <EmptyNote title="No customers">{noResults("customers")}</EmptyNote>
          ) : (
            <EmptyNote title="No customers">
              Everyone who pays you is added here automatically.
            </EmptyNote>
          )
        }
      />

      <DetailSheet
        open={selected !== null}
        onOpenChange={(o) => !o && setSelected(null)}
        title={selected?.email ?? ""}
        subtitle={selected?.id}
        rows={
          selected
            ? [
                ["Email", selected.email],
                ["Phone", selected.phone ?? "—"],
                ["Payments", (selected.payments ?? 0).toLocaleString("en-KE")],
                ["Total spend", money(selected.spend)],
                ["Customer since", selected.first_seen ? shortDate(selected.first_seen) : "—"],
                [
                  "Customer code",
                  <span key="c" className="font-mono text-[12px]">
                    {selected.id}
                  </span>,
                ],
              ]
            : []
        }
      />

      <FormDialog
        open={adding}
        onOpenChange={setAdding}
        title="Add customer"
        description="Save a customer to invoice them or put them on a plan."
        fields={[
          {
            id: "email",
            label: "Email address",
            type: "email",
            placeholder: "wanjiku@example.co.ke",
          },
          { id: "phone", label: "Phone number", placeholder: "+254 712 345 678", optional: true },
        ]}
        submitLabel="Add customer"
        onSubmit={async (v) => {
          await liveApi.createCustomer({
            email: (v["email"] ?? "").trim(),
            ...(v["phone"]?.trim() ? { phone: v["phone"].trim() } : {}),
          });
          void queryClient.invalidateQueries({ queryKey: ["live", "customers"] });
          toast.success("Customer added");
        }}
      />
    </LivePage>
  );
}
