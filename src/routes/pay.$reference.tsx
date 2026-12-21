import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  Receipt,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { LogoMark } from "@/components/app/Logo";
import { formatMoney } from "@/lib/mock";

export const Route = createFileRoute("/pay/$reference")({
  head: () => ({
    meta: [
      { title: "Secure Checkout — ICOLINK" },
      {
        name: "description",
        content:
          "Pay securely with M-Pesa, Airtel Money or card. Hosted checkout — no card data touches the merchant.",
      },
      { property: "og:title", content: "Secure Checkout — ICOLINK" },
      { property: "og:description", content: "Pay securely with M-Pesa, Airtel Money or card." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Checkout,
});

type Method = "mpesa" | "airtel" | "card";
type Phase = "form" | "processing" | "success";

const METHODS: { id: Method; label: string; hint: string; icon: typeof Smartphone }[] = [
  { id: "mpesa", label: "M-Pesa", hint: "STK push · instant", icon: Smartphone },
  { id: "airtel", label: "Airtel Money", hint: "Approve on handset", icon: Smartphone },
  { id: "card", label: "Card", hint: "Visa · Mastercard", icon: CreditCard },
];

const LINES = [
  { label: "Kilimanjaro roast — 2kg", amount: 320_000 },
  { label: "Delivery — Nairobi", amount: 30_000 },
  { label: "VAT (16% incl.)", amount: 48_276 },
];

const TOTAL = 500_000;
const FEE = 0;

function formatCard(v: string) {
  return v
    .replace(/\D/g, "")
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, "$1 ");
}

function Checkout() {
  const { reference } = useParams({ from: "/pay/$reference" });
  const [method, setMethod] = useState<Method>("mpesa");
  const [phone, setPhone] = useState("712345678");
  const [card, setCard] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [phase, setPhase] = useState<Phase>("form");

  const pay = () => {
    setPhase("processing");
    setTimeout(() => setPhase("success"), 1600);
  };

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-8 sm:py-12">
      <div className="mx-auto w-full max-w-[880px]">
        <div className="mb-5 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <LogoMark className="h-10" />
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-[11px] font-medium text-amber-800">
            <Lock className="size-3" /> TEST CHECKOUT
          </span>
        </div>

        {phase === "success" ? (
          <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-[0_24px_64px_rgb(9_42_54/0.12)]">
            <div className="px-6 py-12 text-center sm:px-12">
              <span className="mx-auto grid size-16 place-items-center rounded-full bg-dash-green-soft">
                <CheckCircle2 className="size-9 text-brand-hover" />
              </span>
              <h1 className="mt-5 text-[26px] font-medium tracking-tight text-ink">
                Payment successful
              </h1>
              <p className="numeric mt-2 text-[15px] text-gray-500">
                {formatMoney(TOTAL)} · {method === "card" ? "Visa •••• 4012" : `+254 ${phone}`}
              </p>
              <div className="mx-auto mt-7 max-w-sm divide-y divide-gray-100 rounded-xl border border-gray-200 px-5 py-2 text-left">
                {[
                  ["Receipt", `QHK${reference.slice(-6).toUpperCase()}`],
                  ["Order", reference],
                  ["Date", new Date().toLocaleString("en-KE")],
                  [
                    "Method",
                    method === "card" ? "Card" : method === "mpesa" ? "M-Pesa" : "Airtel Money",
                  ],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 py-2.5 text-[13px]">
                    <span className="text-gray-400">{k}</span>
                    <span className="numeric truncate font-medium text-ink">{v}</span>
                  </div>
                ))}
              </div>
              <div className="mx-auto mt-7 flex max-w-sm gap-2">
                <button className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-gray-200 text-sm font-medium text-ink hover:border-brand">
                  <Receipt className="size-4" /> Email receipt
                </button>
                <Link
                  to="/"
                  className="inline-flex h-11 flex-1 items-center justify-center rounded-lg bg-ink text-sm font-medium text-white hover:bg-brand-hover"
                >
                  Back to merchant
                </Link>
              </div>
            </div>
            <SecureFooter />
          </div>
        ) : (
          <div className="grid overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-[0_24px_64px_rgb(9_42_54/0.12)] md:grid-cols-[1fr_320px]">
            <div className="p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <div className="grid size-11 place-items-center rounded-xl bg-ink font-display text-sm font-medium text-white">
                  DF
                </div>
                <div>
                  <p className="text-[15px] font-medium text-ink">ICOLINK Technologies Ltd</p>
                  <p className="numeric text-xs text-gray-400">Order {reference}</p>
                </div>
                <p className="numeric ml-auto text-[22px] font-medium text-ink">
                  {formatMoney(TOTAL)}
                </p>
              </div>

              <div
                className="mt-6 grid grid-cols-3 gap-2"
                role="tablist"
                aria-label="Payment method"
              >
                {METHODS.map((m) => (
                  <button
                    key={m.id}
                    role="tab"
                    aria-selected={method === m.id}
                    onClick={() => setMethod(m.id)}
                    className={cn(
                      "rounded-xl border-2 px-2 py-3 text-center transition-all",
                      method === m.id
                        ? "border-brand bg-dash-green-soft/60"
                        : "border-gray-200 hover:border-gray-300",
                    )}
                  >
                    <m.icon
                      className={cn(
                        "mx-auto size-5",
                        method === m.id ? "text-brand-hover" : "text-gray-400",
                      )}
                    />
                    <span className="mt-1.5 block text-[13px] font-medium text-ink">{m.label}</span>
                    <span className="block text-[11px] text-gray-400">{m.hint}</span>
                  </button>
                ))}
              </div>

              <div className="mt-6">
                {method === "card" ? (
                  <div className="space-y-3.5">
                    <div>
                      <label htmlFor="cc-num" className="text-[13px] font-medium text-ink">
                        Card number
                      </label>
                      <div className="relative mt-1.5">
                        <input
                          id="cc-num"
                          value={card}
                          onChange={(e) => setCard(formatCard(e.target.value))}
                          placeholder="4111 1111 1111 1111"
                          inputMode="numeric"
                          className="numeric h-12 w-full rounded-lg border border-gray-200 pl-3.5 pr-12 text-[15px] font-medium outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
                        />
                        <CreditCard className="absolute right-3.5 top-1/2 size-5 -translate-y-1/2 text-gray-400" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3.5">
                      <div>
                        <label htmlFor="cc-exp" className="text-[13px] font-medium text-ink">
                          Expiry
                        </label>
                        <input
                          id="cc-exp"
                          value={expiry}
                          onChange={(e) =>
                            setExpiry(
                              e.target.value
                                .replace(/\D/g, "")
                                .slice(0, 4)
                                .replace(/(\d{2})(?=\d)/, "$1/"),
                            )
                          }
                          placeholder="MM/YY"
                          inputMode="numeric"
                          className="numeric mt-1.5 h-12 w-full rounded-lg border border-gray-200 px-3.5 text-[15px] font-medium outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
                        />
                      </div>
                      <div>
                        <label htmlFor="cc-cvc" className="text-[13px] font-medium text-ink">
                          CVC
                        </label>
                        <input
                          id="cc-cvc"
                          value={cvc}
                          onChange={(e) => setCvc(e.target.value.replace(/\D/g, "").slice(0, 4))}
                          placeholder="123"
                          inputMode="numeric"
                          className="numeric mt-1.5 h-12 w-full rounded-lg border border-gray-200 px-3.5 text-[15px] font-medium outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
                        />
                      </div>
                    </div>
                    <p className="flex items-start gap-2 rounded-lg bg-slate-50 px-3.5 py-3 text-[12px] leading-relaxed text-gray-500">
                      <ShieldCheck className="mt-0.5 size-4 shrink-0 text-brand-hover" />
                      3-D Secure 2 · this is a test card, no real charge occurs.
                    </p>
                  </div>
                ) : (
                  <div>
                    <label htmlFor="msisdn" className="text-[13px] font-medium text-ink">
                      {method === "mpesa" ? "M-Pesa phone number" : "Airtel Money number"}
                    </label>
                    <div className="mt-1.5 flex overflow-hidden rounded-lg border border-gray-200 focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20">
                      <span className="numeric bg-slate-100 px-4 py-3.5 text-[15px] font-medium text-ink">
                        +254
                      </span>
                      <input
                        id="msisdn"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 9))}
                        placeholder="712 345 678"
                        inputMode="tel"
                        className="numeric h-[52px] w-full px-3.5 text-[15px] font-medium outline-none placeholder:text-gray-400"
                      />
                    </div>
                    <p className="mt-2 flex items-center gap-1.5 text-[12.5px] text-gray-400">
                      <BadgeCheck className="size-4 text-brand-hover" />
                      You&apos;ll get an STK push to approve with your{" "}
                      {method === "mpesa" ? "M-Pesa" : "Airtel"} PIN.
                    </p>
                  </div>
                )}
              </div>

              <button
                onClick={pay}
                disabled={phase === "processing"}
                className="mt-6 inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-brand text-[16px] font-medium text-white shadow-[0_8px_20px_rgb(44_130_134/0.4)] transition-all hover:bg-brand-hover disabled:opacity-70"
              >
                {phase === "processing" ? (
                  <>
                    <Loader2 className="size-5 animate-spin" />
                    {method === "card" ? "Authorizing card…" : "Waiting for STK approval…"}
                  </>
                ) : (
                  <>Pay {formatMoney(TOTAL)}</>
                )}
              </button>
              <button
                onClick={() => setMethod("mpesa")}
                className="mt-3 inline-flex w-full items-center justify-center gap-1.5 text-[13px] font-medium text-gray-400 hover:text-ink"
              >
                <ArrowLeft className="size-3.5" /> Cancel and return to ICOLINK Technologies Ltd
              </button>
            </div>

            <aside className="border-t border-gray-100 bg-ink p-6 text-white sm:p-7 md:border-l md:border-t-0">
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-white/50">
                Order summary
              </p>
              <ul className="mt-4 space-y-3">
                {LINES.map((l) => (
                  <li key={l.label} className="flex justify-between gap-3 text-[13.5px]">
                    <span className="text-white/75">{l.label}</span>
                    <span className="numeric font-medium">{formatMoney(l.amount)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 space-y-2 border-t border-white/10 pt-4 text-[13px]">
                <div className="flex justify-between">
                  <span className="text-white/60">Subtotal</span>
                  <span className="numeric font-medium">{formatMoney(TOTAL)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/60">Gateway fee</span>
                  <span className="numeric font-medium text-brand-soft">
                    {FEE === 0 ? "Free" : formatMoney(FEE)}
                  </span>
                </div>
                <div className="flex justify-between pt-1 text-[16px]">
                  <span className="font-medium">Total due</span>
                  <span className="numeric font-medium">{formatMoney(TOTAL)}</span>
                </div>
              </div>
              <div className="mt-6 rounded-xl bg-white/[0.07] p-4 text-[12px] leading-relaxed text-white/70">
                <p className="flex items-center gap-2 font-medium text-white">
                  <Building2 className="size-4 text-brand-soft" /> Buyer protection
                </p>
                <p className="mt-1.5">
                  Full refund within 24h if the merchant doesn&apos;t fulfil. Disputes resolved in 3
                  days.
                </p>
              </div>
            </aside>
          </div>
        )}
        {phase !== "success" ? <SecureFooter /> : null}
      </div>
    </div>
  );
}

function SecureFooter() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 px-6 py-4 text-[11.5px] text-gray-400">
      <span className="inline-flex items-center gap-1.5">
        <Lock className="size-3.5" /> 256-bit TLS
      </span>
      <span className="inline-flex items-center gap-1.5">
        <ShieldCheck className="size-3.5" /> PCI-DSS Level 1
      </span>
      <span>
        Powered by <span className="font-medium text-ink">ICOLINK</span>
      </span>
    </div>
  );
}
