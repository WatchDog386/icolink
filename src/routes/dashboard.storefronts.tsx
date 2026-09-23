import { createFileRoute } from "@tanstack/react-router";
import { Plus, Store } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/app/Button";
import { DataTable, type Column } from "@/components/app/DataTable";
import { NewItemDialog } from "@/components/app/NewItemDialog";
import {
  Card,
  EmptyState,
  Page,
  RailRow,
  RailStat,
  Tabs,
  Toggle,
} from "@/components/app/PageHeader";
import { StatusDot, StatusText } from "@/components/app/StatusPill";
import { FilterMenu, SearchField } from "@/components/app/Toolbar";
import { formatMoney, orders, products, storefronts as seed } from "@/lib/mock";
import { shortDate } from "@/lib/format";
import { copyText, toast } from "@/lib/actions";

export const Route = createFileRoute("/dashboard/storefronts")({
  head: () => ({
    meta: [
      { title: "Storefronts — TrioPay" },
      {
        name: "description",
        content: "Sell several products from one shareable shop page, with orders and delivery.",
      },
      { property: "og:title", content: "Storefronts — TrioPay" },
      { property: "og:description", content: "Sell multiple products on a single page." },
    ],
  }),
  component: Storefronts,
});

type Storefront = (typeof seed)[number];
type Tab = "orders" | "products" | "delivery";

const shopUrl = (slug: string) => `triopay.shop/${slug}`;

function orderTotal(o: (typeof orders)[number]) {
  return o.items.reduce((s, i) => s + i.qty * i.price, 0) + o.shipping;
}

function StorefrontDetail({
  store: s,
  onBack,
  onChange,
}: {
  store: Storefront;
  onBack: () => void;
  onChange: (next: Storefront) => void;
}) {
  const [tab, setTab] = useState<Tab>("orders");
  const [delivery, setDelivery] = useState({ address: true, note: false });
  const theirs = orders.filter((o) => o.storefront === s.name);
  const revenue = theirs
    .filter((o) => o.status !== "CANCELLED")
    .reduce((t, o) => t + orderTotal(o), 0);
  const published = s.status === "PUBLISHED";

  const header = (
    <div className="shrink-0 border-b border-dash-line bg-white">
      <div className="flex flex-wrap items-center gap-[12px] px-[16px] pt-[22px] sm:px-[30px]">
        <p className="mr-auto text-[18px] text-dash-text">{s.name}</p>
        <Button variant="secondary" onClick={() => window.open(`/pay/${s.slug}`, "_blank")}>
          Preview
        </Button>
        <Button
          variant="secondary"
          onClick={() => void copyText(`https://${shopUrl(s.slug)}`, "Store link copied")}
        >
          Copy Link
        </Button>
        <Button
          variant={published ? "secondary" : "primary"}
          onClick={() => {
            onChange({ ...s, status: published ? "DRAFT" : "PUBLISHED" });
            toast.success(
              published ? `${s.name} is now a draft` : `${s.name} is live at ${shopUrl(s.slug)}`,
            );
          }}
        >
          {published ? "Unpublish" : "Publish to Live"}
        </Button>
      </div>
      <Tabs<Tab>
        tabs={[
          { id: "orders", label: "Orders" },
          { id: "products", label: "Products" },
          { id: "delivery", label: "Delivery", dot: !delivery.address },
        ]}
        value={tab}
        onChange={setTab}
        className="mt-[6px] border-b-0 px-[16px] sm:px-[30px]"
      />
    </div>
  );

  return (
    <Page
      title="Storefronts"
      crumbs={[{ label: "Storefronts", onClick: onBack }, { label: s.name }]}
      tabs={header}
      {...(tab === "orders"
        ? {
            rail: (
              <>
                <RailStat label="Orders" value={theirs.length} />
                <RailRow label="Revenue" value={formatMoney(revenue)} />
              </>
            ),
          }
        : {})}
    >
      {tab === "orders" ? (
        theirs.length === 0 ? (
          <EmptyState
            title="No orders yet"
            description="This is where you'll see and manage orders as they come in."
          />
        ) : (
          <Card padded={false}>
            <ul>
              {theirs.map((o) => (
                <li
                  key={o.id}
                  className="flex items-center gap-[16px] border-b border-dash-row px-[24px] py-[16px] text-[14px] last:border-0"
                >
                  <StatusDot status={o.status} />
                  <span className="numeric w-[80px] font-medium">#{o.id}</span>
                  <span className="min-w-0 flex-1 truncate">{o.customer}</span>
                  <span className="numeric w-[120px] font-semibold">
                    {formatMoney(orderTotal(o))}
                  </span>
                  <StatusText status={o.status} />
                </li>
              ))}
            </ul>
          </Card>
        )
      ) : tab === "products" ? (
        <Card>
          <div className="flex items-center justify-between gap-3">
            <p className="text-[15px] text-dash-text">
              {s.products.length} product{s.products.length === 1 ? "" : "s"} on this storefront
            </p>
            <Button
              icon={Plus}
              onClick={() => {
                const next = products.find((p) => !s.products.includes(p.id));
                if (!next) {
                  toast.info("All your products are already on this storefront");
                  return;
                }
                onChange({ ...s, products: [...s.products, next.id] });
                toast.success(`${next.name} added to ${s.name}`);
              }}
            >
              Add Products
            </Button>
          </div>
          <ul className="mt-[20px] grid gap-[14px] sm:grid-cols-2">
            {products.map((p) => {
              const on = s.products.includes(p.id);
              return (
                <li
                  key={p.id}
                  className="flex items-center justify-between gap-3 rounded-[4px] border border-dash-line px-[16px] py-[14px]"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-[14px] font-medium text-dash-text">
                      {p.name}
                    </span>
                    <span className="numeric block text-[13px] text-dash-muted">
                      {formatMoney(p.price)}
                    </span>
                  </span>
                  <Toggle
                    label={`Show ${p.name}`}
                    checked={on}
                    onChange={(v) =>
                      onChange({
                        ...s,
                        products: v
                          ? [...s.products, p.id]
                          : s.products.filter((id) => id !== p.id),
                      })
                    }
                  />
                </li>
              );
            })}
          </ul>
        </Card>
      ) : (
        <Card className="max-w-[720px]">
          <p className="text-[15px] text-dash-muted">Delivery Fields</p>
          {(
            [
              ["address", "Delivery Address", "Customers enter where to deliver the order"],
              ["note", "Delivery Note", "Customers can add directions for the rider"],
            ] as const
          ).map(([key, title, detail]) => (
            <div
              key={key}
              className="flex items-center justify-between gap-4 border-b border-dash-line py-[16px] last:border-0"
            >
              <span>
                <span className="block text-[15px] text-dash-text">{title}</span>
                <span className="block text-[13px] text-dash-muted">{detail}</span>
              </span>
              <Toggle
                label={title}
                checked={delivery[key]}
                onChange={(v) => setDelivery((d) => ({ ...d, [key]: v }))}
              />
            </div>
          ))}
          {!delivery.address ? (
            <p className="mt-[14px] rounded-[4px] bg-[#fff6f6] px-[14px] py-[10px] text-[14px] text-dash-red">
              Riders won&apos;t know where to go. Turn on Delivery Address for physical orders.
            </p>
          ) : null}
          <p className="mt-[24px] text-[15px] text-dash-muted">Delivery Fees</p>
          <ul className="mt-[8px]">
            {[
              ["Nairobi CBD & Westlands", 20_000],
              ["Rest of Nairobi", 30_000],
              ["Pickup at the shop", 0],
            ].map(([zone, fee]) => (
              <li
                key={zone}
                className="flex justify-between border-b border-dash-row py-[12px] text-[14px] text-dash-text last:border-0"
              >
                <span>{zone}</span>
                <span className="numeric font-medium">
                  {fee ? formatMoney(fee as number) : "Free"}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </Page>
  );
}

function Storefronts() {
  const [rows, setRows] = useState(seed);
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({ status: "" });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter(
      (s) =>
        (!filters["status"] || s.status === filters["status"]) &&
        (!q || `${s.name} ${s.slug}`.toLowerCase().includes(q)),
    );
  }, [rows, query, filters]);

  const selected = rows.find((s) => s.id === selectedId);
  if (selected) {
    return (
      <StorefrontDetail
        store={selected}
        onBack={() => setSelectedId(null)}
        onChange={(next) => setRows((prev) => prev.map((s) => (s.id === next.id ? next : s)))}
      />
    );
  }

  const columns: Column<Storefront>[] = [
    { key: "name", header: "Name", cell: (r) => <span className="font-medium">{r.name}</span> },
    {
      key: "link",
      header: "Link",
      cell: (r) => (
        <button
          onClick={(e) => {
            e.stopPropagation();
            void copyText(`https://${shopUrl(r.slug)}`, "Store link copied");
          }}
          className="text-dash-blue hover:underline"
        >
          {shopUrl(r.slug)}
        </button>
      ),
    },
    {
      key: "products",
      header: "Products",
      cell: (r) => <span className="numeric">{r.products.length}</span>,
    },
    {
      key: "orders",
      header: "Orders",
      cell: (r) => (
        <span className="numeric">{orders.filter((o) => o.storefront === r.name).length}</span>
      ),
    },
    { key: "status", header: "Status", cell: (r) => <StatusText status={r.status} /> },
    { key: "created", header: "Created", cell: (r) => shortDate(r.created) },
  ];

  const newButton = (
    <Button icon={Plus} onClick={() => setDialogOpen(true)}>
      New Storefront
    </Button>
  );

  return (
    <Page
      title="Storefronts"
      count={visible.length}
      help="A storefront is a simple online shop: pick products, share one link, and take orders with delivery."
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
      {rows.length === 0 ? (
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
          onRowClick={(s) => setSelectedId(s.id)}
          noun="storefronts"
          emptyTitle="No storefronts match"
          emptyDescription="Try clearing your filters."
        />
      )}

      <NewItemDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="New Storefront"
        description="Storefronts start as drafts. Add products, then publish when you're ready."
        fields={[
          { id: "name", label: "Storefront name", placeholder: "Duka Fresh Shop" },
          {
            id: "slug",
            label: "Store link",
            required: false,
            placeholder: "duka-fresh",
            hint: "Your store will live at triopay.shop/your-link",
          },
          {
            id: "description",
            label: "Description",
            type: "textarea",
            required: false,
            placeholder: "What do you sell?",
          },
        ]}
        submitLabel="Create Storefront"
        onSubmit={(v) => {
          const name = v["name"]!.trim();
          const slug =
            v["slug"]?.trim() ||
            name
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/^-|-$/g, "");
          const store = {
            id: `store_${Date.now().toString(36)}`,
            name,
            slug,
            status: "DRAFT",
            products: [] as string[],
            created: new Date().toISOString().slice(0, 10),
            description: v["description"]?.trim() || "",
          };
          setRows((prev) => [store, ...prev]);
          setSelectedId(store.id);
          toast.success(`Storefront "${name}" created as a draft`);
        }}
      />
    </Page>
  );
}
