import { ArrowDownUp, ArrowRightLeft, TrendingDown, TrendingUp } from "lucide-react";
import { useMemo, useState } from "react";
import { SectionCard } from "@/components/app/PageHeader";
import { convertMinor, fxRates, type Currency } from "@/lib/mock";
import { cn } from "@/lib/utils";

const CURR_META: Record<Currency, { bg: string; fg: string; name: string }> = {
  KES: { bg: "bg-gray-800", fg: "text-white", name: "Kenyan Shilling" },
  USD: { bg: "bg-gray-200", fg: "text-gray-600", name: "US Dollar" },
  EUR: { bg: "bg-gray-200", fg: "text-gray-600", name: "Euro" },
  GBP: { bg: "bg-gray-200", fg: "text-gray-600", name: "British Pound" },
};

/** Paystack-style currency coin — Inter 600, no extrabold. */
export function CurrencyBadge({ code, size = "md" }: { code: Currency; size?: "sm" | "md" }) {
  const m = CURR_META[code];
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center rounded-full font-sans font-semibold tracking-tight",
        m.bg,
        m.fg,
        size === "sm" ? "size-7 text-[10px]" : "size-8 text-[11px]",
      )}
      title={m.name}
    >
      {code === "KES" ? "K" : code === "USD" ? "$" : code === "EUR" ? "€" : "£"}
    </span>
  );
}

const CURRS: Currency[] = ["KES", "USD", "EUR", "GBP"];

/** Paystack-density FX converter. */
export function FxWidget() {
  const [amount, setAmount] = useState("2400");
  const [from, setFrom] = useState<Currency>("USD");
  const [to, setTo] = useState<Currency>("KES");
  const [quoted, setQuoted] = useState(false);

  const rateRow = useMemo(() => fxRates.find((r) => r.from === from && r.to === to), [from, to]);
  const rate = rateRow?.rate ?? (from === to ? 1 : 0);
  const minor = Math.round((parseFloat(amount || "0") || 0) * 100);
  const out = convertMinor(minor, rate);
  const fee = out * 0.005;

  const swap = () => {
    setFrom(to);
    setTo(from);
    setQuoted(false);
  };

  return (
    <SectionCard
      title="Convert currency"
      description="Mid-market rate + 0.5% · settles in minutes"
      actions={
        <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-[3px] text-[11.5px] font-medium text-gray-500">
          <span className="size-1 rounded-full bg-gray-400" /> Live rates
        </span>
      }
    >
      <div className="space-y-2.5">
        <div className="flex items-center gap-2 rounded-md border border-gray-200 px-3 py-2 focus-within:border-gray-400">
          <CurrencyBadge code={from} size="sm" />
          <input
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              setQuoted(false);
            }}
            inputMode="decimal"
            className="numeric h-7 w-full bg-transparent text-[16px] font-medium tracking-tight text-gray-900 outline-none"
            aria-label="Amount to convert"
          />
          <select
            value={from}
            onChange={(e) => {
              setFrom(e.target.value as Currency);
              setQuoted(false);
            }}
            className="rounded bg-gray-100 px-2 py-1 text-xs font-medium text-gray-700 outline-none"
            aria-label="From currency"
          >
            {CURRS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="relative flex justify-center">
          <span className="absolute -top-4 h-4 w-px bg-gray-200" />
          <button
            onClick={swap}
            className="grid size-8 place-items-center rounded-full border border-gray-200 bg-white text-gray-500 shadow-sm transition-colors hover:border-gray-300 hover:text-gray-700"
            aria-label="Swap currencies"
          >
            <ArrowDownUp className="size-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-2 rounded-md border border-gray-200 bg-[#fafafa] px-3 py-2">
          <CurrencyBadge code={to} size="sm" />
          <span className="numeric h-7 flex-1 text-[16px] font-medium leading-7 tracking-tight text-gray-900">
            {rate
              ? out.toLocaleString("en-KE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
              : "—"}
          </span>
          <select
            value={to}
            onChange={(e) => {
              setTo(e.target.value as Currency);
              setQuoted(false);
            }}
            className="rounded bg-white px-2 py-1 text-xs font-medium text-gray-700 outline-none ring-1 ring-gray-200"
            aria-label="To currency"
          >
            {CURRS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {rateRow ? (
          <div className="flex items-center justify-between text-xs">
            <span className="numeric font-medium text-gray-700">
              1 {from} = {rateRow.rate} {to}
            </span>
            <span
              className="inline-flex items-center gap-1 font-medium text-gray-500"
            >
              {rateRow.change >= 0 ? (
                <TrendingUp className="size-3.5" />
              ) : (
                <TrendingDown className="size-3.5" />
              )}
              {Math.abs(rateRow.change)}% 24h
            </span>
          </div>
        ) : (
          <p className="text-xs text-gray-500">
            {from === to
              ? "Same-currency transfer — no conversion needed."
              : "Route via USD for this pair."}
          </p>
        )}
        <p className="text-[11.5px] text-gray-500">
          Fee {fee.toLocaleString("en-KE", { maximumFractionDigits: 2 })} {to} · arrives in ~10
          minutes
        </p>

        {quoted ? (
          <p className="rounded-md bg-gray-100 px-3 py-2.5 text-center text-xs font-medium text-gray-700">
            Conversion queued — settles in the 14:00 EAT batch
          </p>
        ) : (
          <button
            onClick={() => setQuoted(true)}
            disabled={!rate || minor <= 0}
            className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-md bg-[#0b1329] text-[13px] font-medium text-white transition-colors hover:bg-[#1a253c] disabled:opacity-40"
          >
            <ArrowRightLeft className="size-3.5" /> Convert at mid-market
          </button>
        )}
      </div>
    </SectionCard>
  );
}
