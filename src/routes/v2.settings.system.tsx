import { createFileRoute } from "@tanstack/react-router";
import { usePreferences } from "@/components/app/live/preferences";
import { FieldRow, SettingsBlock, inputCls } from "@/components/app/live/ui";
import { toast } from "@/lib/actions";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/v2/settings/system")({
  head: () => ({ meta: [{ title: "System — Settings — ICOLINK" }] }),
  component: SystemSettings,
});

const DEFAULTS = {
  timezone: "Africa/Nairobi",
  dateFormat: "MMM d, yyyy",
  currency: "KES",
};

type Key = keyof typeof DEFAULTS;

const OPTIONS: Record<
  Key,
  { label: string; hint: string; options: { value: string; label: string }[] }
> = {
  timezone: {
    label: "Time zone",
    hint: "Where your business operates.",
    options: [
      { value: "Africa/Nairobi", label: "East Africa Time (Nairobi, Kampala, Dar es Salaam)" },
      { value: "Africa/Kigali", label: "Central Africa Time (Kigali)" },
      { value: "Africa/Lagos", label: "West Africa Time (Lagos)" },
      { value: "Africa/Accra", label: "Greenwich Mean Time (Accra)" },
      { value: "Africa/Johannesburg", label: "South Africa Time (Johannesburg)" },
      { value: "UTC", label: "UTC" },
    ],
  },
  dateFormat: {
    label: "Date format",
    hint: "How you prefer dates written.",
    options: [
      { value: "MMM d, yyyy", label: "Sep 25, 2026" },
      { value: "dd/MM/yyyy", label: "25/09/2026" },
      { value: "yyyy-MM-dd", label: "2026-09-25" },
    ],
  },
  currency: {
    label: "Default currency",
    hint: "The currency the Command Center opens in.",
    options: [
      { value: "KES", label: "KES — Kenyan shilling" },
      { value: "USD", label: "USD — US dollar" },
    ],
  },
};

function SystemSettings() {
  const [prefs, save] = usePreferences("system");

  return (
    <SettingsBlock title="System preferences" description="Regional settings for this business.">
      {(Object.keys(OPTIONS) as Key[]).map((key) => {
        const o = OPTIONS[key];
        return (
          <FieldRow key={key} label={o.label} hint={o.hint}>
            <select
              value={prefs[key]}
              aria-label={o.label}
              onChange={(e) => {
                void save({ [key]: e.target.value }, `${o.label} updated`);
              }}
              className={cn(inputCls, "h-[38px] max-w-[420px]")}
            >
              {o.options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </FieldRow>
        );
      })}
    </SettingsBlock>
  );
}
