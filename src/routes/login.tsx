import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AuthButton, AuthLayout, TextField } from "@/components/app/AuthLayout";
import { OtpInput } from "@/components/app/OtpInput";
import { ApiError, authApi, type BusinessChoice } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { toast } from "@/lib/actions";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — TrioPay" },
      {
        name: "description",
        content:
          "Sign in to your TrioPay merchant dashboard to manage payments, payouts and API keys.",
      },
      { property: "og:title", content: "Sign in — TrioPay" },
      { property: "og:description", content: "Sign in to your TrioPay merchant dashboard." },
    ],
  }),
  component: Login,
});

/** How long the server keeps a half-finished sign-in alive (seconds). */
const CHALLENGE_FALLBACK_TTL = 300;

/** Where the last chosen business for an email is remembered, to skip the chooser. */
const businessKey = (loginEmail: string) => `pf-business:${loginEmail.trim().toLowerCase()}`;

function readBusinessHint(loginEmail: string): string | null {
  try {
    return localStorage.getItem(businessKey(loginEmail));
  } catch {
    return null;
  }
}

function Login() {
  const navigate = useNavigate();
  const { signIn, status, user } = useAuth();

  const [step, setStep] = useState<"credentials" | "two-factor">("credentials");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** Set when the address owns several businesses and must pick one. */
  const [choices, setChoices] = useState<BusinessChoice[] | null>(null);

  // Second-factor state
  const [challenge, setChallenge] = useState("");
  const [code, setCode] = useState("");
  const [useRecovery, setUseRecovery] = useState(false);
  const [recoveryCode, setRecoveryCode] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(CHALLENGE_FALLBACK_TTL);

  /** True once sign-in has landed and we are on our way to the confirmation. */
  const [leaving, setLeaving] = useState(false);

  // Already signed in? Don't make them do it again. Signing in *here* sets
  // `leaving` first, so this does not race the confirmation page.
  useEffect(() => {
    if (status === "authenticated" && !leaving) {
      void navigate({ to: user?.is_platform_admin ? "/admin" : "/dashboard" });
    }
  }, [status, leaving, user, navigate]);

  // The challenge expires server-side; count it down so the user is told why
  // rather than just being rejected.
  useEffect(() => {
    if (step !== "two-factor") return;
    if (secondsLeft <= 0) return;
    const id = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [step, secondsLeft]);

  const attempt = async (loginEmail: string, loginPassword: string, merchant_id?: string) => {
    setError(null);
    setBusy(true);

    try {
      const result = await authApi.login(loginEmail.trim(), loginPassword, merchant_id);

      if (result.two_factor_required) {
        setChallenge(result.challenge);
        setSecondsLeft(result.expires_in || CHALLENGE_FALLBACK_TTL);
        setStep("two-factor");
        return;
      }

      try {
        if (result.user.merchant?.id) {
          localStorage.setItem(businessKey(loginEmail), result.user.merchant.id);
        }
      } catch {
        /* private mode — the choice simply will not be remembered */
      }

      setLeaving(true);
      signIn(result.token, result.user);
      void navigate({ to: "/login-success", replace: true });
      return;
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        const body = err.body as { businesses?: BusinessChoice[] } | null;
        setChoices(body?.businesses ?? []);
        return;
      }
      setError(err instanceof ApiError ? err.message : "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  };

  const submitCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const hint = readBusinessHint(email);
    void attempt(email, password, hint ?? undefined);
  };

  const submitSecondFactor = async (submitted?: string) => {
    if (busy) return;
    const otp = submitted ?? code;

    if (!useRecovery && otp.length !== 6) {
      setError("Enter all six digits.");
      return;
    }
    if (useRecovery && recoveryCode.trim() === "") {
      setError("Enter one of your recovery codes.");
      return;
    }

    setError(null);
    setBusy(true);

    try {
      const result = await authApi.verifyTwoFactor(
        challenge,
        useRecovery ? { recovery_code: recoveryCode.trim() } : { code: otp },
      );

      setLeaving(true);
      signIn(result.token, result.user);

      if (result.used_recovery_code) {
        toast.warning(
          `Recovery code used — ${result.recovery_codes_remaining} left. Generate a new set in Settings.`,
        );
      }
      void navigate({ to: "/login-success", replace: true });
      return;
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Something went wrong. Try again.";
      setError(message);
      setCode("");

      // 410 = challenge expired or spent, 429 = out of attempts. Either way
      // the challenge is dead, so send them back rather than let them keep
      // typing into a token that can never succeed.
      if (err instanceof ApiError && (err.status === 410 || err.status === 429)) {
        setStep("credentials");
        setPassword("");
        setChallenge("");
      }
    } finally {
      setBusy(false);
    }
  };

  /* ------------------------------------------------------ second factor */

  if (step === "two-factor") {
    const expired = secondsLeft <= 0;
    // As on Paystack, the button only wakes up once there is a full code.
    const incomplete = useRecovery ? recoveryCode.trim() === "" : code.length !== 6;

    // Laid out like dashboard.paystack.com/v2/mfa: heading, one instruction,
    // six boxes, "Sign in", then "Sign in another way" for a recovery code.
    return (
      <AuthLayout
        title="Sign in to your account"
        backdrop={false}
        subtitle={
          useRecovery
            ? "Enter one of the recovery codes you saved when you turned on two-step verification."
            : "Enter the 6-digit verification code generated by your authenticator app."
        }
        footer={
          <button
            onClick={() => {
              setStep("credentials");
              setPassword("");
              setCode("");
              setError(null);
            }}
            className="text-white/60 hover:text-white"
          >
            Back to sign in
          </button>
        }
      >
        {useRecovery ? (
          <TextField
            label="Recovery code"
            placeholder="a1b2c-d3e4f"
            autoComplete="one-time-code"
            value={recoveryCode}
            onChange={(e) => setRecoveryCode(e.target.value)}
            {...(error ? { error } : {})}
          />
        ) : (
          <div className="pb-5">
            <OtpInput
              tone="dark"
              autoFocus
              value={code}
              onChange={(v) => {
                setCode(v);
                if (error) setError(null);
              }}
              onComplete={(v) => void submitSecondFactor(v)}
              disabled={busy || expired}
              invalid={Boolean(error)}
            />
            {/* Quiet unless there is something to say — Paystack shows no
                timer, but an expired challenge still needs explaining. */}
            {error ? (
              <p className="mt-3 text-center text-[13px] text-red-300">{error}</p>
            ) : expired ? (
              <p className="mt-3 text-center text-[13px] text-white/60">
                This sign-in attempt expired. Go back and sign in again.
              </p>
            ) : null}
          </div>
        )}

        <AuthButton
          onClick={() => void submitSecondFactor()}
          disabled={busy || expired || incomplete}
        >
          {busy ? "Signing in…" : "Sign in"}
        </AuthButton>

        <button
          onClick={() => {
            setUseRecovery((r) => !r);
            setError(null);
            setCode("");
            setRecoveryCode("");
          }}
          className="block w-full text-center text-[15px] font-medium text-brand-soft hover:text-white"
        >
          {useRecovery ? "Use your authenticator app instead" : "Sign in another way"}
        </button>
      </AuthLayout>
    );
  }

  /* ------------------------------------------------- business chooser */

  if (choices) {
    return (
      <AuthLayout
        title="Choose a business"
        tagline="Welcome back!"
        backdrop={false}
        footer={
          <button
            onClick={() => {
              setChoices(null);
              setError(null);
            }}
            className="text-white/60 hover:text-white"
          >
            Use a different email
          </button>
        }
      >
        <div className="space-y-3">
          {choices.map((b) => (
            <button
              key={b.merchant_id ?? b.trading_name}
              type="button"
              disabled={!b.merchant_id || busy}
              onClick={() => void attempt(email, password, b.merchant_id ?? undefined)}
              className="h-[44px] w-full truncate rounded-xl border border-white/20 px-[14px] text-[15px] font-medium text-white transition-colors hover:border-white/35 hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {b.trading_name}
            </button>
          ))}
        </div>
      </AuthLayout>
    );
  }

  /* --------------------------------------------------------- credentials */

  return (
    <AuthLayout
      title="Modern payments for Kenya."
      tagline="Welcome back!"
      backdrop={false}
      footer={null}
    >
      {/* The backend has no Google OAuth support yet, so the button says so
          instead of failing silently; wire it to the OAuth flow once it does. */}
      <button
        type="button"
        onClick={() =>
          toast.info("Google sign-in is coming soon. For now, continue with your email.")
        }
        className="flex h-[44px] w-full items-center justify-center gap-2.5 rounded-xl border border-white/20 text-[15px] font-medium text-white transition-colors hover:border-white/35 hover:bg-white/5"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
          <path
            fill="#4285F4"
            d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
          />
          <path
            fill="#FBBC05"
            d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75z"
          />
        </svg>
        Continue with Google
      </button>
      <div className="flex items-center gap-3 text-[13px] font-medium text-white/50" aria-hidden>
        <span className="h-px flex-1 bg-white/15" />
        OR
        <span className="h-px flex-1 bg-white/15" />
      </div>

      <form onSubmit={submitCredentials} className="space-y-5">
        <TextField
          label="Email address"
          type="email"
          name="email"
          autoComplete="email"
          required
          placeholder="you@business.co.ke"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <TextField
          label="Password"
          labelAction={
            <Link
              to="/forgot-password"
              className="text-[15px] text-brand-soft underline underline-offset-2 hover:text-white"
            >
              Forgot password?
            </Link>
          }
          type="password"
          name="password"
          autoComplete="current-password"
          required
          placeholder="••••••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          {...(error ? { error } : {})}
        />
        {/* As on Paystack, the button wakes up once both fields have something in them. */}
        <div className="pt-3">
          <AuthButton type="submit" disabled={busy || !email.trim() || !password}>
            {busy ? "Signing in…" : "continue with email"}
          </AuthButton>
        </div>
      </form>
    </AuthLayout>
  );
}
