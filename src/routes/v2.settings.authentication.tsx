import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { TwoFactorSetup } from "@/components/app/TwoFactorSetup";
import {
  FieldRow,
  LiveButton,
  SettingsBlock,
  StatusBadge,
  TextLink,
  errorText,
  inputCls,
} from "@/components/app/live/ui";
import { authApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { toast } from "@/lib/actions";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/v2/settings/authentication")({
  head: () => ({ meta: [{ title: "Authentication — Settings — ICOLINK" }] }),
  component: AuthenticationSettings,
});

const field = cn(inputCls, "h-[38px] max-w-[320px]");

function AuthenticationSettings() {
  const { user } = useAuth();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);

  const change = async () => {
    if (!current || !next) {
      toast.error("Fill in your current and new password.");
      return;
    }
    if (next.length < 12) {
      toast.error("Your new password needs at least 12 characters.");
      return;
    }
    if (next !== confirm) {
      toast.error("The new passwords don't match.");
      return;
    }
    setSaving(true);
    try {
      await authApi.profile.changePassword({
        current_password: current,
        password: next,
        password_confirmation: confirm,
      });
      setCurrent("");
      setNext("");
      setConfirm("");
      toast.success("Password changed");
    } catch (err) {
      toast.error(errorText(err, "Couldn't change your password"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <SettingsBlock
        title="Two-factor authentication"
        description="Ask for a code from an authenticator app every time you sign in, so a stolen password isn't enough."
        actions={
          <StatusBadge
            status={user?.two_factor_enabled ? "enabled" : "disabled"}
            label={user?.two_factor_enabled ? "On" : "Off"}
          />
        }
      >
        <FieldRow
          label="Authenticator app"
          hint="Google Authenticator, Microsoft Authenticator, 1Password or similar."
        >
          <TwoFactorSetup variant="toggle" />
        </FieldRow>
      </SettingsBlock>

      <SettingsBlock
        title="Password"
        description="Use a long password you don't use anywhere else."
        footer={
          <LiveButton variant="primary" busy={saving} onClick={() => void change()}>
            Change password
          </LiveButton>
        }
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void change();
          }}
        >
          <FieldRow label="Current password">
            <input
              type="password"
              autoComplete="current-password"
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
              aria-label="Current password"
              className={field}
            />
          </FieldRow>
          <FieldRow label="New password" hint="At least 12 characters.">
            <input
              type="password"
              autoComplete="new-password"
              value={next}
              onChange={(e) => setNext(e.target.value)}
              aria-label="New password"
              className={field}
            />
          </FieldRow>
          <FieldRow label="Confirm new password">
            <input
              type="password"
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              aria-label="Confirm new password"
              className={field}
            />
          </FieldRow>
          <button type="submit" hidden />
        </form>
      </SettingsBlock>

      <SettingsBlock
        title="Sign-in activity"
        description="Every sign-in and security change is recorded."
      >
        <p className="py-[14px] text-[14px] text-lv-body">
          Review it in <TextLink to="/v2/audit-logs">Audit logs</TextLink>.
        </p>
      </SettingsBlock>
    </>
  );
}
