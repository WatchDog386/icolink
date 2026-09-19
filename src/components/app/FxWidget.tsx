import { ArrowDownUp, ArrowRightLeft, TrendingDown, TrendingUp } from "lucide-react";
import { useMemo, useState } from "react";
import { SectionCard } from "@/components/app/PageHeader";
import { convertMinor, fxRates, type Currency } from "@/lib/mock";
import { cn } from "@/lib/utils";

const CURR_META: Record<Currency, { bg: string; fg: string; name: string }> = {
  KES: { bg: "bg-[#011b33]", fg: "text-white", name: "Kenyan Shilling" },
  USD: { bg: "bg-[#1d4ed8]", fg: "text-white", name: "US Dollar" },
  EUR: { bg: "bg-[#0a7ea4]", fg: "text-white", name: "Euro" },
  GBP: { bg: "bg-[#6d28d9]", fg: "text-white", name: "British Pound" },
};

/** Airwallex-style currency coin (no emoji flags — pure type). */
export function CurrencyBadge({ code, size = "md" }: { code: Currency; size?: "sm" | "md" }) {
  const m = CURR_META[code];
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center rounded-full font-display font-extrabold",
        m.bg,
        m.fg,
        size === "sm" ? "size-7 text-[10px]" : "size-9 text-[11px]",
      )}
      title={m.name}
    >
      {code === "KES" ? "K" : code === "USD" ? "$" : code === "EUR" ? "€" : "£"}
    </span>
  );
}

const CURRS: Currency[] = ["KES", "USD", "EUR", "GBP"];

/** Airwallex-style FX converter with live mid-market preview. */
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
        <span className="inline-flex items-center gap-1 rounded-full bg-[#e6f9f0] px-2.5 py-1 text-[11px] font-bold text-[#0a7a55]">
          <span className="size-1.5 animate-pulse rounded-full bg-[#00b87a]" /> Live rates
        </span>
      }
    >
      <div className="space-y-3">
        <div className="flex items-center gap-2 rounded-xl border border-[#dbe2ec] px-3 py-2.5 focus-within:border-[#00b87a] focus-within:ring-2 focus-within:ring-[#00b87a]/20">
          <CurrencyBadge code={from} size="sm" />
          <input
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              setQuoted(false);
            }}
            inputMode="decimal"
            className="numeric h-8 w-full bg-transparent text-[18px] font-extrabold text-[#011b33] outline-none"
            aria-label="Amount to convert"
          />
          <select
            value={from}
            onChange={(e) => {
              setFrom(e.target.value as Currency);
              setQuoted(false);
            }}
            className="rounded-md bg-[#f1f5f9] px-2 py-1.5 text-[13px] font-bold text-[#011b33] outline-none"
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
          <span className="absolute -top-5 h-5 w-px bg-[#e3e9f1]" />
          <button
            onClick={swap}
            className="grid size-9 place-items-center rounded-full border border-[#e3e9f1] bg-white text-[#5b6b82] shadow-sm transition-all hover:rotate-180 hover:border-[#00b87a] hover:text-[#00a36d]"
            aria-label="Swap currencies"
          >
            <ArrowDownUp className="size-4" />
          </button>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[#dbe2ec] bg-[#f8fafc] px-3 py-2.5">
          <CurrencyBadge code={to} size="sm" />
          <span className="numeric h-8 flex-1 text-[18px] font-extrabold leading-8 text-[#011b33]">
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
            className="rounded-md bg-white px-2 py-1.5 text-[13px] font-bold text-[#011b33] outline-none ring-1 ring-[#e3e9f1]"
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
          <div className="flex items-center justify-between text-[12.5px]">
            <span className="numeric font-semibold text-[#011b33]">
              1 {from} = {rateRow.rate} {to}
            </span>
            <span
              className={cn(
                "inline-flex items-center gap-1 font-bold",
                rateRow.change >= 0 ? "text-[#0a7a55]" : "text-[#b42318]",
              )}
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
          <p className="text-[12.5px] text-[#8a9bb0]">
            {from === to
              ? "Same-currency transfer — no conversion needed."
              : "Route via USD for this pair."}
          </p>
        )}
        <p className="text-[12px] text-[#8a9bb0]">
          Fee {fee.toLocaleString("en-KE", { maximumFractionDigits: 2 })} {to} · arrives in ~10
          minutes
        </p>

        {quoted ? (
          <p className="rounded-lg bg-[#e6f9f0] px-3.5 py-3 text-center text-[13px] font-bold text-[#0a7a55]">
            Conversion queued — settles in the 14:00 EAT batch
          </p>
        ) : (
          <button
            onClick={() => setQuoted(true)}
            disabled={!rate || minor <= 0}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#011b33] text-sm font-bold text-white transition-colors hover:bg-[#00a36d] disabled:opacity-40"
          >
            <ArrowRightLeft className="size-4" /> Convert at mid-market
          </button>
        )}
      </div>
    </SectionCard>
  );
}
