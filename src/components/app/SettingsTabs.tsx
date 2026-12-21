import { Tabs } from "@/components/app/PageHeader";

export type SettingsTab = "profile" | "contact" | "preferences" | "team";

const TABS: { id: SettingsTab; label: string }[] = [
  { id: "profile", label: "Profile" },
  { id: "contact", label: "Contact" },
  { id: "preferences", label: "Preferences" },
  { id: "team", label: "Team" },
];

/** Settings tab strip. Every tab lives on /dashboard/settings as a query param. */
export function SettingsTabs({ value }: { value: SettingsTab }) {
  return (
    <Tabs<SettingsTab>
      strip
      value={value}
      tabs={TABS.map((t) => ({
        ...t,
        to: "/dashboard/settings",
        ...(t.id === "profile" ? {} : { search: { tab: t.id } }),
      }))}
    />
  );
}