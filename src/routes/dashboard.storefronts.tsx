import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Store } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/app/Button";
import { DataTable, type Column } from "@/components/app/DataTable";
import { NewItemDialog } from "@/components/app/NewItemDialog";
import { EmptyState, Page } from "@/components/app/PageHeader";
import { StatusText } from "@/components/app/StatusPill";
import { FilterMenu, SearchField } from "@/components/app/Toolbar";
import { ApiError } from "@/lib/api";
import { useStorefronts, type Storefront } from "@/lib/classic-data";
import { liveApi } from "@/lib/live-api";
import { shortDate } from "@/lib/format";
import { copyText, toast } from "@/lib/actions";

export const Route = createFileRoute("/dashboard/storefronts")({
  head: () => ({
    meta: [
      { title: "Storefronts — ICOLINK" },
      {
        name: "description",
        content: "Sell several products from one shareable shop page, with orders and delivery.",
      },
      { property: "og:title", content: "Storefronts — ICOLINK" },
      { property: "og:description", content: "Sell multiple products on a single page." },
    ],
  }),
  component: Storefronts,
});

const columns: Column<Storefront>[] = [
  { key: "name", header: "Name", cell: (r) => <span className="font-medium">{r.name}</span> },
  {
    key: "slug",
    header: "Store handle",
    cell: (r) => (
      <button
        onClick={(e) => {
          e.stopPropagation();
          void copyText(r.slug, "Store handle copied");
        }}
        className="numeric text-dash-blue hover:underline"
      >
        {r.slug}
      </button>
    ),
  },
  {
    key: "products",
    header: "Products",
    cell: (r) => <span className="numeric">{r.products ?? 0}</span>,
  },
  { key: "status", header: "Status", cell: (r) => <StatusText status={r.status} /> },
  {
    key: "created",
    header: "Created",
    align: "right",
    cell: (r) => (r.created ? shortDate(r.created) : "—"),
  },
];

function Storefronts() {
  const queryClient = useQueryClient();
  const { rows, loading, error } = useStorefronts();
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({ status: "" });
  const [dialogOpen, setDialogOpen] = useState(false);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter(
      (s) =>
        (!filters["status"] || s.status === filters["status"]) &&
        (!q || `${s.name} ${s.slug}`.toLowerCase().includes(q)),
    );
  }, [rows, query, filters]);

  const newButton = (
    <Button icon={Plus} onClick={() => setDialogOpen(true)}>
      New Storefront
    </Button>
  );

  const create = (v: Record<string, string>) => {
    const name = (v["name"] ?? "").trim();
    void liveApi.createStorefront({ name }).then(
      () => {
        void queryClient.invalidateQueries({ queryKey: ["live", "storefronts"] });
        setDialogOpen(false);
        toast.success(`Storefront "${name}" created as a draft`);
      },
      (err: unknown) =>
        toast.error(err instanceof ApiError ? err.message : "Couldn't create the storefront"),
    );
    // Closes once the API accepts it.
    return false;
  };

  return (
    <Page
      title="Storefronts"
      count={visible.length}
      help="A storefront is a simple online shop: pick products, share one link, and take orders."
      filters={
        <>
          <FilterMenu
            variant="box"
            fields={[
              {
                id: "status",
                label: "Status",
                options: [
                  { value: "", label: "All storefronts" },
                  { value: "PUBLISHED", label: "Published" },
                  { value: "DRAFT", label: "Draft" },
                ],
              },
            ]}
            values={filters}
            onApply={setFilters}
          />
          <SearchField
            value={query}
            onChange={setQuery}
            placeholder="Search"
            className="sm:w-[200px]"
          />
        </>
      }
      actions={newButton}
    >
      {!loading && !error && rows.length === 0 ? (
        <EmptyState
          icon={Store}
          title="Welcome to Storefronts"
          description="Sell multiple products on a single page."
          action={newButton}
        />
      ) : (
        <DataTable
          columns={columns}
          rows={visible}
          caption="Storefronts"
          status={(s) => s.status}
          noun="storefronts"
          loading={loading}
          emptyTitle={error ? "Couldn't load storefronts" : "No storefronts match"}
          emptyDescription={error ? "Try again in a moment." : "Try clearing your filters."}
        />
      )}

      <NewItemDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="New Storefront"
        description="Storefronts start as drafts."
        fields={[{ id: "name", label: "Storefront name", placeholder: "ICOLINK Internet Shop" }]}
        submitLabel="Create Storefront"
        onSubmit={create}
      />
    </Page>
  );
}
