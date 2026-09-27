import { createFileRoute } from "@tanstack/react-router";
import { usePreferences } from "@/components/app/live/preferences";
import { SettingsBlock, ToggleRow } from "@/components/app/live/ui";
import { toast } from "@/lib/actions";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/v2/settings/payments/collections")({
  head: () => ({ meta: [{ title: "Payments — Settings — TrioPay" }] }),
  component: CollectionSettings,
});

const DEFAULTS = {
  mpesa: true,
  airtel: true,
  card: true,
  pesalink: false,
  usd: false,
  feeBearer: "business" as "business" | "customer",
  receipts: true,
};

type Channel = "mpesa" | "airtel" | "card" | "pesalink";

const CHANNELS: { key: Channel; label: string; description: string }[] = [
  { key: "mpesa", label: "M-Pesa", description: "STK push to the customer's phone. KES only." },
  {
    key: "airtel",
    label: "Airtel Money",
    description: "Prompt to the customer's Airtel line. KES only.",
  },
  { key: "card", label: "Card", description: "Visa and Mastercard, with 3-D Secure. KES and USD." },
  {
    key: "pesalink",
    label: "PesaLink",
    description: "Instant bank transfer from any Kenyan bank. KES only.",
  },
];

function CollectionSettings() {
  const [s, save] = usePreferences("collections");
  const enabled = CHANNELS.filter((c) => s[c.key]).length;

  const setChannel = (key: Channel, label: string) => (next: boolean) => {
    if (!next && enabled === 1) {
      toast.error("Keep at least one payment channel switched on.");
      return;
    }
    void save({ [key]: next }, `${label} ${next ? "enabled" : "disabled"} at checkout`);
  };

  return (
    <>
      <SettingsBlock
        title="Payment channels"
        description="What customers can pay with at checkout and on your payment pages."
      >
        {CHANNELS.map((c) => (
          <ToggleRow
            key={c.key}
            label={c.label}
            description={c.description}
            checked={s[c.key]}
            onChange={setChannel(c.key, c.label)}
          />
        ))}
      </SettingsBlock>

      <SettingsBlock title="Currencies" description="Kenyan shillings are always on.">
        <ToggleRow
          label="KES — Kenyan shilling"
          description="Every channel."
          checked
          disabled
          onChange={() => {}}
        />
        <ToggleRow
          label="USD — US dollar"
          description="Card payments only; settled to a USD account."
          checked={s.usd}
          onChange={(next) => void save({ usd: next }, `USD payments ${next ? "on" : "off"}`)}
        />
      </SettingsBlock>

      <SettingsBlock title="Transaction fees" description="Who pays TrioPay's fee on each payment.">
        <div
          role="radiogroup"
          aria-label="Who pays fees"
          className="grid gap-[10px] py-[14px] sm:grid-cols-2"
        >
          {(
            [
              [
                "business",
                "My business",
                "Customers pay the listed price; the fee comes out of what you receive.",
              ],
              ["customer", "My customers", "The fee is added to what customers pay at checkout."],
            ] as const
          ).map(([value, label, description]) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={s.feeBearer === value}
              onClick={() => {
                if (s.feeBearer !== value)
                  void save({ feeBearer: value }, `${label} pays transaction fees`);
              }}
              className={cn(
                "rounded-[10px] border px-[14px] py-[12px] text-left transition-colors",
                s.feeBearer === value
                  ? "border-lv-blue bg-lv-blue-soft"
                  : "border-lv-line hover:bg-lv-soft",
              )}
            >
              <span className="flex items-center gap-[8px] text-[14px] font-medium text-lv-text">
                <span
                  aria-hidden
                  className={cn(
                    "grid size-[16px] place-items-center rounded-full border",
                    s.feeBearer === value ? "border-lv-blue" : "border-lv-faint",
                  )}
                >
                  {s.feeBearer === value ? (
                    <span className="size-[8px] rounded-full bg-lv-blue" />
                  ) : null}
                </span>
                {label}
              </span>
              <span className="mt-[4px] block pl-[24px] text-[13px] leading-[18px] text-lv-muted">
                {description}
              </span>
            </button>
          ))}
        </div>
      </SettingsBlock>
    </>
  );
}
