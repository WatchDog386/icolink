import { Check, Copy, FileJson, RefreshCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { StatusPill } from "@/components/app/StatusPill";
import { formatMoney, paymentTimeline, type Payment } from "@/lib/mock";
import { cn } from "@/lib/utils";

function Row({ k, v, mono }: { k: string; v: string; mono?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2 text-[13px]">
      <span className="shrink-0 text-[#8a9bb0]">{k}</span>
      <span className={cn("text-right font-semibold text-[#011b33]", mono && "numeric")}>{v}</span>
    </div>
  );
}

/** Stripe-style payment detail slide-over: timeline, money, customer, API. */
export function PaymentDrawer({
  payment,
  onClose,
}: {
  payment: Payment | null;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [refunded, setRefunded] = useState(false);

  useEffect(() => {
    if (payment) setRefunded(false);
  }, [payment?.id]);

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <Sheet open={payment !== null} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="flex w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-[460px]">
        {payment ? (
          <>
            <SheetHeader className="border-b border-[#eef2f7] px-6 py-5 text-left">
              <div className="flex items-center gap-2">
                <StatusPill status={payment.status} />
                <span className="numeric text-xs text-[#8a9bb0]">{payment.id}</span>
                <button
                  onClick={() => copy(payment.id)}
                  className="grid size-7 place-items-center rounded-md text-[#8a9bb0] transition-colors hover:bg-[#f1f5f9] hover:text-[#011b33]"
                  aria-label="Copy payment ID"
                >
                  {copied ? (
                    <Check className="size-3.5 text-[#00a36d]" />
                  ) : (
                    <Copy className="size-3.5" />
                  )}
                </button>
              </div>
              <SheetTitle className="numeric mt-2 text-[30px] font-extrabold tracking-tight">
                {formatMoney(payment.amount)}
              </SheetTitle>
              <SheetDescription className="numeric">
                {payment.reference} · {new Date(payment.created_at).toLocaleString("en-KE")}
              </SheetDescription>
            </SheetHeader>

            <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
              <section>
                <h3 className="text-[11.5px] font-bold uppercase tracking-[0.12em] text-[#8a9bb0]">
                  Timeline
                </h3>
                <ol className="mt-3 space-y-0">
                  {paymentTimeline(payment).map((e, i, arr) => (
                    <li key={e.label} className="relative flex gap-3 pb-5 last:pb-0">
                      {i < arr.length - 1 ? (
                        <span className="absolute left-[5px] top-4 h-full w-px bg-[#e3e9f1]" />
                      ) : null}
                      <span
                        className={cn(
                          "mt-1 size-[11px] shrink-0 rounded-full ring-4",
                           e.done ? "bg-[#011b33] ring-[#eef1f6]" : "bg-[#dbe2ec] ring-[#f1f5f9]",
                        )}
                      />
                      <div>
                        <p className="text-[13.5px] font-bold text-[#011b33]">{e.label}</p>
                        <p className="numeric mt-0.5 text-xs text-[#8a9bb0]">{e.detail}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>

              <section className="rounded-xl border border-[#e3e9f1] bg-[#f8fafc] px-4 py-2">
                <div className="divide-y divide-[#eef2f7]">
                  <Row k="Gross" v={formatMoney(payment.amount)} mono />
                  <Row k={`Fee (1.5% + KES 10)`} v={`− ${formatMoney(payment.fee_amount)}`} mono />
                  <Row k="Net settled" v={formatMoney(payment.net_amount)} mono />
                </div>
              </section>

              <section>
                <h3 className="text-[11.5px] font-bold uppercase tracking-[0.12em] text-[#8a9bb0]">
                  Customer
                </h3>
                <div className="mt-2 divide-y divide-[#eef2f7] rounded-xl border border-[#e3e9f1] px-4 py-1">
                  <Row k="Email" v={payment.customer} mono />
                  <Row
                    k="Method"
                    v={
                      payment.provider === "mpesa"
                        ? "M-Pesa"
                        : payment.provider === "airtel"
                          ? "Airtel Money"
                          : "Card"
                    }
                  />
                  <Row k="Provider ref" v={payment.provider_reference ?? "—"} mono />
                </div>
              </section>

              <section>
                <h3 className="flex items-center gap-1.5 text-[11.5px] font-bold uppercase tracking-[0.12em] text-[#8a9bb0]">
                  <FileJson className="size-3.5" /> API request
                </h3>
                <pre className="numeric mt-2 overflow-x-auto rounded-xl bg-[#011b33] p-4 text-[11.5px] leading-relaxed text-emerald-100/90">
                  {`GET /api/v1/payments/${payment.id}\nAuthorization: Bearer sk_live_••••\n\n200 OK · req_7f21c9a · 184ms`}
                </pre>
              </section>
            </div>

            <div className="flex gap-2 border-t border-[#eef2f7] px-6 py-4">
              <button
                disabled={refunded || payment.status === "REFUNDED"}
                onClick={() => {
                  if (!payment) return;
                  setRefunded(true);
                  toast.success(
                    `Refund rfd_${payment.id.slice(-4)} queued for ${payment.reference} — ${formatMoney(payment.amount)}`,
                  );
                }}
                className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-[#e3e9f1] text-sm font-bold text-[#011b33] transition-colors hover:border-[#011b33] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RefreshCcw className="size-4" />
                {refunded || payment.status === "REFUNDED" ? "Refunded" : "Refund"}
              </button>
              <button
                onClick={() => copy(payment.reference)}
                className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-[#011b33] text-sm font-bold text-white transition-colors hover:bg-[#00a36d]"
              >
                <Copy className="size-4" /> Copy reference
              </button>
            </div>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
