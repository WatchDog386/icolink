import { useState } from "react";
import { Check, Copy, Download, KeyRound, ShieldAlert, ShieldCheck } from "lucide-react";
import { Button } from "@/components/app/Button";
import { Toggle } from "@/components/app/PageHeader";
import { OtpInput } from "@/components/app/OtpInput";
import { QrCode } from "@/components/app/QrCode";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ApiError, authApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { copyText, toast } from "@/lib/actions";
import { cn } from "@/lib/utils";

type Stage = "idle" | "scan" | "codes" | "disable";

/**
 * Authenticator-app enrolment, shown in Settings → Security.
 *
 * Enrolment is deliberately two-legged: `enable` mints a secret but nothing is
 * enforced until `confirm` proves the user's app is generating matching codes.
 * A user who abandons setup half-way is never locked out.
 */
export function TwoFactorSetup({
  variant = "card",
}: {
  /** "toggle" renders Paystack's "Two-factor Auth ◯ Disabled" row, for the profile form. */
  variant?: "card" | "toggle";
} = {}) {
  const { user, refresh } = useAuth();
  const enabled = user?.two_factor_enabled ?? false;

  const [stage, setStage] = useState<Stage>("idle");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [secret, setSecret] = useState("");
  const [otpauthUrl, setOtpauthUrl] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [recoveryCodes, setRecoveryCodes] = useState<string[]>([]);
  const [showSecret, setShowSecret] = useState(false);

  const reset = () => {
    setStage("idle");
    setBusy(false);
    setError(null);
    setSecret("");
    setOtpauthUrl("");
    setCode("");
    setPassword("");
    setShowSecret(false);
  };

  const startEnrolment = async () => {
    setBusy(true);
    setError(null);
    try {
      const { secret: s, otpauth_url } = await authApi.twoFactor.enable();
      setSecret(s);
      setOtpauthUrl(otpauth_url);
      setStage("scan");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not start setup");
    } finally {
      setBusy(false);
    }
  };

  const confirmEnrolment = async (submitted?: string) => {
    const otp = submitted ?? code;
    if (otp.length !== 6) {
      setError("Enter all six digits.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const { recovery_codes } = await authApi.twoFactor.confirm(otp);
      setRecoveryCodes(recovery_codes);
      setStage("codes");
      await refresh();
      toast.success("Two-step verification is on");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not confirm the code");
      setCode("");
    } finally {
      setBusy(false);
    }
  };

  const disable = async () => {
    if (!password) {
      setError("Enter your password to confirm.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await authApi.twoFactor.disable(password);
      await refresh();
      toast.success("Two-step verification is off");
      reset();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not turn it off");
    } finally {
      setBusy(false);
    }
  };

  const regenerate = async () => {
    if (!password) {
      setError("Enter your password to confirm.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const { recovery_codes } = await authApi.twoFactor.regenerateRecoveryCodes(password);
      setRecoveryCodes(recovery_codes);
      setPassword("");
      setStage("codes");
      toast.success("New recovery codes generated — the old ones no longer work");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not regenerate codes");
    } finally {
      setBusy(false);
    }
  };

  const downloadCodes = () => {
    const blob = new Blob(
      [
        "TrioPay recovery codes\n",
        `Account: ${user?.email ?? ""}\n`,
        `Generated: ${new Date().toISOString().slice(0, 10)}\n\n`,
        "Each code works once. Keep them somewhere safe and offline.\n\n",
        recoveryCodes.map((c) => `  ${c}`).join("\n"),
        "\n",
      ],
      { type: "text/plain;charset=utf-8" },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "triopay-recovery-codes.txt";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast.success("Recovery codes downloaded");
  };

  const openDisable = () => {
    setPassword("");
    setError(null);
    setStage("disable");
  };

  const summary =
    variant === "toggle" ? (
      <span className="inline-flex items-center gap-[12px]">
        <Toggle
          label="Two-factor authentication"
          checked={enabled}
          disabled={busy}
          onChange={(on) => (on ? void startEnrolment() : openDisable())}
        />
        <span className="text-[15px] text-dash-text">
          {busy ? "Starting…" : enabled ? "Enabled" : "Disabled"}
        </span>
      </span>
    ) : null;

  return (
    <>
      {summary ?? (
        <div className="flex items-start justify-between gap-4 rounded-lg border border-gray-200 px-4 py-3.5">
          <div className="flex min-w-0 gap-3">
            <span
              className={cn(
                "grid size-9 shrink-0 place-items-center rounded-lg",
                enabled ? "bg-dash-green-soft text-brand" : "bg-gray-100 text-gray-500",
              )}
            >
              {enabled ? <ShieldCheck className="size-5" /> : <ShieldAlert className="size-5" />}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-medium text-gray-900">
                Two-step verification
                <span
                  className={cn(
                    "ml-2 rounded-full px-2 py-0.5 text-[11px] font-medium",
                    enabled ? "bg-dash-green-soft text-brand-ink" : "bg-gray-100 text-gray-600",
                  )}
                >
                  {enabled ? "On" : "Off"}
                </span>
              </p>
              <p className="mt-1 text-xs leading-relaxed text-gray-500">
                {enabled
                  ? "You'll be asked for a code from your authenticator app each time you sign in."
                  : "Protect your account with a 6-digit code from an authenticator app, on top of your password."}
              </p>
            </div>
          </div>

          {enabled ? (
            <div className="flex shrink-0 gap-2">
              <Button
                size="sm"
                variant="outline"
                icon={KeyRound}
                onClick={() => {
                  setPassword("");
                  setError(null);
                  setStage("disable");
                }}
              >
                Manage
              </Button>
            </div>
          ) : (
            <Button
              size="sm"
              icon={ShieldCheck}
              disabled={busy}
              onClick={() => void startEnrolment()}
            >
              {busy ? "Starting…" : "Turn on"}
            </Button>
          )}
        </div>
      )}

      {/* ---------------------------------------------------- scan the QR */}
      <Dialog open={stage === "scan"} onOpenChange={(o) => (o ? null : reset())}>
        <DialogContent className="sm:max-w-[460px]">
          <DialogHeader>
            <DialogTitle>Scan this with your authenticator app</DialogTitle>
            <DialogDescription>
              Use Google Authenticator, Authy, 1Password or any TOTP app, then enter the 6-digit
              code it shows.
            </DialogDescription>
          </DialogHeader>

          <div className="flex justify-center py-2">
            <div className="rounded-xl border border-gray-200 bg-white p-3">
              {otpauthUrl ? <QrCode value={otpauthUrl} size={180} /> : null}
            </div>
          </div>

          <div className="text-center">
            <button
              onClick={() => setShowSecret((v) => !v)}
              className="text-xs font-medium text-brand-ink hover:underline"
            >
              {showSecret ? "Hide setup key" : "Can't scan? Enter the key manually"}
            </button>
            {showSecret ? (
              <div className="mt-2 flex items-center justify-center gap-2">
                <code className="select-all rounded-md bg-gray-100 px-3 py-1.5 font-mono text-xs tracking-widest text-gray-800">
                  {secret.match(/.{1,4}/g)?.join(" ")}
                </code>
                <Button
                  size="sm"
                  variant="ghost"
                  icon={Copy}
                  onClick={() => void copyText(secret, "Setup key copied")}
                >
                  Copy
                </Button>
              </div>
            ) : null}
          </div>

          <div className="pt-1">
            <p className="mb-2 text-center text-xs font-medium text-gray-600">
              Enter the 6-digit code
            </p>
            <OtpInput
              value={code}
              onChange={(v) => {
                setCode(v);
                if (error) setError(null);
              }}
              onComplete={(v) => void confirmEnrolment(v)}
              disabled={busy}
              invalid={Boolean(error)}
              autoFocus
            />
            {error ? <p className="mt-2 text-center text-xs text-red-600">{error}</p> : null}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={reset}>
              Cancel
            </Button>
            <Button disabled={busy} onClick={() => void confirmEnrolment()}>
              {busy ? "Verifying…" : "Verify and turn on"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ------------------------------------------------- recovery codes */}
      <Dialog open={stage === "codes"} onOpenChange={(o) => (o ? null : reset())}>
        <DialogContent className="sm:max-w-[460px]">
          <DialogHeader>
            <DialogTitle>Save your recovery codes</DialogTitle>
            <DialogDescription>
              Each code works once, and gets you in if you lose your phone. This is the only time
              they are shown.
            </DialogDescription>
          </DialogHeader>

          <ul className="grid grid-cols-2 gap-2 rounded-lg border border-gray-200 bg-gray-50 p-4">
            {recoveryCodes.map((c) => (
              <li key={c} className="select-all text-center font-mono text-sm text-gray-800">
                {c}
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap justify-end gap-2 pt-1">
            <Button
              variant="ghost"
              icon={Copy}
              onClick={() => void copyText(recoveryCodes.join("\n"), "Recovery codes copied")}
            >
              Copy
            </Button>
            <Button variant="outline" icon={Download} onClick={downloadCodes}>
              Download
            </Button>
            <Button icon={Check} onClick={reset}>
              I've saved them
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* --------------------------------------------- manage / turn off */}
      <Dialog open={stage === "disable"} onOpenChange={(o) => (o ? null : reset())}>
        <DialogContent className="sm:max-w-[440px]">
          <DialogHeader>
            <DialogTitle>Manage two-step verification</DialogTitle>
            <DialogDescription>
              Confirm your password to generate new recovery codes or turn two-step verification
              off.
            </DialogDescription>
          </DialogHeader>

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-gray-600">Current password</span>
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError(null);
              }}
              className="h-9 w-full rounded-md border border-gray-300 bg-white px-3 text-sm outline-none transition-colors focus:border-brand focus:ring-2 focus:ring-brand/30"
            />
            {error ? <p className="mt-1.5 text-xs text-red-600">{error}</p> : null}
          </label>

          <div className="flex flex-wrap justify-between gap-2 pt-2">
            <Button variant="danger" disabled={busy} onClick={() => void disable()}>
              Turn off
            </Button>
            <div className="flex gap-2">
              <Button variant="outline" onClick={reset}>
                Cancel
              </Button>
              <Button disabled={busy} onClick={() => void regenerate()}>
                New recovery codes
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
