import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { ChevronDown, Info, Plus, Trash2 } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/app/Button";
import { DataTable, type Column } from "@/components/app/DataTable";
import { NewItemDialog, fieldCls } from "@/components/app/NewItemDialog";
import { Card, Page, Toggle } from "@/components/app/PageHeader";
import { SettingsTabs, type SettingsTab } from "@/components/app/SettingsTabs";
import { StatusText } from "@/components/app/StatusPill";
import { TwoFactorSetup } from "@/components/app/TwoFactorSetup";
import {
  describeAccount,
  usePayoutAccounts,
  type PayoutAccount,
} from "@/components/app/live/payout-accounts";
import { usePreferences } from "@/components/app/live/preferences";
import { toMsisdn } from "@/components/app/live/recipients";
import { ROLES, roleLabel } from "@/components/app/live/settings";
import { errorText } from "@/components/app/live/ui";
import { ApiError, authApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { liveApi, type TeamMember } from "@/lib/live-api";
import { shortDate } from "@/lib/format";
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
      { title: "Settings — ICOLINK" },
      {
        name: "description",
        content: "Your profile, business contacts, payout accounts, preferences and team.",
      },
      { property: "og:title", content: "Settings — ICOLINK" },
      { property: "og:description", content: "Profile, payout, preference and team settings." },
    ],
  }),
  component: Settings,
});

const SETTINGS_KEY = "pf-settings";

type ContactKey = "disputeEmails" | "supportEmail" | "generalEmail";

/** A team member keyed by a string id, as the table expects. */
type Member = Omit<TeamMember, "id"> & { id: string };

/**
 * This browser's display preferences. The business's own settings (payment
 * channels, receipts, payout schedule, currency, contacts) are kept by the
 * API and shared with the Command Center's settings.
 */
type Settings = Record<string, string | boolean>;

const defaults: Settings = {
  phone: "",
  developer: false,
  international: false,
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
  const { user, refresh } = useAuth();
  const [s, setS] = useState<Settings>(load);
  const [contact, saveContact] = usePreferences("contact");
  const [collections, saveCollections] = usePreferences("collections");
  const [notifications, saveNotifications] = usePreferences("notifications");
  const [payoutPrefs, savePayoutPrefs] = usePreferences("payouts");
  const [system, saveSystem] = usePreferences("system");
  const [contactDraft, setContactDraft] = useState(contact);
  useEffect(() => setContactDraft(contact), [contact]);
  const [savingProfile, setSavingProfile] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const teamQuery = useQuery({
    queryKey: ["live", "team", "classic"],
    queryFn: () => liveApi.team(),
  });
  const team: Member[] = (teamQuery.data?.data ?? []).map((m) => ({ ...m, id: String(m.id) }));
  // Shared with the Command Center's payout settings and the withdraw dialog.
  const queryClient = useQueryClient();
  const accountsQuery = usePayoutAccounts();
  const accounts = accountsQuery.data?.data ?? [];
  const accountAction = async (run: () => Promise<unknown>, done: string) => {
    try {
      await run();
      await queryClient.invalidateQueries({ queryKey: ["live", "payout-accounts"] });
      toast.success(done);
      return true;
    } catch (err) {
      toast.error(errorText(err, "That didn't save. Try again."));
      return false;
    }
  };
  const business = user?.merchant?.trading_name ?? "your business";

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
  const saveProfile = () => {
    const name = `${firstName} ${lastName}`.trim();
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      toast.error("Enter your name and a valid email address");
      return;
    }
    setSavingProfile(true);
    void authApi.profile
      .update({ name, email: email.trim() })
      .then(async () => {
        persist(s);
        await refresh();
        toast.success("Your profile was saved");
      })
      .catch((err: unknown) =>
        toast.error(err instanceof ApiError ? err.message : "Couldn't save your profile"),
      )
      .finally(() => setSavingProfile(false));
  };
  const contactField = (k: ContactKey, placeholder: string) => (
    <input
      value={contactDraft[k]}
      onChange={(e) => setContactDraft((prev) => ({ ...prev, [k]: e.target.value }))}
      placeholder={placeholder}
      className={cn(fieldCls, "mt-0 h-[40px] max-w-[460px]")}
    />
  );

  const text = (k: string, placeholder = "") => (
    <input
      value={String(s[k] ?? "")}
      onChange={(e) => set(k, e.target.value)}
      placeholder={placeholder}
      className={cn(fieldCls, "mt-0 h-[40px] max-w-[460px]")}
    />
  );
  const bool = (k: string) => s[k] === true;

  const teamColumns: Column<Member>[] = [
    {
      key: "name",
      header: "Name",
      cell: (r) => (r.you ? `${r.name} (you)` : r.name),
    },
    { key: "email", header: "Email", cell: (r) => r.email },
    { key: "role", header: "Role", cell: (r) => roleLabel(r.role) },
    {
      key: "2fa",
      header: "Two-factor",
      cell: (r) => (
        <StatusText
          status={r.two_factor_enabled ? "ACTIVE" : "INACTIVE"}
          label={r.two_factor_enabled ? "On" : "Off"}
        />
      ),
    },
    {
      key: "joined",
      header: "Joined",
      cell: (r) => <span className="text-dash-muted">{r.joined ? shortDate(r.joined) : "—"}</span>,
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
              <Button variant="secondary" size="lg" onClick={saveProfile} disabled={savingProfile}>
                {savingProfile ? "Saving…" : "Save Changes"}
              </Button>
            </div>
          </div>
        </Card>
      ) : tab === "contact" ? (
        <Card className="mx-auto w-full max-w-[1000px] sm:px-[40px]">
          <h2 className="text-center text-[20px] text-dash-muted">Contact</h2>
          <p className="mx-auto mt-[10px] max-w-[560px] text-center text-[14px] leading-[21px] text-dash-text">
            As soon as a dispute (chargeback or fraud claim) is raised for a transaction or more
            support is needed from your team, ICOLINK will notify you at the email addresses you
            specify below.
          </p>
          <div className="mx-auto mt-[20px] max-w-[760px]">
            <Row label="Dispute emails">
              {contactField("disputeEmails", "Enter emails, separated by commas")}
            </Row>
            <Row label="Support email">
              {contactField("supportEmail", "support@yourbusiness.co.ke")}
            </Row>
            <Row label="General email">
              {contactField("generalEmail", "hello@yourbusiness.co.ke")}
            </Row>
            <div className="flex justify-end pt-[20px]">
              <Button
                variant="secondary"
                size="lg"
                onClick={() => void saveContact(contactDraft, "Contact emails saved")}
              >
                Save Changes
              </Button>
            </div>
          </div>
        </Card>
      ) : tab === "accounts" ? (
        <div className="mx-auto flex w-full max-w-[1000px] flex-col gap-[30px]">
          <Section title="Payout Accounts" info="Where we send your money">
            <ul>
              {accountsQuery.isLoading ? (
                <li className="py-[6px] text-[14px] text-dash-muted">Loading…</li>
              ) : accountsQuery.error ? (
                <li className="py-[6px] text-[14px] text-dash-red">
                  {errorText(accountsQuery.error, "Couldn't load your payout accounts")}
                </li>
              ) : accounts.length === 0 ? (
                <li className="py-[6px] text-[14px] text-dash-muted">
                  No payout accounts yet. Add the bank account or M-Pesa number you want to be paid
                  into.
                </li>
              ) : null}
              {accounts.map((a) => (
                <li
                  key={a.id}
                  className="flex items-center justify-between gap-4 border-b border-dash-row py-[14px] first:pt-0 last:border-0"
                >
                  <span>
                    <span className="flex items-center gap-[8px] text-[15px] font-medium text-dash-text">
                      {a.provider}
                      {a.primary ? (
                        <span className="rounded-full bg-dash-green-soft px-[8px] py-[1px] text-[12px] text-dash-green">
                          Primary
                        </span>
                      ) : null}
                    </span>
                    <span className="numeric block text-[14px] text-dash-muted">
                      {describeAccount(a)} · {a.name}
                    </span>
                  </span>
                  {a.primary ? null : (
                    <span className="flex gap-[16px] text-[14px]">
                      <button
                        onClick={() =>
                          void accountAction(
                            () => liveApi.makePrimaryPayoutAccount(a.id),
                            `${a.provider} is now your primary payout account`,
                          )
                        }
                        className="text-dash-blue hover:underline"
                      >
                        Make primary
                      </button>
                      <button
                        onClick={() =>
                          void accountAction(
                            () => liveApi.removePayoutAccount(a.id),
                            `${a.provider} removed`,
                          )
                        }
                        aria-label={`Remove ${a.provider}`}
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
              {(
                [
                  [
                    "daily",
                    "Automatic — paid out every business day (T+1)",
                    "Payouts will be automatic, every business day",
                  ],
                  ["weekly", "Weekly — paid out every Monday", "Payouts will be sent every Monday"],
                  [
                    "monthly",
                    "Monthly — paid out on the first business day",
                    "Payouts will be sent monthly",
                  ],
                  [
                    "manual",
                    "Settle to balance — I'll withdraw manually",
                    "Payouts will wait in your balance",
                  ],
                ] as const
              ).map(([value, label, done]) => (
                <Radio
                  key={value}
                  name="schedule"
                  label={label}
                  checked={payoutPrefs.schedule === value}
                  onChange={() => void savePayoutPrefs({ schedule: value }, done)}
                />
              ))}
            </div>
          </Section>
        </div>
      ) : tab === "preferences" ? (
        <div className="mx-auto flex w-full max-w-[1000px] flex-col gap-[30px]">
          <Section title="Payments">
            <PrefRow label="Default Currency">
              <select
                value={system.currency}
                onChange={(e) =>
                  void saveSystem({ currency: e.target.value }, "Default currency updated")
                }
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
                  ["mpesa", "M-Pesa"],
                  ["airtel", "Airtel Money"],
                  ["card", "Card"],
                  ["pesalink", "Pesalink bank transfer"],
                ] as const
              ).map(([k, label]) => (
                <Check
                  key={k}
                  label={label}
                  checked={collections[k]}
                  onChange={(v) => {
                    const on = (["mpesa", "airtel", "card", "pesalink"] as const).filter(
                      (c) => collections[c],
                    );
                    if (!v && on.length === 1) {
                      toast.error("Keep at least one payment channel switched on.");
                      return;
                    }
                    void saveCollections(
                      { [k]: v },
                      `${label} ${v ? "turned on" : "turned off"} at checkout`,
                    );
                  }}
                />
              ))}
            </PrefRow>
            <PrefRow label="Transaction receipts">
              <Check
                label="Send to me"
                checked={notifications.successfulPayments}
                onChange={(v) =>
                  void saveNotifications({ successfulPayments: v }, "Receipt preference saved")
                }
              />
              <Check
                label="Send to customers"
                checked={notifications.customerReceipts}
                onChange={(v) =>
                  void saveNotifications({ customerReceipts: v }, "Receipt preference saved")
                }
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
                checked={payoutPrefs.receipts}
                onChange={(v) =>
                  void savePayoutPrefs({ receipts: v }, "Payout receipt preference saved")
                }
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

          <div className="flex flex-col items-center gap-[10px] pb-[20px] text-[14px]">
            <button
              onClick={() =>
                toast.info(
                  "To close this business, email icolinktechnologies@gmail.com from the owner's address",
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
            noun="members"
            loading={teamQuery.isLoading}
            emptyTitle={teamQuery.error ? "Couldn't load your team" : "No team members"}
            emptyDescription="People who can sign in to this business appear here."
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
          const next = v["next"] ?? "";
          if (next.length < 12) {
            toast.error("Use at least 12 characters");
            return false;
          }
          void authApi.profile
            .changePassword({
              current_password: v["current"] ?? "",
              password: next,
              password_confirmation: next,
            })
            .then(
              () => {
                setPasswordOpen(false);
                toast.success("Your password was changed");
              },
              (err: unknown) =>
                toast.error(
                  err instanceof ApiError ? err.message : "Couldn't change your password",
                ),
            );
          // Closes once the API accepts it.
          return false;
        }}
      />

      <NewItemDialog
        open={inviteOpen}
        onOpenChange={setInviteOpen}
        title="Invite Team Member"
        description={`Send us their details and our team will add them to ${business} with the role you choose.`}
        fields={[
          { id: "name", label: "Full name", placeholder: "Brian Otieno" },
          {
            id: "email",
            label: "Work email",
            type: "email",
            placeholder: "brian@yourbusiness.co.ke",
          },
          {
            id: "role",
            label: "Role",
            placeholder: "Choose a role",
            options: ROLES.map((r) => ({ value: r.value, label: r.label })),
          },
        ]}
        submitLabel="Email request"
        onSubmit={(v) => {
          const subject = `Add a team member to ${business} (${user?.merchant?.id ?? ""})`;
          const body = [
            `Please add this person to ${business}:`,
            "",
            `Name: ${v["name"]}`,
            `Email: ${v["email"]}`,
            `Role: ${roleLabel(v["role"] ?? "support")}`,
            "",
            `Requested by ${user?.name ?? ""} <${user?.email ?? ""}>`,
          ].join("\n");
          window.location.href = `mailto:icolinktechnologies@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
          toast.success(
            "Your email app is open with the request. Send it and we'll take it from there.",
          );
        }}
      />

      <NewItemDialog
        open={accountOpen}
        onOpenChange={setAccountOpen}
        title="Add payout account"
        description="Where your settlements and withdrawals are paid."
        fields={[
          {
            id: "provider",
            label: "Bank or wallet",
            placeholder: "Choose one",
            options: [
              "Equity Bank",
              "KCB",
              "Co-operative Bank",
              "NCBA",
              "ABSA",
              "Stanbic",
              "M-Pesa",
              "M-Pesa Paybill",
              "M-Pesa Till",
            ].map((b) => ({ value: b, label: b })),
          },
          {
            id: "number",
            label: "Account, phone, Paybill or Till number",
            placeholder: "0123456789012",
          },
          { id: "name", label: "Account name", placeholder: business },
        ]}
        submitLabel="Add account"
        onSubmit={(v) => {
          const provider = v["provider"] ?? "";
          let number = (v["number"] ?? "").replace(/\s+/g, "");
          if (provider === "M-Pesa") {
            const msisdn = toMsisdn(number);
            if (!msisdn) {
              toast.error("Enter a Kenyan mobile number, like 0712 345 678");
              return false;
            }
            number = msisdn;
          } else if (!/^\d{5,20}$/.test(number)) {
            toast.error("Use digits only for the account number");
            return false;
          }
          const account: Omit<PayoutAccount, "id" | "primary" | "branch" | "currency"> = {
            kind: provider.startsWith("M-Pesa") ? "mpesa" : "bank",
            provider,
            name: (v["name"] ?? "").trim(),
            number,
          };
          void accountAction(() => liveApi.createPayoutAccount(account), `${provider} added`).then(
            (saved) => saved && setAccountOpen(false),
          );
          return false;
        }}
      />
    </Page>
  );
}
