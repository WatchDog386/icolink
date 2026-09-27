import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Ellipsis, Package, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/app/Button";
import { DataTable, type Column } from "@/components/app/DataTable";
import { NewItemDialog } from "@/components/app/NewItemDialog";
import { EmptyState, Page } from "@/components/app/PageHeader";
import { StatusText } from "@/components/app/StatusPill";
import { FilterMenu, MenuButton, SearchField, ViewToggle } from "@/components/app/Toolbar";
import { ApiError } from "@/lib/api";
import { useProducts } from "@/lib/classic-data";
import { liveApi, type LiveProduct } from "@/lib/live-api";
import { formatMoney } from "@/lib/mock";
import { shortDate } from "@/lib/format";
import { copyText, toast } from "@/lib/actions";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dashboard/products")({
  head: () => ({
    meta: [
      { title: "Products — TrioPay" },
      {
        name: "description",
        content: "The goods you sell through payment pages and storefronts, with stock levels.",
      },
      { property: "og:title", content: "Products — TrioPay" },
      { property: "og:description", content: "Manage products, prices and stock." },
    ],
  }),
  component: Products,
});

const statusOf = (p: LiveProduct) => (p.active ? "ACTIVE" : "INACTIVE");

function Products() {
  const queryClient = useQueryClient();
  const { rows, loading, error } = useProducts();
  const [view, setView] = useState<"grid" | "list">("grid");
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({ status: "" });
  const [dialogOpen, setDialogOpen] = useState(false);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter(
      (p) =>
        (!filters["status"] || statusOf(p) === filters["status"]) &&
        (!q || `${p.name} ${p.description ?? ""}`.toLowerCase().includes(q)),
    );
  }, [rows, query, filters]);

  const menu = (p: LiveProduct) => [
    { label: "Copy product ID", onSelect: () => void copyText(p.id, "Product ID copied") },
  ];

  const columns: Column<LiveProduct>[] = [
    { key: "name", header: "Name", cell: (r) => <span className="font-medium">{r.name}</span> },
    {
      key: "price",
      header: "Price",
      cell: (r) => (
        <span className="numeric font-semibold">{formatMoney(r.price, r.currency)}</span>
      ),
    },
    { key: "status", header: "Status", cell: (r) => <StatusText status={statusOf(r)} /> },
    {
      key: "created",
      header: "Created",
      cell: (r) => (r.created ? shortDate(r.created) : "—"),
    },
    {
      key: "menu",
      header: "",
      align: "right",
      cell: (r) => (
        <MenuButton
          trigger={
            <button
              aria-label={`Actions for ${r.name}`}
              className="text-dash-muted hover:text-dash-text"
            >
              <Ellipsis size={18} />
            </button>
          }
          items={menu(r)}
        />
      ),
    },
  ];

  const newButton = (
    <Button icon={Plus} onClick={() => setDialogOpen(true)}>
      New Product
    </Button>
  );

  const create = (v: Record<string, string>) => {
    const name = (v["name"] ?? "").trim();
    const price = Math.round(parseFloat(v["price"] ?? "0") * 100);
    if (!(price >= 100)) {
      toast.error("Enter a price of at least KES 1");
      return false;
    }
    const description = v["description"]?.trim();
    void liveApi.createProduct({ name, price, ...(description ? { description } : {}) }).then(
      () => {
        void queryClient.invalidateQueries({ queryKey: ["live", "products"] });
        setDialogOpen(false);
        toast.success(`${name} added to your products`);
      },
      (err: unknown) =>
        toast.error(err instanceof ApiError ? err.message : "Couldn't add the product"),
    );
    // Closes once the API accepts it.
    return false;
  };

  return (
    <Page
      title="Products"
      count={visible.length}
      help="Products you can sell with payment pages and storefronts."
      filters={
        <>
          <ViewToggle value={view} onChange={setView} />
          <FilterMenu
            variant="box"
            fields={[
              {
                id: "status",
                label: "Status",
                options: [
                  { value: "", label: "All products" },
                  { value: "ACTIVE", label: "Active" },
                  { value: "INACTIVE", label: "Inactive" },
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
            className="sm:w-[180px]"
          />
        </>
      }
      actions={newButton}
    >
      {view === "list" || loading ? (
        <DataTable
          columns={columns}
          rows={visible}
          caption="Products"
          status={statusOf}
          pageSize={10}
          noun="products"
          loading={loading}
          emptyTitle={error ? "Couldn't load products" : "No products"}
          emptyDescription="Add the things you sell so customers can buy them from a page or storefront."
          emptyAction={newButton}
        />
      ) : visible.length === 0 ? (
        <EmptyState
          title={
            error ? "Couldn't load products" : rows.length ? "No matching products" : "No products"
          }
          description="Add the things you sell so customers can buy them from a page or storefront."
          action={newButton}
        />
      ) : (
        <ul className="grid gap-[24px] sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((p) => (
            <li
              key={p.id}
              className="overflow-hidden rounded-[4px] border border-dash-line bg-white shadow-[0_1px_2px_rgb(0_0_0/0.03)]"
            >
              <div className="grid h-[150px] place-items-center bg-[#20262c]">
                <span className="grid h-[120px] w-[80px] place-items-center rounded-[3px] bg-white/95">
                  <Package size={34} strokeWidth={1.4} className="text-[#9aa5b1]" aria-hidden />
                </span>
              </div>
              <div className="flex items-start justify-between gap-3 px-[30px] py-[20px]">
                <div className="min-w-0">
                  <p className="truncate text-[15px] font-medium text-dash-text">{p.name}</p>
                  <p className="numeric mt-[2px] text-[14px] text-dash-text">
                    {formatMoney(p.price, p.currency)}
                  </p>
                  <p className="mt-[6px] flex items-center gap-[8px] text-[14px] text-dash-muted">
                    <span
                      className={cn(
                        "size-[8px] rounded-full",
                        p.active ? "bg-dash-green" : "bg-dash-faint",
                      )}
                    />
                    {p.active ? "Active" : "Inactive"}
                  </p>
                </div>
                <MenuButton
                  trigger={
                    <button
                      aria-label={`Actions for ${p.name}`}
                      className="-mr-[6px] grid size-[30px] place-items-center rounded text-dash-muted hover:bg-[#f3f3f3] hover:text-dash-text"
                    >
                      <Ellipsis size={18} />
                    </button>
                  }
                  items={menu(p)}
                />
              </div>
            </li>
          ))}
        </ul>
      )}

      <NewItemDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="New Product"
        description="Products can be sold on payment pages and storefronts."
        fields={[
          { id: "name", label: "Product name", placeholder: "Hass Avocados (1kg)" },
          { id: "price", label: "Price (KES)", type: "number", placeholder: "250" },
          {
            id: "description",
            label: "Description",
            type: "textarea",
            required: false,
            placeholder: "What customers get",
          },
        ]}
        submitLabel="Create Product"
        onSubmit={create}
      />
    </Page>
  );
}
