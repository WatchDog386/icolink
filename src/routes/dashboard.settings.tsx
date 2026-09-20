import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, SectionCard } from "@/components/app/PageHeader";
import { Plus, FolderX } from "lucide-react";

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

function Field({ label, value }: { label: string; value: string }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-gray-500">{label}</span>
      <input
        defaultValue={value}
        className="mt-1.5 h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-[#00b87a]/40"
      />
    </label>
  );
}

function Settings() {
  return (
    <div className="flex flex-col h-full bg-white p-6">
      <PageHeader
        title="Settings"
        description="Profile and payment configuration. All changes are written to the audit log with actor, IP and user agent."
        actions={
          <button className="bg-[#00b87a] hover:bg-[#00a36d] text-white px-4 py-2 rounded text-sm font-medium flex items-center transition-colors focus:outline-none focus:ring-2 focus:ring-[#00b87a] focus:ring-offset-1">
            <Plus size={14} className="mr-2" />
            Save changes
          </button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <SectionCard title="Business profile">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Legal name" value="Duka Fresh Ltd" />
            <Field label="Business type" value="Limited company" />
            <Field label="KRA PIN" value="P051••••••X" />
            <Field label="Support email" value="support@duka.co.ke" />
          </div>
        </SectionCard>

        <SectionCard title="Settlement account">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Destination" value="M-Pesa B2C" />
            <Field label="Paybill / Till" value="4••••1" />
            <Field label="Settlement cycle" value="T+1 daily" />
            <Field label="Rolling reserve" value="5% for 7 days" />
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
            {[
              ["Two-factor authentication", "Architecture ready — enforce per role"],
              ["IP allowlist for live keys", "Restrict sk_live usage by CIDR"],
              ["Session timeout", "30 minutes of inactivity"],
              ["Login alerts", "Email on new device sign-in"],
            ].map(([title, desc]) => (
              <li
                key={title}
                className="flex items-center justify-between gap-4 rounded-lg border border-gray-200 px-3 py-2.5"
              >
                <span>
                  <span className="block font-medium text-gray-800">{title}</span>
                  <span className="block text-xs text-gray-500">{desc}</span>
                </span>
                <span className="h-5 w-9 rounded-full bg-[#00b87a]/30 p-0.5">
                  <span className="block size-4 translate-x-4 rounded-full bg-[#00b87a]" />
                </span>
              </li>
            ))}
          </ul>
        </SectionCard>
      </div>
    </div>
  );
}