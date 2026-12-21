import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Landmark, Plus, Smartphone, Trash2 } from "lucide-react";
import { useState } from "react";
import {
  EmptyNote,
  FormDialog,
  LiveButton,
  SettingsBlock,
  StatusBadge,
  ToggleRow,
  errorText,
} from "@/components/app/live/ui";
import { usePayoutAccounts, type PayoutAccount } from "@/components/app/live/payout-accounts";
import { usePreferences } from "@/components/app/live/preferences";
import { toMsisdn } from "@/components/app/live/recipients";
import { liveApi } from "@/lib/live-api";
import { toast } from "@/lib/actions";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/v2/settings/payouts")({
  head: () => ({ meta: [{ title: "Payouts — Settings — ICOLINK" }] }),
  component: PayoutSettings,
});

const SCHEDULES = [
  {
    value: "daily",
    label: "Every business day",
    description: "Yesterday's collections, paid out each morning (T+1).",
  },
  {
    value: "weekly",
    label: "Weekly",
    description: "The week's collections, paid out every Monday.",
  },
  {
    value: "monthly",
    label: "Monthly",
    description: "Paid out on the first business day of each month.",
  },
  {
    value: "manual",
    label: "Keep in my balance",
    description: "Nothing is sent automatically. Withdraw when you want from Payouts.",
  },
] as const;

const mask = (n: string) => (n.length > 4 ? `•••• ${n.slice(-4)}` : n);

function PayoutSettings() {
  const queryClient = useQueryClient();
  const accountsQuery = usePayoutAccounts();
  const accounts = accountsQuery.data?.data ?? [];
  const [prefs, savePrefs] = usePreferences("payouts");
  const [adding, setAdding] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["live", "payout-accounts"] });

  const act = async (a: PayoutAccount, run: () => Promise<unknown>, done: string) => {
    setBusy(a.id);
    try {
      await run();
      await refresh();
      toast.success(done);
    } catch (err) {
      toast.error(errorText(err, "That didn't save. Try again."));
    } finally {
      setBusy(null);
    }
  };

  return (
    <>
      <SettingsBlock
        title="Payout accounts"
        description="Where your money is sent. Payouts go to your primary account."
        actions={
          <LiveButton icon={Plus} onClick={() => setAdding(true)}>
            Add account
          </LiveButton>
        }
      >
        {accountsQuery.isLoading ? (
          <p className="py-[14px] text-[13px] text-lv-muted">Loading…</p>
        ) : accountsQuery.error ? (
          <EmptyNote compact title="Couldn't load your payout accounts">
            {errorText(accountsQuery.error)}
          </EmptyNote>
        ) : accounts.length === 0 ? (
          <EmptyNote compact title="No payout accounts">
            Add the bank account or M-Pesa Paybill you want to be paid into.
          </EmptyNote>
        ) : (
          <ul>
            {accounts.map((a) => (
              <li
                key={a.id}
                className="flex flex-wrap items-center gap-[12px] border-b border-lv-line py-[14px] last:border-0"
              >
                <span className="grid size-[36px] shrink-0 place-items-center rounded-[8px] bg-lv-soft text-lv-body">
                  {a.kind === "bank" ? <Landmark size={17} /> : <Smartphone size={17} />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-[8px] text-[14px] font-medium text-lv-text">
                    {a.provider}
                    {a.primary ? <StatusBadge status="active" label="Primary" /> : null}
                  </span>
                  <span className="numeric block text-[13px] text-lv-muted">
                    {mask(a.number)} · {a.name}
                  </span>
                </span>
                {a.primary ? null : (
                  <span className="flex items-center gap-[4px]">
                    <LiveButton
                      size="sm"
                      disabled={busy !== null}
                      onClick={() =>
                        void act(
                          a,
                          () => liveApi.makePrimaryPayoutAccount(a.id),
                          `${a.provider} is now your primary payout account`,
                        )
                      }
                    >
                      Make primary
                    </LiveButton>
                    <LiveButton
                      size="sm"
                      variant="ghost"
                      icon={Trash2}
                      aria-label={`Remove ${a.provider}`}
                      busy={busy === a.id}
                      onClick={() =>
                        void act(
                          a,
                          () => liveApi.removePayoutAccount(a.id),
                          `${a.provider} removed`,
                        )
                      }
                    />
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </SettingsBlock>

      <SettingsBlock
        title="Payout schedule"
        description="How often we send your collections to your primary account."
      >
        <div role="radiogroup" aria-label="Payout schedule" className="grid gap-[8px] py-[14px]">
          {SCHEDULES.map((s) => {
            const on = prefs.schedule === s.value;
            return (
              <button
                key={s.value}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => {
                  if (!on)
                    void savePrefs({ schedule: s.value }, `Payouts: ${s.label.toLowerCase()}`);
                }}
                className={cn(
                  "flex items-start gap-[10px] rounded-[10px] border px-[14px] py-[11px] text-left transition-colors",
                  on ? "border-lv-blue bg-lv-blue-soft" : "border-lv-line hover:bg-lv-soft",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "mt-[2px] grid size-[16px] shrink-0 place-items-center rounded-full border",
                    on ? "border-lv-blue" : "border-lv-faint",
                  )}
                >
                  {on ? <span className="size-[8px] rounded-full bg-lv-blue" /> : null}
                </span>
                <span>
                  <span className="block text-[14px] font-medium text-lv-text">{s.label}</span>
                  <span className="block text-[13px] text-lv-muted">{s.description}</span>
                </span>
              </button>
            );
          })}
        </div>
      </SettingsBlock>

      <SettingsBlock title="Payout emails">
        <ToggleRow
          label="Email me when a payout is sent"
          description="With a breakdown of the payments it covers."
          checked={prefs.receipts}
          onChange={(next) =>
            void savePrefs({ receipts: next }, `Payout emails ${next ? "on" : "off"}`)
          }
        />
      </SettingsBlock>

      <FormDialog
        open={adding}
        onOpenChange={setAdding}
        title="Add payout account"
        description="It must be in your registered business name."
        fields={[
          {
            id: "kind",
            label: "Account type",
            type: "select",
            options: [
              { value: "bank", label: "Bank account" },
              { value: "phone", label: "M-Pesa number" },
              { value: "paybill", label: "M-Pesa Paybill" },
              { value: "till", label: "M-Pesa Till (Buy Goods)" },
            ],
          },
          {
            id: "bank",
            label: "Bank name",
            placeholder: "Equity Bank",
            optional: true,
            hint: "For bank accounts.",
          },
          {
            id: "number",
            label: "Account, phone, Paybill or Till number",
            placeholder: "0123456789012",
          },
          { id: "name", label: "Account name", placeholder: "ICOLINK Technologies Ltd" },
        ]}
        initial={{ kind: "bank" }}
        submitLabel="Add account"
        onSubmit={async (v) => {
          const choice = v["kind"] ?? "bank";
          const kind = choice === "bank" ? "bank" : "mpesa";
          let number = (v["number"] ?? "").replace(/\s+/g, "");
          if (choice === "phone") {
            const msisdn = toMsisdn(number);
            if (!msisdn) throw new Error("Enter a Kenyan mobile number, like 0712 345 678.");
            number = msisdn;
          } else if (!/^\d{5,20}$/.test(number)) {
            throw new Error("Use digits only for the account number.");
          }
          if (kind === "bank" && !v["bank"]?.trim()) throw new Error("Add the bank name.");
          const provider =
            kind === "bank"
              ? (v["bank"] ?? "").trim()
              : choice === "phone"
                ? "M-Pesa"
                : choice === "till"
                  ? "M-Pesa Till"
                  : "M-Pesa Paybill";
          await liveApi.createPayoutAccount({
            kind,
            provider,
            name: (v["name"] ?? "").trim(),
            number,
          });
          await refresh();
          toast.success(`${provider} added`);
        }}
      />
    </>
  );
}
