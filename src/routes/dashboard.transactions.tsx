import { createFileRoute } from "@tanstack/react-router";
import { CalendarRange, Download, Search, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { DataTable, type Column } from "@/components/app/DataTable";
import { PageHeader, SectionCard } from "@/components/app/PageHeader";
import { PaymentDrawer } from "@/components/app/PaymentDrawer";
import { StatusPill } from "@/components/app/StatusPill";
import { formatMoney, payments, type Payment } from "@/lib/mock";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dashboard/transactions")({
  head: () => ({
    meta: [
      { title: "Transactions — PesaFlow" },
      {
        name: "description",
        content:
          "Searchable ledger-backed transaction history with fees, net amounts and provider references.",
      },
      { property: "og:title", content: "Transactions — PesaFlow" },
      {
        property: "og:description",
        content: "Ledger-backed transaction history for Kenyan merchants.",
      },
    ],
  }),
  component: Transactions,
});

const STATUS_GROUPS: Record<string, string[]> = {
  Succeeded: ["SUCCESS"],
  Pending: ["PENDING", "PROCESSING", "CREATED"],
  Failed: ["FAILED", "EXPIRED", "CANCELLED"],
  Refunded: ["REFUNDED", "PARTIALLY_REFUNDED"],
};

const columns: Column<Payment>[] = [
  {
    key: "ref",
    header: "Reference",
    cell: (r) => (
      <span>
        <span className="numeric block text-[13px] font-bold">{r.reference}</span>
        <span className="numeric block text-[11px] text-[#8a9bb0]">{r.id}</span>
      </span>
    ),
  },
  {
    key: "customer",
    header: "Customer",
    cell: (r) => <span className="text-[13px]">{r.customer}</span>,
  },
  {
    key: "prov",
    header: "Provider ref",
    cell: (r) => (
      <span className="numeric text-xs text-muted-foreground">{r.provider_reference ?? "—"}</span>
    ),
  },
  {
    key: "method",
    header: "Method",
    cell: (r) => <span className="capitalize">{r.provider}</span>,
  },
  { key: "status", header: "Status", cell: (r) => <StatusPill status={r.status} /> },
  {
    key: "fee",
    header: "Fee",
    align: "right",
    cell: (r) => <span className="numeric text-xs">{formatMoney(r.fee_amount)}</span>,
  },
  {
    key: "net",
    header: "Net",
    align: "right",
    cell: (r) => <span className="numeric font-medium">{formatMoney(r.net_amount)}</span>,
  },
];

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <label className="flex items-center gap-2 rounded-lg border border-[#e3e9f1] bg-white px-3 py-2 transition-colors focus-within:border-[#00b87a]">
      <span className="text-[11px] font-bold uppercase tracking-wide text-[#8a9bb0]">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-transparent text-[13px] font-bold text-[#011b33] outline-none"
      >
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </label>
  );
}

function Transactions() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All statuses");
  const [method, setMethod] = useState("All methods");
  const [range, setRange] = useState("7d");
  const [selected, setSelected] = useState<Payment | null>(null);

  useEffect(() => {
    try {
      const id = sessionStorage.getItem("pf:open-payment");
      if (id) {
        const p = payments.find((x) => x.id === id);
        if (p) setSelected(p);
        sessionStorage.removeItem("pf:open-payment");
      }
    } catch {
      /* noop */
    }
  }, []);

  const activeChips = useMemo(() => {
    const chips: { label: string; clear: () => void }[] = [];
    if (status !== "All statuses")
      chips.push({ label: status, clear: () => setStatus("All statuses") });
    if (method !== "All methods")
      chips.push({ label: method, clear: () => setMethod("All methods") });
    if (query) chips.push({ label: `“${query}”`, clear: () => setQuery("") });
    return chips;
  }, [query, status, method]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return payments.filter((p) => {
      if (status !== "All statuses" && !(STATUS_GROUPS[status] ?? []).includes(p.status))
        return false;
      if (method !== "All methods" && p.provider !== method.toLowerCase()) return false;
      if (
        q &&
        ![p.reference, p.customer, p.id, p.provider_reference ?? ""]
          .join(" ")
          .toLowerCase()
          .includes(q)
      )
        return false;
      return true;
    });
  }, [query, status, method]);

  const gross = rows.filter((r) => r.status === "SUCCESS").reduce((s, r) => s + r.amount, 0);

  return (
    <>
      <PageHeader
        title="Transactions"
        description="Every attempt recorded against the double-entry ledger. Filters map 1:1 to API query parameters."
        actions={
          <>
            <button className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#e3e9f1] bg-white px-4 text-sm font-bold text-[#011b33] shadow-sm transition-colors hover:border-[#00b87a]">
              <CalendarRange className="size-4" />{" "}
              {range === "7d" ? "Last 7 days" : range === "24h" ? "Last 24 hours" : "Last 30 days"}
            </button>
            <button className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#011b33] px-4 text-sm font-bold text-white transition-colors hover:bg-[#00a36d]">
              <Download className="size-4" /> Export CSV
            </button>
          </>
        }
      />

      <div className="rounded-xl border border-[#e3e9f1] bg-white p-3 shadow-[0_1px_2px_rgb(1_27_51/0.05)]">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex h-10 min-w-[220px] flex-1 items-center gap-2 rounded-lg bg-[#f1f5f9] px-3">
            <Search className="size-4 shrink-0 text-[#8a9bb0]" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search reference, customer, provider ref…"
              className="w-full bg-transparent text-[13.5px] text-[#011b33] outline-none placeholder:text-[#8a9bb0]"
            />
            {query ? (
              <button onClick={() => setQuery("")} aria-label="Clear search">
                <X className="size-4 text-[#8a9bb0]" />
              </button>
            ) : null}
          </div>
          <FilterSelect
            label="Status"
            value={status}
            onChange={setStatus}
            options={["All statuses", ...Object.keys(STATUS_GROUPS)]}
          />
          <FilterSelect
            label="Method"
            value={method}
            onChange={setMethod}
            options={["All methods", "Mpesa", "Airtel", "Card"]}
          />
          <div className="flex rounded-lg bg-[#f1f5f9] p-0.5">
            {["24h", "7d", "30d"].map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={cn(
                  "rounded-md px-2.5 py-1.5 text-xs font-bold",
                  range === r ? "bg-white text-[#011b33] shadow-sm" : "text-[#8a9bb0]",
                )}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-2 border-t border-[#eef2f7] pt-2.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8a9bb0]">
            <SlidersHorizontal className="size-3.5" /> {rows.length} of {payments.length} results
          </span>
          {activeChips.map((c) => (
            <button
              key={c.label}
              onClick={c.clear}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#e9fdf3] px-3 py-1 text-xs font-bold text-[#065f40] transition-colors hover:bg-[#d7f0e3]"
            >
              {c.label} <X className="size-3" />
            </button>
          ))}
          <span className="numeric ml-auto text-xs font-bold text-[#011b33]">
            Gross settled: {formatMoney(gross)}
          </span>
        </div>
      </div>

      <SectionCard
        padded={false}
        title="All transactions"
        description="Select any row for the full timeline"
      >
        <div
          onClick={(e) => {
            const tr = (e.target as HTMLElement).closest("tr[data-pay]");
            if (tr) {
              const p = payments.find((x) => x.id === tr.getAttribute("data-pay"));
              if (p) setSelected(p);
            }
          }}
        >
          <DataTable
            columns={columns}
            rows={rows}
            caption="All transactions"
            rowAttrs={(r) => ({ "data-pay": r.id })}
          />
        </div>
      </SectionCard>
      <PaymentDrawer payment={selected} onClose={() => setSelected(null)} />
    </>
  );
}
