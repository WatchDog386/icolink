import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { AuthButton, AuthLayout, TextField } from "@/components/app/AuthLayout";
import { ApiError, authApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { toast } from "@/lib/actions";
import { cn } from "@/lib/utils";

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

const BUSINESS_TYPES = [
  {
    id: "starter",
    title: "Starter Business",
    body: "I'm testing my ideas with real customers, and preparing to register my company",
  },
  {
    id: "registered",
    title: "Registered Business",
    body: "My business has the approval, documentation, and licences required to operate legally",
  },
] as const;

/** One row of the form: two fields side by side from sm up, stacked on phones. */
const pair = "grid gap-x-6 gap-y-4 sm:grid-cols-2";

function Register() {
  const navigate = useNavigate();
  const { signIn } = useAuth();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("KE");
  const [businessType, setBusinessType] = useState<"starter" | "registered">("starter");
  const [isDeveloper, setIsDeveloper] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;

    // Validate everything up front so one round trip cannot fail twice.
    const next: Record<string, string> = {};
    // `required` lets a name of only spaces through, which trims to nothing.
    if (!firstName.trim()) {
      next["first_name"] = "Enter your first name.";
    }
    if (!lastName.trim()) {
      next["last_name"] = "Enter your last name.";
    }
    // The business is named for itself, never after the person signing up.
    if (!businessName.trim()) {
      next["trading_name"] = "Enter your business name.";
    }
    // The API enforces 12 characters; say so before a round trip.
    if (password.length < 12) {
      next["password"] = "Use at least 12 characters.";
    }
    const normalizedPhone = phone.replace(/[\s\-()]/g, "");
    if (!phone.trim()) {
      next["phone"] = "Enter your phone number.";
    } else if (!/^\+?[0-9]{7,15}$/.test(normalizedPhone)) {
      next["phone"] = "Enter a valid phone number.";
    }
    if (isDeveloper === null) {
      next["is_developer"] = "Choose one.";
    }
    if (Object.keys(next).length > 0) {
      setErrors(next);
      return;
    }

    setErrors({});
    setBusy(true);
    try {
      const result = await authApi.register({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        trading_name: businessName.trim(),
        email: email.trim(),
        password,
        country,
        phone: normalizedPhone,
        business_type: businessType,
        // Null is rejected above, so this fallback never fires.
        is_developer: isDeveloper ?? false,
      });
      signIn(result.token, result.user);
      toast.success("Account created — complete your business details for review");
      void navigate({ to: "/dashboard/compliance" });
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
      wide
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-brand-soft hover:text-white">
            Sign in
          </Link>
        </>
      }
    >
      {/* Fields sit in pairs from sm up so the form runs wide rather than
          long. Names stay paired on phones too, as they always have. */}
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-2 gap-x-4 gap-y-4 sm:gap-x-6">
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

        <div className={pair}>
          <TextField
            label="Business name"
            name="trading_name"
            autoComplete="organization"
            required
            placeholder="Duka Fresh"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            {...(errors["trading_name"] ? { error: errors["trading_name"] } : {})}
          />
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
        </div>

        <div className={pair}>
          <TextField
            label="Phone number"
            type="tel"
            name="phone"
            autoComplete="tel"
            required
            placeholder="+254 712 345 678"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            {...(errors["phone"] ? { error: errors["phone"] } : {})}
          />
          <div>
            {/* Worded short to sit on one line beside "Phone number". */}
            <label htmlFor="register-country" className="text-[15px] font-medium text-white">
              Country your business is based in
            </label>
            {/* Matches TextField. Options get dark text because the open list is
                drawn by the OS on a light background. */}
            <select
              id="register-country"
              name="country"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className={cn(
                "mt-2 h-[44px] w-full rounded-xl border bg-white px-[12px] text-[16px] text-gray-900 outline-none transition-colors focus:ring-2",
                errors["country"]
                  ? "border-red-400 focus:border-red-500 focus:ring-red-500/20"
                  : "border-gray-300 focus:border-brand focus:ring-brand/20",
              )}
            >
              {COUNTRIES.map(([code, name]) => (
                <option key={code} value={code}>
                  {name}
                </option>
              ))}
            </select>
            {errors["country"] ? (
              <span className="mt-1.5 block text-[13px] text-red-300">{errors["country"]}</span>
            ) : null}
          </div>
        </div>

        <div className={pair}>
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
          <div>
            <span className="text-[15px] font-medium text-white" id="register-developer">
              Are you a software developer?
            </span>
            <div
              role="radiogroup"
              aria-labelledby="register-developer"
              className="mt-2 grid grid-cols-2 gap-3"
            >
              {[
                { label: "Yes, I am", value: true },
                { label: "No, I'm not", value: false },
              ].map((o) => {
                const selected = isDeveloper === o.value;
                return (
                  <button
                    key={o.label}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setIsDeveloper(o.value)}
                    className={
                      selected
                        ? "h-[44px] rounded-xl border-2 border-brand bg-brand/10 text-[15px] font-medium text-white transition-colors"
                        : "h-[44px] rounded-xl border border-white/20 text-[15px] font-medium text-white/70 transition-colors hover:border-white/35 hover:bg-white/5 hover:text-white"
                    }
                  >
                    {o.label}
                  </button>
                );
              })}
            </div>
            {errors["is_developer"] ? (
              <span className="mt-1.5 block text-[13px] text-red-300">
                {errors["is_developer"]}
              </span>
            ) : null}
          </div>
        </div>

        <div>
          <span className="text-[15px] font-medium text-white" id="register-business-type">
            What type of business do you own?
          </span>
          <div
            role="radiogroup"
            aria-labelledby="register-business-type"
            className="mt-2 grid grid-cols-2 gap-3"
          >
            {BUSINESS_TYPES.map((b) => {
              const selected = businessType === b.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setBusinessType(b.id)}
                  className={
                    selected
                      ? "rounded-xl border-2 border-brand bg-brand/10 p-3 text-left transition-colors"
                      : "rounded-xl border border-white/20 p-3 text-left transition-colors hover:border-white/35 hover:bg-white/5"
                  }
                >
                  <span className="block text-[14px] font-semibold text-white">{b.title}</span>
                  <span className="mt-1 block text-[12px] leading-relaxed text-white/60">
                    {b.body}
                  </span>
                </button>
              );
            })}
          </div>
          {errors["business_type"] ? (
            <span className="mt-1.5 block text-[13px] text-red-300">{errors["business_type"]}</span>
          ) : null}
        </div>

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
