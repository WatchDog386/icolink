import { createFileRoute, Link } from "@tanstack/react-router";
import { EllipsisVertical, Mail, MapPin, Phone, X } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/app/Button";
import { Avatar, Card, Page, RailRow, RailStat, Tabs } from "@/components/app/PageHeader";
import { StatusDot, StatusText } from "@/components/app/StatusPill";
import { FilterMenu, MenuButton, SearchField } from "@/components/app/Toolbar";
import { formatMoney, type orders as fixtures } from "@/lib/mock";
import { dateTime, shortDate } from "@/lib/format";
import { downloadCsv, toast } from "@/lib/actions";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dashboard/orders")({
  head: () => ({
    meta: [
      { title: "Orders — TrioPay" },
      {
        name: "description",
        content: "Orders placed on your storefronts and product pages, with delivery status.",
      },
      { property: "og:title", content: "Orders — TrioPay" },
      { property: "og:description", content: "See and manage orders as they come in." },
    ],
  }),
  component: Orders,
});

type Order = (typeof fixtures)[number];

const total = (o: Order) => o.items.reduce((s, i) => s + i.qty * i.price, 0) + o.shipping;

function OrderPanel({
  order: o,
  onClose,
  onDelivered,
}: {
  order: Order;
  onClose: () => void;
  onDelivered: () => void;
}) {
  const [tab, setTab] = useState<"overview" | "shipping">("overview");
  return (
    <div className="px-[16px] pb-[40px] sm:px-[30px]">
      <div className="flex items-center justify-between pt-[20px]">
        <p className="numeric text-[18px] font-medium text-dash-text">Order {o.id}</p>
        <button
          onClick={onClose}
          aria-label="Close order"
          className="text-dash-muted hover:text-dash-text"
        >
          <X size={18} />
        </button>
      </div>
      <Tabs
        tabs={[
          { id: "overview", label: "Overview" },
          { id: "shipping", label: "Shipping" },
        ]}
        value={tab}
        onChange={setTab}
        className="mt-[6px]"
      />

      {tab === "overview" ? (
        <>
          <Card padded={false} className="mt-[24px]">
            <ul className="px-[28px]">
              {o.items.map((i) => (
                <li
                  key={i.product}
                  className="flex justify-between gap-4 border-b border-dash-line py-[18px]"
                >
                  <span>
                    <Link
                      to="/dashboard/products"
                      className="block text-[15px] text-dash-blue hover:underline"
                    >
                      {i.product}
                    </Link>
                    <span className="text-[14px] text-dash-text">
                      {i.product} × {i.qty}
                    </span>
                  </span>
                  <span className="numeric text-[15px] text-dash-text">
                    {formatMoney(i.qty * i.price)}
                  </span>
                </li>
              ))}
              <li className="flex justify-between border-b border-dash-line py-[18px] text-[15px] text-dash-text">
                <span>Shipping Fees</span>
                <span className="numeric">{formatMoney(o.shipping)}</span>
              </li>
              <li className="flex justify-between border-b border-dash-line py-[18px] text-[15px] font-medium text-dash-text">
                <span>Total</span>
                <span className="numeric font-semibold">{formatMoney(total(o))}</span>
              </li>
            </ul>
            <div className="space-y-[12px] px-[28px] py-[20px] text-[15px] text-dash-text">
              <p className="flex items-center gap-[12px]">
                <Avatar name={o.customer} size={26} />
                {o.customer}
              </p>
              <p className="flex items-center gap-[12px]">
                <Mail
                  size={16}
                  strokeWidth={1.6}
                  className="ml-[5px] text-dash-muted"
                  aria-label="Email"
                />
                <span className="ml-[5px]">{o.email}</span>
              </p>
              <p className="flex items-center gap-[12px]">
                <Phone
                  size={16}
                  strokeWidth={1.6}
                  className="ml-[5px] text-dash-muted"
                  aria-label="Phone"
                />
                <span className="numeric ml-[5px]">{o.phone}</span>
              </p>
            </div>
            <div className="flex justify-between px-[28px] pb-[22px] text-[15px]">
              <Link to="/dashboard/customers" className="text-dash-blue hover:underline">
                View customer
              </Link>
              <Link to="/dashboard/transactions" className="text-dash-blue hover:underline">
                View transaction
              </Link>
            </div>
          </Card>

          <Card className="mt-[24px]">
            <ol>
              {[
                { label: "Received", at: o.created, done: true },
                {
                  label: o.status === "CANCELLED" ? "Cancelled" : "Delivered",
                  at: o.deliveredAt,
                  done: o.status !== "PENDING",
                },
              ].map((step, i) => (
                <li key={step.label} className="relative flex gap-[16px] pb-[18px] last:pb-0">
                  {i === 0 ? (
                    <span
                      className="absolute left-[5px] top-[14px] h-full w-[2px] bg-dash-green"
                      aria-hidden
                    />
                  ) : null}
                  <span
                    className={cn(
                      "relative mt-[4px] size-[12px] shrink-0 rounded-full border-2",
                      step.done
                        ? step.label === "Cancelled"
                          ? "border-dash-red bg-dash-red"
                          : "border-dash-green bg-dash-green"
                        : "border-dash-green bg-white",
                    )}
                  />
                  <span>
                    <span className="block text-[15px] font-medium text-dash-text">
                      {step.label}
                    </span>
                    <span className="block text-[14px] text-dash-muted">
                      {step.at ? dateTime(step.at) : "Waiting for delivery"}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
            {o.status === "PENDING" ? (
              <Button className="mt-[20px] w-full" onClick={onDelivered}>
                Mark as delivered
              </Button>
            ) : null}
          </Card>
        </>
      ) : (
        <Card className="mt-[24px]">
          <p className="flex items-start gap-[12px] text-[15px] text-dash-text">
            <MapPin size={18} strokeWidth={1.6} className="mt-[2px] shrink-0 text-dash-muted" />
            {o.address}
          </p>
          <p className="mt-[14px] text-[14px] text-dash-muted">
            Shipping fee {o.shipping ? formatMoney(o.shipping) : "— pickup, no fee"} · ordered on{" "}
            {o.storefront}
          </p>
        </Card>
      )}
    </div>
  );
}

function Orders() {
  // Storefront checkout doesn't record orders in the API yet, so there are none to list.
  const [rows, setRows] = useState<Order[]>([]);
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({ status: "" });
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter(
      (o) =>
        (!filters["status"] || o.status === filters["status"]) &&
        (!q || `${o.id} ${o.customer} ${o.email}`.toLowerCase().includes(q)),
    );
  }, [rows, query, filters]);

  const selected = rows.find((o) => o.id === selectedId);
  const revenue = rows.filter((o) => o.status !== "CANCELLED").reduce((s, o) => s + total(o), 0);

  const exportCsv = () =>
    downloadCsv(
      "orders.csv",
      ["Order", "Storefront", "Customer", "Email", "Items", "Total (KES)", "Status", "Placed"],
      visible.map((o) => [
        o.id,
        o.storefront,
        o.customer,
        o.email,
        o.items.map((i) => `${i.product} x${i.qty}`).join("; "),
        (total(o) / 100).toFixed(2),
        o.status,
        o.created,
      ]),
    );

  return (
    <Page
      title="Orders"
      count={visible.length}
      help="Orders from your storefronts and product pages. Mark them delivered once the rider drops them off."
      surface="white"
      padded={false}
      railWidth="half"
      rail={
        selected ? (
          <OrderPanel
            key={selected.id}
            order={selected}
            onClose={() => setSelectedId(null)}
            onDelivered={() => {
              setRows((prev) =>
                prev.map((o) =>
                  o.id === selected.id
                    ? { ...o, status: "DELIVERED", deliveredAt: new Date().toISOString() }
                    : o,
                ),
              );
              toast.success(
                `Order ${selected.id} marked as delivered — ${selected.customer} gets an SMS`,
              );
            }}
          />
        ) : (
          <>
            <RailStat label="Orders" value={rows.length} />
            <RailRow label="Revenue" value={formatMoney(revenue)} />
            <RailRow
              label="Awaiting delivery"
              value={rows.filter((o) => o.status === "PENDING").length}
            />
          </>
        )
      }
    >
      <div className="flex flex-col px-[16px] py-[22px] sm:px-[30px]">
        <div className="flex flex-wrap items-center gap-[12px]">
          <FilterMenu
            variant="box"
            fields={[
              {
                id: "status",
                label: "Status",
                options: [
                  { value: "", label: "All orders" },
                  { value: "PENDING", label: "Awaiting delivery" },
                  { value: "DELIVERED", label: "Delivered" },
                  { value: "CANCELLED", label: "Cancelled" },
                ],
              },
            ]}
            values={filters}
            onApply={setFilters}
          />
          <SearchField
            value={query}
            onChange={setQuery}
            placeholder="Search order ID or customer"
            className="sm:w-[250px]"
          />
          <div className="ml-auto flex items-center gap-[6px]">
            <Button variant="secondary" onClick={exportCsv}>
              Export
            </Button>
            <MenuButton
              trigger={
                <button
                  aria-label="More actions"
                  className="grid size-[36px] place-items-center text-dash-text"
                >
                  <EllipsisVertical size={18} />
                </button>
              }
              items={[
                {
                  label: "Mark all as delivered",
                  onSelect: () => {
                    setRows((prev) =>
                      prev.map((o) =>
                        o.status === "PENDING"
                          ? { ...o, status: "DELIVERED", deliveredAt: new Date().toISOString() }
                          : o,
                      ),
                    );
                    toast.success("All pending orders marked as delivered");
                  },
                },
              ]}
            />
          </div>
        </div>

        {visible.length === 0 ? (
          <p className="py-[60px] text-center text-[15px] text-dash-muted">
            No orders yet. This is where you&apos;ll see and manage orders as they come in.
          </p>
        ) : (
          <ul className="mt-[14px]">
            {visible.map((o) => (
              <li key={o.id}>
                <button
                  onClick={() => setSelectedId(o.id)}
                  aria-current={selectedId === o.id ? "true" : undefined}
                  className={cn(
                    "flex w-full items-center gap-[16px] border-b border-dash-row px-[8px] py-[16px] text-left text-[15px] text-dash-text transition-colors hover:bg-[#fafafa]",
                    selectedId === o.id && "bg-dash-rail hover:bg-dash-rail",
                  )}
                >
                  <StatusDot status={o.status} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">{o.customer}</span>
                    <span className="numeric block text-[13px] text-dash-muted">#{o.id}</span>
                  </span>
                  <span className="numeric w-[120px] font-semibold">{formatMoney(total(o))}</span>
                  <span className="hidden w-[100px] sm:block">{shortDate(o.created)}</span>
                  <span className="hidden w-[130px] text-[14px] md:block">
                    <StatusText
                      status={o.status}
                      {...(o.status === "PENDING" ? { label: "Awaiting delivery" } : {})}
                    />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Page>
  );
}
