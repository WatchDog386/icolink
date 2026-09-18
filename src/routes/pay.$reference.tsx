import { createFileRoute, useParams } from "@tanstack/react-router";
import { CreditCard, Lock, Smartphone } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { formatMoney } from "@/lib/mock";

export const Route = createFileRoute("/pay/$reference")({
  head: () => ({
    meta: [
      { title: "Secure Checkout — PesaFlow" },
      { name: "description", content: "Pay securely with M-Pesa, Airtel Money or card. Hosted checkout — no card data touches the merchant." },
      { property: "og:title", content: "Secure Checkout — PesaFlow" },
      { property: "og:description", content: "Pay securely with M-Pesa, Airtel Money or card." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Checkout,
});

const methods = [
  { id: "mpesa", label: "M-Pesa", hint: "STK push to your phone", icon: Smartphone },
  { id: "airtel", label: "Airtel Money", hint: "Approve on your handset", icon: Smartphone },
  { id: "card", label: "Card", hint: "Visa / Mastercard — hosted fields", icon: CreditCard },
] as const;

function Checkout() {
  const { reference } = useParams({ from: "/pay/$reference" });
  const [method, setMethod] = useState<string>("mpesa");

  return (
    <div className="ink-panel flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="surface overflow-hidden">
          <div className="border-b border-border bg-muted/40 px-6 py-6 text-center">
            <div className="mx-auto grid size-12 place-items-center rounded-xl bg-primary text-primary-foreground">
              <span className="font-display text-base font-bold">DF</span>
            </div>
            <p className="mt-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Duka Fresh Ltd
            </p>
            <p className="numeric mt-2 text-3xl font-semibold">{formatMoney(500_000)}</p>
            <p className="numeric mt-1 text-xs text-muted-foreground">Order {reference}</p>
          </div>

          <div className="space-y-3 px-6 py-6">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Choose payment method
            </p>
            {methods.map((m) => (
              <button
                key={m.id}
                onClick={() => setMethod(m.id)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl border px-4 py-3.5 text-left transition-colors",
                  method === m.id
                    ? "border-accent bg-accent/10 ring-2 ring-ring/30"
                    : "border-border hover:bg-muted",
                )}
              >
                <m.icon className="size-5 text-muted-foreground" />
                <span className="flex-1">
                  <span className="block text-sm font-semibold">{m.label}</span>
                  <span className="block text-xs text-muted-foreground">{m.hint}</span>
                </span>
                <span
                  className={cn(
                    "size-4 rounded-full border-2",
                    method === m.id ? "border-accent bg-accent" : "border-border",
                  )}
                />
              </button>
            ))}

            {method !== "card" ? (
              <div className="pt-2">
                <label htmlFor="msisdn" className="text-xs font-medium text-muted-foreground">
                  Mobile number
                </label>
                <input
                  id="msisdn"
                  inputMode="tel"
                  placeholder="07XX XXX XXX"
                  className="numeric mt-1.5 h-11 w-full rounded-lg border border-input bg-card px-3 text-sm outline-none focus:ring-2 focus:ring-ring/40"
                />
              </div>
            ) : (
              <p className="rounded-lg border border-dashed border-border px-4 py-3 text-xs text-muted-foreground">
                Card details are collected in the licensed processor's hosted fields. PesaFlow never
                stores a PAN or CVV.
              </p>
            )}

            <button className="mt-2 h-11 w-full rounded-lg bg-primary text-sm font-semibold text-primary-foreground">
              Pay {formatMoney(500_000)}
            </button>
          </div>

          <div className="flex items-center justify-center gap-2 border-t border-border bg-muted/40 px-6 py-3 text-[11px] text-muted-foreground">
            <Lock className="size-3.5" /> Secured by PesaFlow · PCI-DSS via licensed processor
          </div>
        </div>
      </div>
    </div>
  );
}
