import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { FieldRow, LiveButton, SettingsBlock, inputCls } from "@/components/app/live/ui";
import { usePreferences } from "@/components/app/live/preferences";
import { toast } from "@/lib/actions";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/v2/settings/contact")({
  head: () => ({ meta: [{ title: "Contact — Settings — TrioPay" }] }),
  component: ContactSettings,
});

const DEFAULTS = {
  disputeEmails: "",
  supportEmail: "",
  supportPhone: "",
  generalEmail: "",
  website: "",
};

const field = cn(inputCls, "h-[38px] max-w-[420px]");
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function ContactSettings() {
  const [saved, save] = usePreferences("contact");
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(saved);
  useEffect(() => setForm(saved), [saved]);

  const set = (key: keyof typeof DEFAULTS) => (e: { target: { value: string } }) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const submit = () => {
    const disputes = form.disputeEmails
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const bad = [...disputes, form.supportEmail, form.generalEmail].find(
      (e) => e && !EMAIL.test(e.trim()),
    );
    if (bad) {
      toast.error(`"${bad}" isn't a valid email address.`);
      return;
    }
    setSaving(true);
    void save({ ...form, disputeEmails: disputes.join(", ") }, "Contact details saved").finally(
      () => setSaving(false),
    );
  };

  const dirty = JSON.stringify(form) !== JSON.stringify(saved);

  return (
    <>
      <SettingsBlock
        title="Disputes"
        description="When a customer disputes a payment, we email these addresses straight away. You usually have a few days to respond."
      >
        <FieldRow label="Dispute emails" hint="Separate several addresses with commas.">
          <input
            value={form.disputeEmails}
            onChange={set("disputeEmails")}
            placeholder="disputes@yourbusiness.co.ke, owner@yourbusiness.co.ke"
            aria-label="Dispute emails"
            className={field}
          />
        </FieldRow>
      </SettingsBlock>

      <SettingsBlock
        title="Customer support"
        description="Printed on receipts and payment pages so customers can reach you, not us."
        footer={
          <LiveButton variant="primary" disabled={!dirty} busy={saving} onClick={submit}>
            Save changes
          </LiveButton>
        }
      >
        <FieldRow label="Support email">
          <input
            type="email"
            value={form.supportEmail}
            onChange={set("supportEmail")}
            placeholder="support@yourbusiness.co.ke"
            aria-label="Support email"
            className={field}
          />
        </FieldRow>
        <FieldRow label="Support phone">
          <input
            value={form.supportPhone}
            onChange={set("supportPhone")}
            placeholder="+254 712 345 678"
            aria-label="Support phone"
            className={field}
          />
        </FieldRow>
        <FieldRow label="General email" hint="For anything that isn't support or disputes.">
          <input
            type="email"
            value={form.generalEmail}
            onChange={set("generalEmail")}
            placeholder="hello@yourbusiness.co.ke"
            aria-label="General email"
            className={field}
          />
        </FieldRow>
        <FieldRow label="Website">
          <input
            type="url"
            value={form.website}
            onChange={set("website")}
            placeholder="https://yourbusiness.co.ke"
            aria-label="Website"
            className={field}
          />
        </FieldRow>
      </SettingsBlock>
    </>
  );
}
