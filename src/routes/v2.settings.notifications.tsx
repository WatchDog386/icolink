import { createFileRoute } from "@tanstack/react-router";
import { usePreferences } from "@/components/app/live/preferences";
import { SettingsBlock, ToggleRow } from "@/components/app/live/ui";
import { toast } from "@/lib/actions";

export const Route = createFileRoute("/v2/settings/notifications")({
  head: () => ({ meta: [{ title: "Notifications — Settings — TrioPay" }] }),
  component: NotificationSettings,
});

const DEFAULTS = {
  successfulPayments: true,
  failedPayments: false,
  payouts: true,
  transfers: true,
  refunds: true,
  weeklySummary: true,
  customerReceipts: true,
  customerRefunds: true,
  subscriptionReminders: true,
};

type Key = keyof typeof DEFAULTS;

const FOR_YOU: { key: Key; label: string; description: string }[] = [
  {
    key: "successfulPayments",
    label: "Successful payments",
    description: "An email for every payment you receive.",
  },
  {
    key: "failedPayments",
    label: "Failed payments",
    description: "When a customer's payment doesn't go through.",
  },
  { key: "payouts", label: "Payouts", description: "When money is sent to your payout account." },
  {
    key: "transfers",
    label: "Transfers",
    description: "When a transfer you sent succeeds or fails.",
  },
  { key: "refunds", label: "Refunds", description: "When a refund is processed." },
  {
    key: "weeklySummary",
    label: "Weekly summary",
    description: "Revenue, success rate and payouts every Monday.",
  },
];

const FOR_CUSTOMERS: { key: Key; label: string; description: string }[] = [
  {
    key: "customerReceipts",
    label: "Payment receipts",
    description: "Email customers a receipt after they pay.",
  },
  {
    key: "customerRefunds",
    label: "Refund notices",
    description: "Tell customers when a refund is on its way.",
  },
  {
    key: "subscriptionReminders",
    label: "Subscription reminders",
    description: "Remind subscribers three days before they're charged.",
  },
];

function NotificationSettings() {
  const [prefs, save] = usePreferences("notifications");

  const toggle = (key: Key, label: string) => (next: boolean) =>
    void save({ [key]: next }, `${label} ${next ? "on" : "off"}`);

  return (
    <>
      <SettingsBlock
        title="Emails to you"
        description="Sent to your account email. Disputes are always emailed to your dispute contacts."
      >
        {FOR_YOU.map((n) => (
          <ToggleRow
            key={n.key}
            label={n.label}
            description={n.description}
            checked={prefs[n.key]}
            onChange={toggle(n.key, n.label)}
          />
        ))}
      </SettingsBlock>
      <SettingsBlock
        title="Emails to your customers"
        description="Branded with your business name."
      >
        {FOR_CUSTOMERS.map((n) => (
          <ToggleRow
            key={n.key}
            label={n.label}
            description={n.description}
            checked={prefs[n.key]}
            onChange={toggle(n.key, n.label)}
          />
        ))}
      </SettingsBlock>
    </>
  );
}
