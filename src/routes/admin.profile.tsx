import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/app/Button";
import { NewItemDialog, fieldCls } from "@/components/app/NewItemDialog";
import { Card, Page } from "@/components/app/PageHeader";
import { TwoFactorSetup } from "@/components/app/TwoFactorSetup";
import { ApiError, authApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { toast } from "@/lib/actions";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/profile")({
  component: AdminProfilePage,
});

/** Same label/control row as the merchant settings profile tab. */
function Row({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div className="grid items-start gap-x-[30px] gap-y-[8px] py-[12px] sm:grid-cols-[200px_1fr]">
      <span className="flex items-center gap-[8px] text-[15px] font-medium text-dash-text sm:min-h-[40px] sm:justify-end">
        {label}
      </span>
      <div className="flex min-h-[40px] min-w-0 flex-wrap items-center gap-[12px] text-[15px] text-dash-text">
        {children}
      </div>
    </div>
  );
}

function AdminProfilePage() {
  const { user, refresh } = useAuth();
  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [saving, setSaving] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);

  useEffect(() => {
    setName(user?.name ?? "");
    setEmail(user?.email ?? "");
  }, [user?.name, user?.email]);

  if (!user) return null;

  const save = async () => {
    const nextName = name.trim();
    const nextEmail = email.trim();
    if (!nextName) {
      toast.error("Enter your full name");
      return;
    }
    if (!nextEmail) {
      toast.error("Enter your email address");
      return;
    }
    setSaving(true);
    try {
      await authApi.profile.update({ name: nextName, email: nextEmail });
      await refresh();
      toast.success("Profile updated");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not update your profile");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Page title="Profile" help="The operator account you are signed in with.">
      <Card className="mx-auto w-full max-w-[1000px] sm:px-[40px]">
        <h2 className="pb-[18px] text-center text-[20px] text-dash-muted">Your Profile</h2>
        <div className="mx-auto max-w-[760px]">
          <Row label="Full Name">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              aria-label="Full name"
              autoComplete="name"
              className={cn(fieldCls, "mt-0 h-[40px]")}
            />
          </Row>
          <Row label="Email">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-label="Email address"
              autoComplete="email"
              className={cn(fieldCls, "mt-0 h-[40px]")}
            />
          </Row>
          <Row label="Password">
            <Button variant="secondary" size="lg" onClick={() => setPasswordOpen(true)}>
              Change Password
            </Button>
          </Row>
          <Row label="Role">
            <span className="capitalize">{user.role}</span>
          </Row>
          <Row label="Access level">
            <span className="rounded-full bg-dash-action/12 px-[10px] py-[3px] text-[12px] font-bold uppercase tracking-[0.06em] text-dash-action">
              Operator
            </span>
          </Row>
          <Row label="Two-factor Auth">
            <TwoFactorSetup variant="toggle" />
          </Row>
          <Row label="Merchant">
            {user.merchant ? (
              user.merchant.trading_name
            ) : (
              <span className="text-dash-muted">None — operators are not tied to a business</span>
            )}
          </Row>
          <div className="flex justify-end pt-[20px]">
            <Button variant="secondary" size="lg" onClick={() => void save()} disabled={saving}>
              {saving ? "Saving…" : "Save Changes"}
            </Button>
          </div>

          <p className="mt-[14px] text-[14px] leading-[21px] text-dash-muted">
            Operator access itself is granted on the server with{" "}
            <code className="rounded bg-dash-row px-[5px] py-[1px]">
              php artisan platform:admin
            </code>{" "}
            — never from this console, so a stolen session cannot create more operators.
          </p>
        </div>
      </Card>

      <NewItemDialog
        open={passwordOpen}
        onOpenChange={setPasswordOpen}
        title="Change Password"
        fields={[
          { id: "current", label: "Current password", type: "password" },
          { id: "next", label: "New password", type: "password", hint: "At least 12 characters" },
          { id: "confirm", label: "Confirm new password", type: "password" },
        ]}
        submitLabel="Change Password"
        onSubmit={(v) => {
          const next = v["next"] ?? "";
          if (next.length < 12) {
            toast.error("Use at least 12 characters");
            return false;
          }
          if (next !== (v["confirm"] ?? "")) {
            toast.error("New passwords do not match");
            return false;
          }
          void (async () => {
            try {
              await authApi.profile.changePassword({
                current_password: v["current"] ?? "",
                password: next,
                password_confirmation: v["confirm"] ?? "",
              });
              toast.success("Password changed");
              setPasswordOpen(false);
            } catch (err) {
              toast.error(err instanceof ApiError ? err.message : "Could not change password");
            }
          })();
          return false;
        }}
      />
    </Page>
  );
}
