import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Copy } from "lucide-react";
import { useEffect, useState } from "react";
import {
  FieldRow,
  LiveButton,
  SettingsBlock,
  StatusBadge,
  errorText,
  inputCls,
  useLiveQuery,
} from "@/components/app/live/ui";
import { authApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { liveApi } from "@/lib/live-api";
import { copyText, toast } from "@/lib/actions";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/v2/settings/profile")({
  head: () => ({ meta: [{ title: "Profile — Settings — ICOLINK" }] }),
  component: ProfileSettings,
});

const field = cn(inputCls, "h-[38px] max-w-[420px]");

function ProfileSettings() {
  return (
    <>
      <PersonalDetails />
      <BusinessDetails />
    </>
  );
}

function PersonalDetails() {
  const { user, refresh } = useAuth();
  const [first = "", ...rest] = (user?.name ?? "").split(" ");
  const [firstName, setFirstName] = useState(first);
  const [lastName, setLastName] = useState(rest.join(" "));
  const [email, setEmail] = useState(user?.email ?? "");
  const [saving, setSaving] = useState(false);

  const dirty =
    `${firstName} ${lastName}`.trim() !== (user?.name ?? "").trim() ||
    email !== (user?.email ?? "");

  const save = async () => {
    const name = `${firstName.trim()} ${lastName.trim()}`.trim();
    if (!name || !email.trim()) {
      toast.error("Your name and email can't be empty.");
      return;
    }
    setSaving(true);
    try {
      await authApi.profile.update({ name, email: email.trim() });
      await refresh();
      toast.success("Profile updated");
    } catch (err) {
      toast.error(errorText(err, "Couldn't save your profile"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <SettingsBlock
      title="Personal details"
      description="How you appear to your team and in audit logs. Sign in with this email."
      footer={
        <LiveButton variant="primary" busy={saving} disabled={!dirty} onClick={() => void save()}>
          Save changes
        </LiveButton>
      }
    >
      <FieldRow label="Name">
        <input
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
          aria-label="First name"
          placeholder="First name"
          className={cn(inputCls, "h-[38px] min-w-0 flex-1 sm:max-w-[206px]")}
        />
        <input
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
          aria-label="Last name"
          placeholder="Last name"
          className={cn(inputCls, "h-[38px] min-w-0 flex-1 sm:max-w-[206px]")}
        />
      </FieldRow>
      <FieldRow label="Email address">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-label="Email address"
          className={field}
        />
      </FieldRow>
      <FieldRow label="Role">
        <span className="text-[14px] text-lv-body">
          {user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : "—"}
        </span>
      </FieldRow>
    </SettingsBlock>
  );
}

function BusinessDetails() {
  const { user, refresh } = useAuth();
  const queryClient = useQueryClient();
  const business = useLiveQuery(["business"], () => liveApi.business());
  const [form, setForm] = useState({ trading_name: "", legal_name: "", email: "", phone: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const b = business.data?.data;
    if (!b) return;
    setForm({
      trading_name: b.trading_name,
      legal_name: b.legal_name ?? "",
      email: b.email ?? "",
      phone: b.phone ?? "",
    });
  }, [business.data]);

  const set = (key: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const save = async () => {
    if (!form.trading_name.trim()) {
      toast.error("Your business name can't be empty.");
      return;
    }
    setSaving(true);
    try {
      await liveApi.updateBusiness({
        trading_name: form.trading_name.trim(),
        legal_name: form.legal_name.trim() || null,
        ...(form.email.trim() ? { email: form.email.trim() } : {}),
        phone: form.phone.trim() || null,
      });
      await queryClient.invalidateQueries({ queryKey: ["live", "business"] });
      // The rail shows the trading name from the session.
      await refresh();
      toast.success("Business details updated");
    } catch (err) {
      toast.error(errorText(err, "Couldn't save your business details"));
    } finally {
      setSaving(false);
    }
  };

  const merchantId = user?.merchant?.id ?? "—";

  return (
    <SettingsBlock
      title="Business details"
      description="Shown to customers on receipts and billing notices."
      footer={
        <LiveButton
          variant="primary"
          busy={saving}
          disabled={!business.data}
          onClick={() => void save()}
        >
          Save changes
        </LiveButton>
      }
    >
      {business.error && !business.data ? (
        <p className="py-[14px] text-[13px] text-lv-red">{errorText(business.error)}</p>
      ) : null}
      <FieldRow label="Business ID">
        <span className="numeric font-mono text-[13px] text-lv-text">{merchantId}</span>
        <button
          type="button"
          onClick={() => void copyText(merchantId, "Business ID copied")}
          aria-label="Copy business ID"
          className="grid size-[26px] place-items-center rounded-[6px] text-lv-muted hover:bg-lv-soft"
        >
          <Copy size={14} />
        </button>
        <StatusBadge status="active" label="Approved" />
      </FieldRow>
      <FieldRow label="Trading name" hint="The name customers know you by.">
        <input
          value={form.trading_name}
          onChange={set("trading_name")}
          aria-label="Trading name"
          className={field}
        />
      </FieldRow>
      <FieldRow label="Registered name" hint="As on your registration certificate.">
        <input
          value={form.legal_name}
          onChange={set("legal_name")}
          aria-label="Registered name"
          className={field}
        />
      </FieldRow>
      <FieldRow label="Business email">
        <input
          type="email"
          value={form.email}
          onChange={set("email")}
          aria-label="Business email"
          className={field}
        />
      </FieldRow>
      <FieldRow label="Business phone">
        <input
          value={form.phone}
          onChange={set("phone")}
          aria-label="Business phone"
          placeholder="+254 712 345 678"
          className={field}
        />
      </FieldRow>
      <FieldRow label="Country">
        <span className="text-[14px] text-lv-body">{business.data?.data.country ?? "—"}</span>
      </FieldRow>
    </SettingsBlock>
  );
}
