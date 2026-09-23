import { createFileRoute } from "@tanstack/react-router";
import { ChevronDown, Info, Plus, Trash2 } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/app/Button";
import { DataTable, type Column } from "@/components/app/DataTable";
import { NewItemDialog, fieldCls } from "@/components/app/NewItemDialog";
import { Card, Page, Toggle } from "@/components/app/PageHeader";
import { SettingsTabs, type SettingsTab } from "@/components/app/SettingsTabs";
import { StatusText } from "@/components/app/StatusPill";
import { TwoFactorSetup } from "@/components/app/TwoFactorSetup";
import { teamMembers } from "@/lib/mock";
import { useAuth } from "@/lib/auth";
import { toast } from "@/lib/actions";
import { cn } from "@/lib/utils";

const TABS = ["profile", "contact", "accounts", "preferences", "team"] as const;
type Tab = (typeof TABS)[number];

export const Route = createFileRoute("/dashboard/settings")({
  validateSearch: (search: Record<string, unknown>): { tab?: Tab } =>
    TABS.includes(search["tab"] as Tab) && search["tab"] !== "profile"
      ? { tab: search["tab"] as Tab }
      : {},
  head: () => ({
    meta: [
      { title: "Settings — TrioPay" },
      {
        name: "description",
        content: "Your profile, business contacts, payout accounts, preferences and team.",
      },
      { property: "og:title", content: "Settings — TrioPay" },
      { property: "og:description", content: "Profile, payout, preference and team settings." },
    ],
  }),
  component: Settings,
});

const SETTINGS_KEY = "pf-settings";

type Settings = Record<string, string | boolean>;

const defaults: Settings = {
  phone: "712 000 204",
  developer: false,
  disputeEmails: "disputes@dukafresh.co.ke",
  supportEmail: "support@duka.co.ke",
  generalEmail: "hello@dukafresh.co.ke",
  schedule: "auto",
  currency: "KES",
  accept_mpesa: true,
  accept_airtel: true,
  accept_card: true,
  accept_pesalink: false,
  accept_applepay: false,
  receipt_me: true,
  receipt_customer: true,
  international: false,
  payout_receipt: true,
  ipAllowlist: false,
  sessionTimeout: true,
  loginAlerts: true,
  pagination: "single",
  timezone: "local",
};

function load(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) return { ...defaults, ...JSON.parse(raw) };
  } catch {
    /* private mode */
  }
  return { ...defaults };
}

function persist(s: Settings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
  } catch {
    /* private mode */
  }
}

/** Right-aligned label, control to its right — Paystack's settings form grid. */
function Row({ label, info, children }: { label: ReactNode; info?: string; children: ReactNode }) {
  return (
    <div className="grid items-start gap-x-[30px] gap-y-[8px] py-[12px] sm:grid-cols-[200px_1fr]">
      <span className="flex items-center gap-[8px] text-[15px] font-medium text-dash-text sm:min-h-[40px] sm:justify-end">
        {info ? (
          <span title={info} className="text-dash-muted">
            <Info size={15} strokeWidth={1.8} aria-label={info} />
          </span>
        ) : null}
        {label}
      </span>
      <div className="flex min-h-[40px] min-w-0 flex-wrap items-center gap-[12px]">{children}</div>
    </div>
  );
}

function Check({
  label,
  checked,
  onChange,
  hint,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  hint?: string;
}) {
  return (
    <label className="flex w-full cursor-pointer items-start gap-[10px] text-[15px] text-dash-text">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-[3px] size-[16px] accent-dash-blue"
      />
      <span>
        {label}
        {hint ? <span className="block text-[13px] text-dash-muted">{hint}</span> : null}
      </span>
    </label>
  );
}

function Radio({
  name,
  label,
  checked,
  onChange,
}: {
  name: string;
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className="flex w-full cursor-pointer items-center gap-[10px] text-[15px] text-dash-text">
      <input
        type="radio"
        name={name}
        checked={checked}
        onChange={onChange}
        className="size-[16px] accent-dash-blue"
      />
      {label}
    </label>
  );
}

/** A Preferences block: title on the left, controls on the right. */
function Section({ title, info, children }: { title: string; info?: string; children: ReactNode }) {
  return (
    <Card>
      <div className="grid gap-x-[30px] gap-y-[14px] md:grid-cols-[200px_1fr]">
        <p className="flex items-center gap-[8px] self-start text-[15px] text-dash-muted">
          {title}
          {info ? (
            <span title={info}>
              <Info size={14} strokeWidth={1.8} aria-label={info} />
            </span>
          ) : null}
        </p>
        <div className="min-w-0">{children}</div>
      </div>
    </Card>
  );
}

function PrefRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-x-[30px] gap-y-[10px] border-b border-dash-row py-[16px] first:pt-0 last:border-0 last:pb-0 sm:grid-cols-[220px_1fr]">
      <span className="text-[15px] font-medium text-dash-text">{label}</span>
      <div className="space-y-[10px]">{children}</div>
    </div>
  );
}

function Settings() {
  const { tab: tabParam } = Route.useSearch();
  const tab: SettingsTab = tabParam ?? "profile";
  const { user } = useAuth();
  const [s, setS] = useState<Settings>(load);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [team, setTeam] = useState(teamMembers);
  const [accounts, setAccounts] = useState([
    { id: "acc_1", label: "Equity Bank Kenya", detail: "••••4821 · Duka Fresh Ltd", primary: true },
    { id: "acc_2", label: "M-Pesa", detail: "0712 ••• 204 · Grace Wanjiru", primary: false },
  ]);

  const [first = "", ...rest] = (user?.name ?? "").split(" ");
  const [firstName, setFirstName] = useState(first);
  const [lastName, setLastName] = useState(rest.join(" "));
  const [email, setEmail] = useState(user?.email ?? "");

  const set = (k: string, v: string | boolean) => setS((prev) => ({ ...prev, [k]: v }));
  const setAndSave = (k: string, v: string | boolean, message: string) => {
    const next = { ...s, [k]: v };
    setS(next);
    persist(next);
    toast.success(message);
  };
  const save = () => {
    persist(s);
    toast.success("Changes saved");
  };

  const text = (k: string, placeholder = "") => (
    <input
      value={String(s[k] ?? "")}
      onChange={(e) => set(k, e.target.value)}
      placeholder={placeholder}
      className={cn(fieldCls, "mt-0 h-[40px] max-w-[460px]")}
    />
  );
  const bool = (k: string) => s[k] === true;

  const teamColumns: Column<(typeof team)[number]>[] = [
    { key: "name", header: "Name", cell: (r) => r.name },
    { key: "email", header: "Email", cell: (r) => r.email },
    { key: "role", header: "Role", cell: (r) => r.role },
    {
      key: "status",
      header: "Status",
      cell: (r) => (
        <StatusText status={r.status} {...(r.status === "PENDING" ? { label: "Invited" } : {})} />
      ),
    },
    {
      key: "last",
      header: "Last active",
      cell: (r) => <span className="text-dash-muted">{r.lastActive}</span>,
    },
    {
      key: "actions",
      header: "",
      align: "right",
      cell: (r) =>
        r.role === "Owner" ? (
          <span className="text-dash-faint">—</span>
        ) : (
          <button
            onClick={() => {
              setTeam((prev) => prev.filter((m) => m.id !== r.id));
              toast.success(`${r.email} was removed from the team`);
            }}
            className="text-dash-faint transition-colors hover:text-dash-red"
          >
            Remove
          </button>
        ),
    },
  ];

  return (
    <Page
      title="Settings"
      help="Your profile and how this business takes payments, gets paid and notifies people."
      tabs={<SettingsTabs value={tab} />}
    >
      {tab === "profile" ? (
        <Card className="mx-auto w-full max-w-[1000px] sm:px-[40px]">
          <h2 className="pb-[18px] text-center text-[20px] text-dash-muted">Your Profile</h2>
          <div className="mx-auto max-w-[760px]">
            <Row label="Full Name">
              <input
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                aria-label="First name"
                className={cn(fieldCls, "mt-0 h-[40px] min-w-0 flex-1")}
              />
              <input
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                aria-label="Last name"
                className={cn(fieldCls, "mt-0 h-[40px] min-w-0 flex-1")}
              />
            </Row>
            <Row label="Email">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-label="Email"
                className={cn(fieldCls, "mt-0 h-[40px]")}
              />
            </Row>
            <Row label="Phone Number">
              <span className="relative">
                <select
                  aria-label="Country code"
                  defaultValue="+254"
                  className={cn(fieldCls, "mt-0 h-[40px] w-[100px] appearance-none pr-[28px]")}
                >
                  {["+254", "+255", "+256", "+250"].map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
                <ChevronDown
                  size={15}
                  className="pointer-events-none absolute right-[10px] top-1/2 -translate-y-1/2 text-dash-muted"
                />
              </span>
              <input
                value={String(s["phone"])}
                onChange={(e) => set("phone", e.target.value)}
                aria-label="Phone number"
                className={cn(fieldCls, "mt-0 h-[40px] min-w-0 flex-1")}
              />
            </Row>
            <Row label="Technical Skill">
              <Check
                label="I am a developer"
                checked={bool("developer")}
                onChange={(v) => set("developer", v)}
              />
            </Row>
            <Row label="Password">
              <Button variant="secondary" size="lg" onClick={() => setPasswordOpen(true)}>
                Change Password
              </Button>
            </Row>
            <Row
              label="Two-factor Auth"
              info="Ask for a code from your authenticator app every time you sign in"
            >
              <TwoFactorSetup variant="toggle" />
            </Row>
            <div className="flex justify-end pt-[20px]">
              <Button variant="secondary" size="lg" onClick={save}>
                Save Changes
              </Button>
            </div>
          </div>
        </Card>
      ) : tab === "contact" ? (
        <Card className="mx-auto w-full max-w-[1000px] sm:px-[40px]">
          <h2 className="text-center text-[20px] text-dash-muted">Contact</h2>
          <p className="mx-auto mt-[10px] max-w-[560px] text-center text-[14px] leading-[21px] text-dash-text">
            As soon as a dispute (chargeback or fraud claim) is raised for a transaction or more
            support is needed from your team, TrioPay will notify you at the email addresses you
            specify below.
          </p>
          <div className="mx-auto mt-[20px] max-w-[760px]">
            <Row label="Dispute emails">
              {text("disputeEmails", "Enter emails, separated by commas")}
            </Row>
            <Row label="Support email">{text("supportEmail", "support@yourbusiness.co.ke")}</Row>
            <Row label="General email">{text("generalEmail", "hello@yourbusiness.co.ke")}</Row>
            <div className="flex justify-end pt-[20px]">
              <Button variant="secondary" size="lg" onClick={save}>
                Save Changes
              </Button>
            </div>
          </div>
        </Card>
      ) : tab === "accounts" ? (
        <div className="mx-auto flex w-full max-w-[1000px] flex-col gap-[30px]">
          <Section title="Payout Accounts" info="Where we send your money">
            <ul>
              {accounts.map((a) => (
                <li
                  key={a.id}
                  className="flex items-center justify-between gap-4 border-b border-dash-row py-[14px] first:pt-0 last:border-0"
                >
                  <span>
                    <span className="flex items-center gap-[8px] text-[15px] font-medium text-dash-text">
                      {a.label}
                      {a.primary ? (
                        <span className="rounded-full bg-dash-green-soft px-[8px] py-[1px] text-[12px] text-dash-green">
                          Primary
                        </span>
                      ) : null}
                    </span>
                    <span className="numeric block text-[14px] text-dash-muted">{a.detail}</span>
                  </span>
                  {a.primary ? null : (
                    <span className="flex gap-[16px] text-[14px]">
                      <button
                        onClick={() => {
                          setAccounts((prev) =>
                            prev.map((x) => ({ ...x, primary: x.id === a.id })),
                          );
                          toast.success(`${a.label} is now your primary payout account`);
                        }}
                        className="text-dash-blue hover:underline"
                      >
                        Make primary
                      </button>
                      <button
                        onClick={() => {
                          setAccounts((prev) => prev.filter((x) => x.id !== a.id));
                          toast.success(`${a.label} removed`);
                        }}
                        aria-label={`Remove ${a.label}`}
                        className="text-dash-faint hover:text-dash-red"
                      >
                        <Trash2 size={16} />
                      </button>
                    </span>
                  )}
                </li>
              ))}
            </ul>
            <Button
              variant="secondary"
              icon={Plus}
              className="mt-[18px]"
              onClick={() => setAccountOpen(true)}
            >
              Add payout account
            </Button>
          </Section>
          <Section title="Payout Schedule">
            <div className="space-y-[12px]">
              <Radio
                name="schedule"
                label="Automatic — paid out every business day (T+1)"
                checked={s["schedule"] === "auto"}
                onChange={() =>
                  setAndSave("schedule", "auto", "Payouts will be automatic, every business day")
                }
              />
              <Radio
                name="schedule"
                label="Settle to balance — I'll withdraw manually"
                checked={s["schedule"] === "manual"}
                onChange={() =>
                  setAndSave("schedule", "manual", "Payouts will wait in your balance")
                }
              />
            </div>
          </Section>
        </div>
      ) : tab === "preferences" ? (
        <div className="mx-auto flex w-full max-w-[1000px] flex-col gap-[30px]">
          <Section title="Payments">
            <PrefRow label="Default Currency">
              <select
                value={String(s["currency"])}
                onChange={(e) => setAndSave("currency", e.target.value, "Default currency updated")}
                className={cn(fieldCls, "mt-0 h-[36px] w-[120px]")}
                aria-label="Default currency"
              >
                {["KES", "USD"].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </PrefRow>
            <PrefRow label="Accept payments via">
              {(
                [
                  ["accept_mpesa", "M-Pesa"],
                  ["accept_airtel", "Airtel Money"],
                  ["accept_card", "Card"],
                  ["accept_pesalink", "Pesalink bank transfer"],
                  ["accept_applepay", "Apple Pay"],
                ] as const
              ).map(([k, label]) => (
                <Check
                  key={k}
                  label={label}
                  checked={bool(k)}
                  onChange={(v) =>
                    setAndSave(k, v, `${label} ${v ? "turned on" : "turned off"} at checkout`)
                  }
                />
              ))}
            </PrefRow>
            <PrefRow label="Transaction receipts">
              <Check
                label="Send to me"
                checked={bool("receipt_me")}
                onChange={(v) => setAndSave("receipt_me", v, "Receipt preference saved")}
              />
              <Check
                label="Send to customers"
                checked={bool("receipt_customer")}
                onChange={(v) => setAndSave("receipt_customer", v, "Receipt preference saved")}
              />
            </PrefRow>
            <PrefRow label="International payments">
              <Check
                label="Accept international payments"
                hint="Cards issued outside Kenya. They carry a higher fraud risk, so we hold them for review."
                checked={bool("international")}
                onChange={(v) =>
                  setAndSave("international", v, "International payments preference saved")
                }
              />
            </PrefRow>
          </Section>

          <Section title="Transfers">
            <PrefRow label="Payout receipts">
              <Check
                label="Send to me"
                checked={bool("payout_receipt")}
                onChange={(v) => setAndSave("payout_receipt", v, "Payout receipt preference saved")}
              />
            </PrefRow>
          </Section>

          <Section title="Fees" info="Your current pricing">
            <ul className="space-y-[10px] text-[15px] text-dash-text">
              {[
                ["M-Pesa collection", "1.5% + KES 10.00"],
                ["Airtel Money collection", "1.6% + KES 10.00"],
                ["Card (local)", "2.9% + KES 15.00"],
                ["Payout to M-Pesa", "KES 30.00 flat"],
              ].map(([k, v]) => (
                <li
                  key={k}
                  className="flex justify-between border-b border-dash-row pb-[10px] last:border-0"
                >
                  <span>{k}</span>
                  <span className="numeric font-medium">{v}</span>
                </li>
              ))}
            </ul>
          </Section>

          <Section title="Security">
            {(
              [
                [
                  "ipAllowlist",
                  "IP allowlist for live keys",
                  "Only accept live secret keys from your servers",
                ],
                ["sessionTimeout", "Session timeout", "Sign out after 30 minutes of inactivity"],
                ["loginAlerts", "Login alerts", "Email me when someone signs in from a new device"],
              ] as const
            ).map(([k, title, detail]) => (
              <div
                key={k}
                className="flex items-center justify-between gap-4 border-b border-dash-row py-[14px] first:pt-0 last:border-0 last:pb-0"
              >
                <span>
                  <span className="block text-[15px] font-medium text-dash-text">{title}</span>
                  <span className="block text-[13px] text-dash-muted">{detail}</span>
                </span>
                <Toggle
                  label={title}
                  checked={bool(k)}
                  onChange={(v) => setAndSave(k, v, `${title} ${v ? "on" : "off"}`)}
                />
              </div>
            ))}
          </Section>

          <Section title="Pagination" info="How long lists load">
            <PrefRow label="Style">
              <Radio
                name="pagination"
                label="Single page"
                checked={s["pagination"] === "single"}
                onChange={() =>
                  setAndSave("pagination", "single", "Lists will show one page at a time")
                }
              />
              <Radio
                name="pagination"
                label="Continuous scroll"
                checked={s["pagination"] === "scroll"}
                onChange={() => setAndSave("pagination", "scroll", "Lists will load as you scroll")}
              />
            </PrefRow>
          </Section>

          <Section title="Timezone">
            <PrefRow label="Default Timezone">
              <Radio
                name="timezone"
                label="UTC"
                checked={s["timezone"] === "utc"}
                onChange={() => setAndSave("timezone", "utc", "Times will show in UTC")}
              />
              <Radio
                name="timezone"
                label="Local (East Africa Time)"
                checked={s["timezone"] === "local"}
                onChange={() =>
                  setAndSave("timezone", "local", "Times will show in East Africa Time")
                }
              />
            </PrefRow>
          </Section>

          <Section title="Logo">
            <Button
              variant="secondary"
              onClick={() => toast.info("Logo upload opens once your business is activated")}
            >
              Add Logo
            </Button>
          </Section>

          <div className="flex flex-col items-center gap-[10px] pb-[20px] text-[14px]">
            <button
              onClick={() =>
                toast.success("Test data deleted — your test transactions and customers are gone")
              }
              className="text-dash-muted hover:text-dash-text"
            >
              Delete test data
            </button>
            <button
              onClick={() =>
                toast.info(
                  "To close this business, email hello@triopay.io from the owner's address",
                )
              }
              className="text-dash-red hover:underline"
            >
              Close this business
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-[20px]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-[15px] text-dash-text">
              {team.length} team member{team.length === 1 ? "" : "s"}
            </p>
            <Button icon={Plus} onClick={() => setInviteOpen(true)}>
              Invite Team Member
            </Button>
          </div>
          <DataTable
            columns={teamColumns}
            rows={team}
            caption="Team members"
            status={(m) => m.status}
            noun="members"
          />
        </div>
      )}

      <NewItemDialog
        open={passwordOpen}
        onOpenChange={setPasswordOpen}
        title="Change Password"
        fields={[
          { id: "current", label: "Current password", type: "password" },
          { id: "next", label: "New password", type: "password", hint: "At least 12 characters" },
        ]}
        submitLabel="Change Password"
        onSubmit={(v) => {
          if ((v["next"] ?? "").length < 12) {
            toast.error("Use at least 12 characters");
            return false;
          }
          toast.info(
            "Password changes aren't connected to the API yet. Use “Forgot password” to reset it.",
          );
          return true;
        }}
      />

      <NewItemDialog
        open={inviteOpen}
        onOpenChange={setInviteOpen}
        title="Invite Team Member"
        description="They'll get an email to join Duka Fresh on TrioPay."
        fields={[
          {
            id: "email",
            label: "Email address",
            type: "email",
            placeholder: "colleague@dukafresh.co.ke",
          },
          {
            id: "role",
            label: "Role",
            placeholder: "Choose a role",
            options: ["Admin", "Operations", "Customer Support", "Developer", "Viewer"].map(
              (r) => ({
                value: r,
                label: r,
              }),
            ),
          },
        ]}
        submitLabel="Send Invite"
        onSubmit={(v) => {
          setTeam((prev) => [
            ...prev,
            {
              id: `usr_${Date.now().toString(36)}`,
              name: "—",
              email: v["email"]!.trim(),
              role: v["role"]!,
              status: "PENDING",
              lastActive: "Invite sent just now",
            },
          ]);
          toast.success(`Invite sent to ${v["email"]}`);
        }}
      />

      <NewItemDialog
        open={accountOpen}
        onOpenChange={setAccountOpen}
        title="Add payout account"
        description="We'll confirm the account name with your bank before paying into it."
        fields={[
          {
            id: "bank",
            label: "Bank or wallet",
            placeholder: "Choose one",
            options: [
              "Equity Bank Kenya",
              "KCB Bank Kenya",
              "Co-operative Bank of Kenya",
              "NCBA Bank Kenya",
              "M-Pesa",
            ].map((b) => ({ value: b, label: b })),
          },
          { id: "number", label: "Account or phone number", placeholder: "0123456789" },
        ]}
        submitLabel="Add account"
        onSubmit={(v) => {
          setAccounts((prev) => [
            ...prev,
            {
              id: `acc_${Date.now().toString(36)}`,
              label: v["bank"]!,
              detail: `••••${v["number"]!.trim().slice(-4)} · pending verification`,
              primary: false,
            },
          ]);
          toast.success(`${v["bank"]} added — we'll verify it within an hour`);
        }}
      />
    </Page>
  );
}
