import { useQueryClient } from "@tanstack/react-query";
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
import { ApiError } from "@/lib/api";
import { liveApi } from "@/lib/live-api";
import { formatMoney, paymentTimeline, type Payment } from "@/lib/mock";
import { cn } from "@/lib/utils";

function Row({ k, v, mono }: { k: string; v: string; mono?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2 text-[13px]">
      <span className="shrink-0 text-gray-400">{k}</span>
      <span className={cn("text-right font-medium text-ink", mono && "numeric")}>{v}</span>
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
  const queryClient = useQueryClient();
  const [copied, setCopied] = useState(false);
  const [refunded, setRefunded] = useState(false);
  const [busy, setBusy] = useState(false);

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
            <SheetHeader className="border-b border-gray-100 px-6 py-5 text-left">
              <div className="flex items-center gap-2">
                <StatusPill status={payment.status} />
                <span className="numeric text-xs text-gray-400">{payment.id}</span>
                <button
                  onClick={() => copy(payment.id)}
                  className="grid size-7 place-items-center rounded-md text-gray-400 transition-colors hover:bg-slate-100 hover:text-ink"
                  aria-label="Copy payment ID"
                >
                  {copied ? (
                    <Check className="size-3.5 text-brand-hover" />
                  ) : (
                    <Copy className="size-3.5" />
                  )}
                </button>
              </div>
              <SheetTitle className="numeric mt-2 text-2xl font-medium tracking-tight">
                {formatMoney(payment.amount)}
              </SheetTitle>
              <SheetDescription className="numeric">
                {payment.reference} · {new Date(payment.created_at).toLocaleString("en-KE")}
              </SheetDescription>
            </SheetHeader>

            <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
              <section>
                <h3 className="text-[11px] font-medium uppercase tracking-[0.12em] text-gray-400">
                  Timeline
                </h3>
                <ol className="mt-3 space-y-0">
                  {paymentTimeline(payment).map((e, i, arr) => (
                    <li key={e.label} className="relative flex gap-3 pb-5 last:pb-0">
                      {i < arr.length - 1 ? (
                        <span className="absolute left-[5px] top-4 h-full w-px bg-gray-200" />
                      ) : null}
                      <span
                        className={cn(
                          "mt-1 size-[11px] shrink-0 rounded-full ring-4",
                          e.done ? "bg-ink ring-gray-100" : "bg-gray-200 ring-slate-100",
                        )}
                      />
                      <div>
                        <p className="text-[13px] font-medium text-ink">{e.label}</p>
                        <p className="numeric mt-0.5 text-xs text-gray-400">{e.detail}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>

              <section className="rounded-xl border border-gray-200 bg-slate-50 px-4 py-2">
                <div className="divide-y divide-gray-100">
                  <Row k="Gross" v={formatMoney(payment.amount)} mono />
                  <Row k="Fee" v={`− ${formatMoney(payment.fee_amount, payment.currency)}`} mono />
                  <Row k="Net settled" v={formatMoney(payment.net_amount)} mono />
                </div>
              </section>

              <section>
                <h3 className="text-[11px] font-medium uppercase tracking-[0.12em] text-gray-400">
                  Customer
                </h3>
                <div className="mt-2 divide-y divide-gray-100 rounded-xl border border-gray-200 px-4 py-1">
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
                <h3 className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-gray-400">
                  <FileJson className="size-3.5" /> Look it up with the API
                </h3>
                <pre className="numeric mt-2 overflow-x-auto rounded-xl bg-ink p-4 text-[11.5px] leading-relaxed text-emerald-100/90">
                  {`GET /api/v1/payments/${payment.reference}/verify\nAuthorization: Bearer sk_live_…`}
                </pre>
              </section>
            </div>

            <div className="flex gap-2 border-t border-gray-100 px-6 py-4">
              <button
                disabled={refunded || busy || payment.status !== "SUCCESS"}
                onClick={() => {
                  if (!payment) return;
                  setBusy(true);
                  void liveApi
                    .createRefund({
                      payment: payment.reference,
                      amount: payment.amount,
                      type: "full",
                    })
                    .then(
                      () => {
                        setRefunded(true);
                        void queryClient.invalidateQueries({ queryKey: ["live", "refunds"] });
                        toast.success(
                          `Refund queued for ${payment.reference} — ${formatMoney(payment.amount, payment.currency)}`,
                        );
                      },
                      (err: unknown) =>
                        toast.error(
                          err instanceof ApiError ? err.message : "Couldn't queue the refund",
                        ),
                    )
                    .finally(() => setBusy(false));
                }}
                className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-gray-200 text-sm font-medium text-ink transition-colors hover:border-ink disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RefreshCcw className="size-4" />
                {refunded || payment.status === "REFUNDED" ? "Refund queued" : "Refund"}
              </button>
              <button
                onClick={() => copy(payment.reference)}
                className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-ink text-sm font-medium text-white transition-colors hover:bg-brand-hover"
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
