import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { AuthButton, AuthLayout, TextField } from "@/components/app/AuthLayout";
import { ApiError, authApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { toast } from "@/lib/actions";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Create your account — TrioPay" },
      {
        name: "description",
        content:
          "Create a free TrioPay sandbox account and start testing M-Pesa, Airtel Money and card payments.",
      },
      { property: "og:title", content: "Create your account — TrioPay" },
      {
        property: "og:description",
        content: "Free sandbox account for M-Pesa, Airtel Money and card payments.",
      },
    ],
  }),
  component: Register,
});

const COUNTRIES = [
  ["KE", "Kenya"],
  ["UG", "Uganda"],
  ["TZ", "Tanzania"],
  ["RW", "Rwanda"],
  ["NG", "Nigeria"],
  ["GH", "Ghana"],
  ["ZA", "South Africa"],
  ["CI", "Côte d'Ivoire"],
] as const;

function Register() {
  const navigate = useNavigate();
  const { signIn } = useAuth();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [country, setCountry] = useState("KE");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;

    // The API enforces 12 characters; say so before a round trip.
    if (password.length < 12) {
      setErrors({ password: "Use at least 12 characters." });
      return;
    }

    setErrors({});
    setBusy(true);
    try {
      const result = await authApi.register({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        email: email.trim(),
        password,
        country,
      });
      signIn(result.token, result.user);
      toast.success("Account created — welcome to TrioPay");
      void navigate({ to: "/dashboard" });
    } catch (err) {
      if (err instanceof ApiError && err.status === 422) {
        // Laravel returns { errors: { field: [messages] } }
        const body = err.body as { errors?: Record<string, string[]> } | null;
        const fieldErrors: Record<string, string> = {};
        for (const [field, messages] of Object.entries(body?.errors ?? {})) {
          if (messages[0]) fieldErrors[field] = messages[0];
        }
        setErrors(Object.keys(fieldErrors).length > 0 ? fieldErrors : { email: err.message });
      } else {
        toast.error(err instanceof ApiError ? err.message : "Could not create your account");
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start testing M-Pesa, Airtel Money and card payments in sandbox."
      backdrop={false}
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-brand-soft hover:text-white">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <TextField
            label="First name"
            name="first_name"
            autoComplete="given-name"
            required
            placeholder="Grace"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            {...(errors["first_name"] ? { error: errors["first_name"] } : {})}
          />
          <TextField
            label="Last name"
            name="last_name"
            autoComplete="family-name"
            required
            placeholder="Wanjiru"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            {...(errors["last_name"] ? { error: errors["last_name"] } : {})}
          />
        </div>

        <TextField
          label="Email address"
          type="email"
          name="email"
          autoComplete="email"
          required
          placeholder="you@business.co.ke"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          {...(errors["email"] ? { error: errors["email"] } : {})}
        />

        <label className="block" htmlFor="register-country">
          <span className="text-[15px] font-medium text-white">
            What country is your business based in?
          </span>
          {/* Matches TextField. Options get dark text because the open list is
              drawn by the OS on a light background. */}
          <select
            id="register-country"
            name="country"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className="mt-2 h-[44px] w-full rounded-lg border border-white/20 bg-transparent px-[12px] text-[16px] text-white outline-none transition-colors focus:border-brand focus:ring-2 focus:ring-brand/25 [&>option]:text-ink"
          >
            {COUNTRIES.map(([code, name]) => (
              <option key={code} value={code}>
                {name}
              </option>
            ))}
          </select>
        </label>

        <TextField
          label="Password"
          type="password"
          name="password"
          autoComplete="new-password"
          required
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          hint="Minimum 12 characters. Hashed with bcrypt on the server."
          {...(errors["password"] ? { error: errors["password"] } : {})}
        />

        <p className="text-center text-[13px] leading-relaxed text-white/60">
          By clicking &ldquo;Create account&rdquo;, you agree to TrioPay&apos;s Terms of Acceptable
          Use. Learn how we use and protect your data in our Privacy Policy.
        </p>

        <AuthButton type="submit" disabled={busy}>
          {busy ? "Creating your account…" : "Create account"}
        </AuthButton>
      </form>
    </AuthLayout>
  );
}
