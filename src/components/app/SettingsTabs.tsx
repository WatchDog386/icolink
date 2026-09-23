import { Link } from "@tanstack/react-router";
import { Tabs } from "@/components/app/PageHeader";
import { cn } from "@/lib/utils";

export type SettingsTab = "profile" | "contact" | "accounts" | "preferences" | "team" | "api";

const TABS: { id: SettingsTab; label: string }[] = [
  { id: "profile", label: "Profile" },
  { id: "contact", label: "Contact" },
  { id: "accounts", label: "Accounts" },
  { id: "preferences", label: "Preferences" },
  { id: "team", label: "Team" },
  { id: "api", label: "API Keys & Webhooks" },
];

/**
 * Paystack's Settings tab strip. API keys and webhooks have their own routes
 * (/dashboard/developers, /dashboard/webhooks) but live under this strip, as
 * they do on Paystack, so every tab is a link.
 */
export function SettingsTabs({ value }: { value: SettingsTab }) {
  return (
    <Tabs<SettingsTab>
      strip
      value={value}
      tabs={TABS.map((t) =>
        t.id === "api"
          ? { ...t, to: "/dashboard/developers" }
          : {
              ...t,
              to: "/dashboard/settings",
              ...(t.id === "profile" ? {} : { search: { tab: t.id } }),
            },
      )}
    />
  );
}

/** "API Keys | Webhooks" switch shown in the toolbar under the API tab. */
export function ApiNav({ current }: { current: "keys" | "webhooks" }) {
  const link = (to: string, label: string, active: boolean) => (
    <Link
      to={to}
      aria-current={active ? "page" : undefined}
      className={cn(
        "text-[15px] transition-colors",
        active ? "font-medium text-dash-text" : "text-dash-muted hover:text-dash-text",
      )}
    >
      {label}
    </Link>
  );
  return (
    <nav aria-label="API settings" className="flex items-center gap-[22px]">
      {link("/dashboard/developers", "API Keys", current === "keys")}
      {link("/dashboard/webhooks", "Webhooks", current === "webhooks")}
    </nav>
  );
}
