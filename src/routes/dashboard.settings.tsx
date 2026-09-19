import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, SectionCard } from "@/components/app/PageHeader";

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
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <input
        defaultValue={value}
        className="mt-1.5 h-10 w-full rounded-lg border border-input bg-card px-3 text-sm outline-none focus:ring-2 focus:ring-ring/40"
      />
    </label>
  );
}

function Settings() {
  return (
    <>
      <PageHeader
        title="Settings"
        description="Profile and payment configuration. All changes are written to the audit log with actor, IP and user agent."
        actions={
          <button className="rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground">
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
            <li className="flex justify-between border-b border-border pb-2">
              <span>M-Pesa collection</span>
              <span className="numeric">1.5% + KES 10.00</span>
            </li>
            <li className="flex justify-between border-b border-border pb-2">
              <span>Airtel Money collection</span>
              <span className="numeric">1.6% + KES 10.00</span>
            </li>
            <li className="flex justify-between border-b border-border pb-2">
              <span>Card (local)</span>
              <span className="numeric">2.9% + KES 15.00</span>
            </li>
            <li className="flex justify-between">
              <span>Payout (M-Pesa B2C)</span>
              <span className="numeric">KES 30.00 flat</span>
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
                className="flex items-center justify-between gap-4 rounded-lg border border-border px-3 py-2.5"
              >
                <span>
                  <span className="block font-medium">{title}</span>
                  <span className="block text-xs text-muted-foreground">{desc}</span>
                </span>
                <span className="h-5 w-9 rounded-full bg-primary/30 p-0.5">
                  <span className="block size-4 translate-x-4 rounded-full bg-primary" />
                </span>
              </li>
            ))}
          </ul>
        </SectionCard>
      </div>
    </>
  );
}
