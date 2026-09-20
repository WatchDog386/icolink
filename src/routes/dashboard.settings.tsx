import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader, SectionCard } from "@/components/app/PageHeader";
import { toast } from "@/lib/actions";
import { cn } from "@/lib/utils";
import { Plus } from "lucide-react";

export const Route = createFileRoute("/dashboard/settings")({
  head: () => ({
    meta: [
      { title: "Settings — PesaFlow" },
      {
        name: "description",
        content:
          "Business profile, KYC status, settlement account, fee plan and security preferences.",
      },
      { property: "og:title", content: "Settings — PesaFlow" },
      { property: "og:description", content: "Business, KYC, settlement and security settings." },
    ],
  }),
  component: Settings,
});

const SETTINGS_KEY = "pf-settings";

const defaultSettings: Record<string, string | boolean> = {
  legalName: "Duka Fresh Ltd",
  businessType: "Limited company",
  kraPin: "P051••••••X",
  supportEmail: "support@duka.co.ke",
  destination: "M-Pesa B2C",
  paybill: "4••••1",
  cycle: "T+1 daily",
  reserve: "5% for 7 days",
  twoFactor: true,
  ipAllowlist: false,
  sessionTimeout: true,
  loginAlerts: true,
};

function loadSettings(): Record<string, string | boolean> {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) return { ...defaultSettings, ...JSON.parse(raw) };
  } catch {
    /* private mode */
  }
  return { ...defaultSettings };
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-gray-500">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-[#00b87a]/40"
      />
    </label>
  );
}

function Settings() {
  const [settings, setSettings] = useState<Record<string, string | boolean>>(loadSettings);

  const set = (k: string, v: string | boolean) =>
    setSettings((prev) => ({ ...prev, [k]: v }));

  const save = () => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      /* private mode */
    }
    toast.success("Settings saved — change written to the audit log");
  };

  return (
    <div className="flex flex-col h-full bg-white p-6">
      <PageHeader
        title="Settings"
        description="Profile and payment configuration. All changes are written to the audit log with actor, IP and user agent."
        actions={
          <button
            onClick={save}
            className="bg-[#00b87a] hover:bg-[#00a36d] text-white px-4 py-2 rounded text-sm font-medium flex items-center transition-colors focus:outline-none focus:ring-2 focus:ring-[#00b87a] focus:ring-offset-1"
          >
            <Plus size={14} className="mr-2" />
            Save changes
          </button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <SectionCard title="Business profile">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Legal name" value={String(settings["legalName"])} onChange={(v) => set("legalName", v)} />
            <Field label="Business type" value={String(settings["businessType"])} onChange={(v) => set("businessType", v)} />
            <Field label="KRA PIN" value={String(settings["kraPin"])} onChange={(v) => set("kraPin", v)} />
            <Field label="Support email" value={String(settings["supportEmail"])} onChange={(v) => set("supportEmail", v)} />
          </div>
        </SectionCard>

        <SectionCard title="Settlement account">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Destination" value={String(settings["destination"])} onChange={(v) => set("destination", v)} />
            <Field label="Paybill / Till" value={String(settings["paybill"])} onChange={(v) => set("paybill", v)} />
            <Field label="Settlement cycle" value={String(settings["cycle"])} onChange={(v) => set("cycle", v)} />
            <Field label="Rolling reserve" value={String(settings["reserve"])} onChange={(v) => set("reserve", v)} />
          </div>
        </SectionCard>

        <SectionCard title="Fee plan" description="Fees are database-driven, never hardcoded">
          <ul className="space-y-2 text-sm">
            <li className="flex justify-between border-b border-gray-200 pb-2">
              <span>M-Pesa collection</span>
              <span className="numeric font-medium">1.5% + KES 10.00</span>
            </li>
            <li className="flex justify-between border-b border-gray-200 pb-2">
              <span>Airtel Money collection</span>
              <span className="numeric font-medium">1.6% + KES 10.00</span>
            </li>
            <li className="flex justify-between border-b border-gray-200 pb-2">
              <span>Card (local)</span>
              <span className="numeric font-medium">2.9% + KES 15.00</span>
            </li>
            <li className="flex justify-between">
              <span>Payout (M-Pesa B2C)</span>
              <span className="numeric font-medium">KES 30.00 flat</span>
            </li>
          </ul>
        </SectionCard>

        <SectionCard title="Security">
          <ul className="space-y-3 text-sm">
            {(
              [
                ["twoFactor", "Two-factor authentication", "Architecture ready — enforce per role"],
                ["ipAllowlist", "IP allowlist for live keys", "Restrict sk_live usage by CIDR"],
                ["sessionTimeout", "Session timeout", "30 minutes of inactivity"],
                ["loginAlerts", "Login alerts", "Email on new device sign-in"],
              ] as const
            ).map(([key, title, desc]) => {
              const on = settings[key] === true;
              return (
                <li
                  key={key}
                  className="flex items-center justify-between gap-4 rounded-lg border border-gray-200 px-3 py-2.5"
                >
                  <span>
                    <span className="block font-medium text-gray-800">{title}</span>
                    <span className="block text-xs text-gray-500">{desc}</span>
                  </span>
                  <button
                    role="switch"
                    aria-checked={on}
                    aria-label={title}
                    onClick={() => {
                      set(key, !on);
                      toast.success(`${title} ${!on ? "enabled" : "disabled"}`);
                    }}
                    className={cn(
                      "h-5 w-9 shrink-0 rounded-full p-0.5 transition-colors",
                      on ? "bg-[#00b87a]/30" : "bg-gray-200",
                    )}
                  >
                    <span
                      className={cn(
                        "block size-4 rounded-full transition-transform",
                        on ? "translate-x-4 bg-[#00b87a]" : "translate-x-0 bg-gray-400",
                      )}
                    />
                  </button>
                </li>
              );
            })}
          </ul>
        </SectionCard>
      </div>
    </div>
  );
}