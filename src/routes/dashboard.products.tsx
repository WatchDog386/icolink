import { createFileRoute } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import { Apple, Carrot, CupSoda, Egg, Ellipsis, Milk, Package, Plus, Wheat } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/app/Button";
import { DataTable, type Column } from "@/components/app/DataTable";
import { NewItemDialog } from "@/components/app/NewItemDialog";
import { EmptyState, Page } from "@/components/app/PageHeader";
import { FilterMenu, MenuButton, SearchField, ViewToggle } from "@/components/app/Toolbar";
import { formatMoney, products as seed } from "@/lib/mock";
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

type Product = (typeof seed)[number];

/** Fixtures carry no photos, so each product gets a tinted tile with an icon. */
const ART: Record<string, { icon: LucideIcon; bg: string; fg: string }> = {
  fruit: { icon: Apple, bg: "#1b2a1f", fg: "#6aa84f" },
  juice: { icon: CupSoda, bg: "#2b2213", fg: "#e8a33d" },
  veg: { icon: Carrot, bg: "#1f2418", fg: "#e07a3a" },
  eggs: { icon: Egg, bg: "#2a2520", fg: "#c9a57b" },
  grain: { icon: Wheat, bg: "#27231a", fg: "#c8a24a" },
  dairy: { icon: Milk, bg: "#17222c", fg: "#4b8fc9" },
};
const artFor = (kind: string) => ART[kind] ?? { icon: Package, bg: "#20262c", fg: "#9aa5b1" };

function stockLabel(p: Product) {
  if (p.stock === null) return { text: "Unlimited", status: "ACTIVE" };
  if (p.stock === 0) return { text: "Out of stock", status: "OUT_OF_STOCK" };
  return { text: `${p.stock} in stock`, status: p.stock < 10 ? "PENDING" : "ACTIVE" };
}

const DOT: Record<string, string> = {
  ACTIVE: "bg-dash-green",
  PENDING: "bg-dash-amber",
  OUT_OF_STOCK: "bg-dash-red",
};

function Products() {
  const [rows, setRows] = useState(seed);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({ stock: "" });
  const [dialogOpen, setDialogOpen] = useState(false);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((p) => {
      const s = stockLabel(p).status;
      if (filters["stock"] === "in" && s === "OUT_OF_STOCK") return false;
      if (filters["stock"] === "out" && s !== "OUT_OF_STOCK") return false;
      return !q || p.name.toLowerCase().includes(q);
    });
  }, [rows, query, filters]);

  const setStock = (p: Product, stock: number | null) => {
    setRows((prev) => prev.map((x) => (x.id === p.id ? { ...x, stock } : x)));
    toast.success(stock === 0 ? `${p.name} marked out of stock` : `${p.name} restocked`);
  };

  const menu = (p: Product) => [
    {
      label: "Copy product link",
      onSelect: () =>
        void copyText(
          `https://pay.triopay.io/p/${p.id.replace("prod_", "")}`,
          "Product link copied",
        ),
    },
    p.stock === 0
      ? { label: "Restock (20 units)", onSelect: () => setStock(p, 20) }
      : { label: "Mark out of stock", onSelect: () => setStock(p, 0) },
    {
      label: "Delete product",
      danger: true,
      onSelect: () => {
        setRows((prev) => prev.filter((x) => x.id !== p.id));
        toast.success(`${p.name} deleted`);
      },
    },
  ];

  const columns: Column<Product>[] = [
    { key: "name", header: "Name", cell: (r) => <span className="font-medium">{r.name}</span> },
    {
      key: "price",
      header: "Price",
      cell: (r) => <span className="numeric font-semibold">{formatMoney(r.price)}</span>,
    },
    { key: "stock", header: "Stock", cell: (r) => stockLabel(r).text },
    { key: "sold", header: "Sold", cell: (r) => <span className="numeric">{r.sold}</span> },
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

  return (
    <Page
      title="Products"
      count={visible.length}
      help="Products you can sell with product payment pages and storefronts. Stock goes down with every order."
      filters={
        <>
          <ViewToggle value={view} onChange={setView} />
          <FilterMenu
            variant="box"
            fields={[
              {
                id: "stock",
                label: "Stock",
                options: [
                  { value: "", label: "All products" },
                  { value: "in", label: "In stock" },
                  { value: "out", label: "Out of stock" },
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
      {visible.length === 0 ? (
        <EmptyState
          title="No products"
          description="Add the things you sell so customers can buy them from a page or storefront."
          action={newButton}
        />
      ) : view === "list" ? (
        <DataTable
          columns={columns}
          rows={visible}
          caption="Products"
          status={(p) => stockLabel(p).status}
          pageSize={10}
          noun="products"
        />
      ) : (
        <ul className="grid gap-[24px] sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((p) => {
            const art = artFor(p.kind);
            const stock = stockLabel(p);
            return (
              <li
                key={p.id}
                className="overflow-hidden rounded-[4px] border border-dash-line bg-white shadow-[0_1px_2px_rgb(0_0_0/0.03)]"
              >
                <div className="grid h-[150px] place-items-center" style={{ background: art.bg }}>
                  <span className="grid h-[120px] w-[80px] place-items-center rounded-[3px] bg-white/95">
                    <art.icon size={34} strokeWidth={1.4} style={{ color: art.fg }} aria-hidden />
                  </span>
                </div>
                <div className="flex items-start justify-between gap-3 px-[30px] py-[20px]">
                  <div className="min-w-0">
                    <p className="truncate text-[15px] font-medium text-dash-text">{p.name}</p>
                    <p className="numeric mt-[2px] text-[14px] text-dash-text">
                      {formatMoney(p.price)}
                    </p>
                    <p className="mt-[6px] flex items-center gap-[8px] text-[14px] text-dash-muted">
                      <span className={cn("size-[8px] rounded-full", DOT[stock.status])} />
                      {stock.text}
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
            );
          })}
        </ul>
      )}

      <NewItemDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="New Product"
        description="Products can be sold on product payment pages and storefronts."
        fields={[
          { id: "name", label: "Product name", placeholder: "Hass Avocados (1kg)" },
          { id: "price", label: "Price (KES)", type: "number", placeholder: "250" },
          {
            id: "stock",
            label: "Quantity in stock",
            type: "number",
            required: false,
            placeholder: "Leave empty for unlimited",
          },
          {
            id: "kind",
            label: "Category",
            placeholder: "Choose a category",
            options: [
              { value: "fruit", label: "Fruit" },
              { value: "veg", label: "Vegetables" },
              { value: "dairy", label: "Dairy" },
              { value: "eggs", label: "Eggs" },
              { value: "grain", label: "Grains and cereals" },
              { value: "juice", label: "Drinks" },
            ],
          },
        ]}
        submitLabel="Create Product"
        onSubmit={(v) => {
          const price = Math.round(parseFloat(v["price"] ?? "0") * 100);
          if (!(price > 0)) {
            toast.error("Enter a price above zero");
            return false;
          }
          const stock = v["stock"]?.trim() ? Math.max(0, Math.round(Number(v["stock"]))) : null;
          setRows((prev) => [
            {
              id: `prod_${Date.now().toString(36)}`,
              name: v["name"]!.trim(),
              price,
              stock,
              sold: 0,
              kind: v["kind"]!,
            },
            ...prev,
          ]);
          toast.success(`${v["name"]} added to your products`);
          return true;
        }}
      />
    </Page>
  );
}
