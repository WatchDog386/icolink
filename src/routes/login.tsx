import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AuthButton, AuthLayout, GoogleBlock, TextField } from "@/components/app/AuthLayout";
import { authRaised } from "@/components/app/authStyles";
import { OtpInput } from "@/components/app/OtpInput";
import { ApiError, authApi, type BusinessChoice } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { toast } from "@/lib/actions";
import { cn } from "@/lib/utils";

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

  /**
   * False in the server-rendered page until the app takes over. On a slow
   * link (a phone on a forwarded dev port) that can take a while, and anything
   * typed before then would be wiped, so the fields stay read-only meanwhile.
   */
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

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
        title="Two-step sign in"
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
            className="uppercase tracking-[0.12em] text-white/60 hover:text-white"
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
              className={cn(
                "h-[46px] w-full truncate rounded-xl px-[14px] text-[15px] font-medium disabled:cursor-not-allowed disabled:opacity-50",
                authRaised,
              )}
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
      title="Sign in"
      tagline="Welcome back!"
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link
            to="/register"
            className="ml-1 font-semibold uppercase tracking-[0.12em] text-fx-green hover:text-white"
          >
            Sign up
          </Link>
        </>
      }
    >
      <form onSubmit={submitCredentials} className="space-y-6">
        <TextField
          label="Email address"
          type="email"
          name="email"
          autoComplete="email"
          required
          placeholder="you@business.co.ke"
          readOnly={!ready}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <TextField
          label="Password"
          labelAction={
            <Link
              to="/forgot-password"
              className="text-[12px] text-brand-soft underline-offset-2 hover:text-white hover:underline"
            >
              Forgot password?
            </Link>
          }
          type="password"
          name="password"
          autoComplete="current-password"
          required
          placeholder="••••••••••••"
          readOnly={!ready}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          {...(error ? { error } : {})}
        />
        {/* As on Paystack, the button wakes up once both fields have something in them. */}
        <div className="pt-2">
          <AuthButton type="submit" disabled={busy || !email.trim() || !password}>
            {!ready ? "Loading…" : busy ? "Signing in…" : "Sign in"}
          </AuthButton>
        </div>
      </form>

      {/* Phones sign in with email only, so Google hides below `md`. */}
      <GoogleBlock
        className="max-md:hidden"
        onClick={() =>
          toast.info("Google sign-in is coming soon. For now, continue with your email.")
        }
      />
    </AuthLayout>
  );
}
