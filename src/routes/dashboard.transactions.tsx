import { createFileRoute } from "@tanstack/react-router";
import { CalendarRange, Download, Search, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { DataTable, type Column } from "@/components/app/DataTable";
import { PageHeader, SectionCard } from "@/components/app/PageHeader";
import { PaymentDrawer } from "@/components/app/PaymentDrawer";
import { StatusPill } from "@/components/app/StatusPill";
import { formatMoney, payments, type Payment } from "@/lib/mock";
import { downloadCsv, toast } from "@/lib/actions";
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
        <span className="numeric block text-[13px] font-medium text-gray-800">{r.reference}</span>
        <span className="numeric block text-[11px] text-gray-500">{r.id}</span>
      </span>
    ),
  },
  {
    key: "customer",
    header: "Customer",
    cell: (r) => <span className="text-[13px] text-gray-600">{r.customer}</span>,
  },
  {
    key: "prov",
    header: "Provider ref",
    cell: (r) => (
      <span className="numeric text-xs text-gray-500">{r.provider_reference ?? "—"}</span>
    ),
  },
  {
    key: "method",
    header: "Method",
    cell: (r) => <span className="capitalize text-gray-600">{r.provider}</span>,
  },
  { key: "status", header: "Status", cell: (r) => <StatusPill status={r.status} /> },
  {
    key: "fee",
    header: "Fee",
    align: "right",
    cell: (r) => <span className="numeric text-xs text-gray-600">{formatMoney(r.fee_amount)}</span>,
  },
  {
    key: "net",
    header: "Net",
    align: "right",
    cell: (r) => <span className="numeric font-medium text-gray-900">{formatMoney(r.net_amount)}</span>,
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
    <label className="flex items-center gap-2 rounded-md border border-gray-200 bg-white px-3 py-2 transition-colors focus-within:border-gray-400">
      <span className="text-[11px] font-medium uppercase tracking-wide text-gray-500">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-transparent text-[13px] font-medium text-gray-800 outline-none"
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
  const [rangeOpen, setRangeOpen] = useState(false);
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
    const now = Math.max(...payments.map((p) => new Date(p.created_at).getTime()));
    const windowMs = range === "24h" ? 864e5 : range === "7d" ? 7 * 864e5 : 30 * 864e5;
    return payments.filter((p) => {
      if (now - new Date(p.created_at).getTime() > windowMs) return false;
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
  }, [query, status, method, range]);

  const exportRows = () => {
    if (rows.length === 0) {
      toast.error("Nothing to export for the current filters");
      return;
    }
    downloadCsv(
      `transactions_${range}.csv`,
      ["Reference", "Payment ID", "Customer", "Method", "Status", "Amount (KES)", "Fee (KES)", "Net (KES)", "Created at"],
      rows.map((p) => [
        p.reference,
        p.id,
        p.customer,
        p.provider,
        p.status,
        (p.amount / 100).toFixed(2),
        (p.fee_amount / 100).toFixed(2),
        (p.net_amount / 100).toFixed(2),
        p.created_at,
      ]),
    );
  };

  const gross = rows.filter((r) => r.status === "SUCCESS").reduce((s, r) => s + r.amount, 0);

  return (
    <>
      <PageHeader
        title="Transactions"
        description="Every attempt recorded against the double-entry ledger. Filters map 1:1 to API query parameters."
        actions={
          <>
            <div className="relative">
              <button
                onClick={() => setRangeOpen((o) => !o)}
                className="inline-flex h-9 items-center gap-2 rounded-md border border-gray-200 bg-white px-4 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
                aria-haspopup="menu"
                aria-expanded={rangeOpen}
              >
                <CalendarRange className="size-4" />{" "}
                {range === "7d" ? "Last 7 days" : range === "24h" ? "Last 24 hours" : "Last 30 days"}
              </button>
              {rangeOpen ? (
                <>
                  <button
                    aria-label="Close date menu"
                    className="fixed inset-0 z-40 cursor-default"
                    onClick={() => setRangeOpen(false)}
                  />
                  <div role="menu" className="absolute right-0 z-50 mt-2 w-44 overflow-hidden rounded-xl border border-gray-200 bg-white p-1.5 shadow-xl">
                    {(
                      [
                        ["24h", "Last 24 hours"],
                        ["7d", "Last 7 days"],
                        ["30d", "Last 30 days"],
                      ] as const
                    ).map(([v, label]) => (
                      <button
                        key={v}
                        role="menuitem"
                        onClick={() => {
                          setRange(v);
                          setRangeOpen(false);
                        }}
                        className={cn(
                          "block w-full rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors hover:bg-gray-50",
                          range === v ? "text-gray-900" : "text-gray-500",
                        )}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </>
              ) : null}
            </div>
            <button
              onClick={exportRows}
              className="inline-flex h-9 items-center gap-2 rounded-md bg-[#0b1329] px-4 text-sm font-medium text-white transition-colors hover:bg-[#1a253c]"
            >
              <Download className="size-4" /> Export CSV
            </button>
          </>
        }
      />

      <div className="rounded-md border border-gray-200 bg-white p-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex h-10 min-w-[220px] flex-1 items-center gap-2 rounded-md bg-gray-100 px-3">
            <Search className="size-4 shrink-0 text-gray-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search reference, customer, provider ref…"
              className="w-full bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-400"
            />
            {query ? (
              <button onClick={() => setQuery("")} aria-label="Clear search">
                <X className="size-4 text-gray-400" />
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
          <div className="flex rounded-md bg-gray-100 p-0.5">
            {["24h", "7d", "30d"].map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={cn(
                  "rounded px-2.5 py-1.5 text-xs font-medium",
                  range === r ? "bg-white text-gray-900 shadow-sm" : "text-gray-500",
                )}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-2 border-t border-gray-100 pt-2.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-500">
            <SlidersHorizontal className="size-3.5" /> {rows.length} of {payments.length} results
          </span>
          {activeChips.map((c) => (
            <button
              key={c.label}
              onClick={c.clear}
              className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-200"
            >
              {c.label} <X className="size-3" />
            </button>
          ))}
          <span className="numeric ml-auto text-xs font-medium text-gray-700">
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
