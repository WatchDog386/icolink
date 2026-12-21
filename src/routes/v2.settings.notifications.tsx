import { createFileRoute } from "@tanstack/react-router";
import { usePreferences } from "@/components/app/live/preferences";
import { SettingsBlock, ToggleRow } from "@/components/app/live/ui";
import { toast } from "@/lib/actions";

export const Route = createFileRoute("/v2/settings/notifications")({
  head: () => ({ meta: [{ title: "Notifications — Settings — ICOLINK" }] }),
  component: NotificationSettings,
});

const DEFAULTS = {
  successfulPayments: true,
  failedPayments: false,
  subscriptionRenewals: true,
  weeklySummary: true,
  customerReceipts: true,
  subscriptionReminders: true,
};

type Key = keyof typeof DEFAULTS;

const FOR_YOU: { key: Key; label: string; description: string }[] = [
  {
    key: "successfulPayments",
    label: "Successful bill payments",
    description: "An email for every bill payment you receive.",
  },
  {
    key: "failedPayments",
    label: "Failed bill payments",
    description: "When a customer's bill payment doesn't go through.",
  },
  {
    key: "subscriptionRenewals",
    label: "Subscription renewals",
    description: "When subscribers renew, pause or fail to renew.",
  },
  {
    key: "weeklySummary",
    label: "Weekly summary",
    description: "Bill collections, active subscribers and failed payments every Monday.",
  },
];

const FOR_CUSTOMERS: { key: Key; label: string; description: string }[] = [
  {
    key: "customerReceipts",
    label: "Payment receipts",
    description: "Email customers a receipt after they pay a bill.",
  },
  {
    key: "subscriptionReminders",
    label: "Subscription reminders",
    description: "Remind subscribers three days before their internet plan renews.",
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
        description="Sent to your account email. Billing notices go to your billing contacts."
      >
        {FOR_YOU.map((n) => (
          <ToggleRow
            key={n.key}
            label={n.label}
            description={n.description}
            checked={prefs[n.key] ?? DEFAULTS[n.key]}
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
            checked={prefs[n.key] ?? DEFAULTS[n.key]}
            onChange={toggle(n.key, n.label)}
          />
        ))}
      </SettingsBlock>
    </>
  );
}