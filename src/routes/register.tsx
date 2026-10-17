import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import {
  AuthButton,
  AuthLayout,
  FieldNote,
  GoogleBlock,
  TextField,
} from "@/components/app/AuthLayout";
import { authInput, authLabel } from "@/components/app/authStyles";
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

/** One row of the form: stacked on phones, two a row from sm, three from lg. */
const trio = "grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3";

/** A pill in a two-way choice: hairline when off, terracotta when on. */
function Choice({
  selected,
  onSelect,
  children,
  className,
}: {
  selected: boolean;
  onSelect: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={cn(
        "border text-left transition-colors",
        selected
          ? "border-fx-green bg-fx-green/15 text-white"
          : "border-white/20 text-white/70 hover:border-white/40 hover:text-white",
        className,
      )}
    >
      {children}
    </button>
  );
}

/** Sign-up on the shared split-card auth layout (AuthLayout.tsx), with the
    form column widened so fields sit in pairs. */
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
      title="Sign up"
      subtitle="Start testing M-Pesa, Airtel Money and card payments in sandbox."
      wide
      footer={
        <>
          Already have an account?{" "}
          <Link
            to="/login"
            className="ml-1 font-semibold uppercase tracking-[0.12em] text-fx-green hover:text-white"
          >
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-6">
        {/* Names stay paired on phones too, as they always have; from lg the
            spread panel has room for three fields a row. */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-6 sm:gap-x-8 lg:grid-cols-3">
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
          <div className="col-span-2 lg:col-span-1">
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
          </div>
        </div>

        <div className={trio}>
          <TextField
            label="Email"
            type="email"
            name="email"
            autoComplete="email"
            required
            placeholder="you@business.co.ke"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            {...(errors["email"] ? { error: errors["email"] } : {})}
          />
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
            <label htmlFor="register-country" className={authLabel}>
              Country
            </label>
            {/* Options get dark text because the open list is drawn by
                the OS on a light background. */}
            <select
              id="register-country"
              name="country"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className={cn(authInput(errors["country"]), "mt-1 [&>option]:text-gray-900")}
            >
              {COUNTRIES.map(([code, name]) => (
                <option key={code} value={code}>
                  {name}
                </option>
              ))}
            </select>
            <FieldNote error={errors["country"]} />
          </div>
        </div>

        <div className="grid gap-x-8 gap-y-6 lg:grid-cols-2">
          <TextField
            label="Password"
            type="password"
            name="password"
            autoComplete="new-password"
            required
            placeholder="••••••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            hint="Minimum 12 characters. Hashed with bcrypt on the server."
            {...(errors["password"] ? { error: errors["password"] } : {})}
          />

          <div>
            <span className={authLabel} id="register-developer">
              Are you a software developer?
            </span>
            <div
              role="radiogroup"
              aria-labelledby="register-developer"
              className="mt-2.5 grid grid-cols-2 gap-3"
            >
              {[
                { label: "Yes, I am", value: true },
                { label: "No, I'm not", value: false },
              ].map((o) => (
                <Choice
                  key={o.label}
                  selected={isDeveloper === o.value}
                  onSelect={() => setIsDeveloper(o.value)}
                  className="h-[40px] rounded-full text-center text-[14px] font-medium"
                >
                  {o.label}
                </Choice>
              ))}
            </div>
            <FieldNote error={errors["is_developer"]} />
          </div>
        </div>

        <div>
          <span className={authLabel} id="register-business-type">
            What type of business do you own?
          </span>
          <div
            role="radiogroup"
            aria-labelledby="register-business-type"
            className="mt-2.5 grid grid-cols-2 gap-3"
          >
            {BUSINESS_TYPES.map((b) => (
              <Choice
                key={b.id}
                selected={businessType === b.id}
                onSelect={() => setBusinessType(b.id)}
                className="p-3"
              >
                <span className="block text-[14px] font-semibold text-white">{b.title}</span>
                <span className="mt-1 block text-[12px] leading-relaxed text-white/55">
                  {b.body}
                </span>
              </Choice>
            ))}
          </div>
          <FieldNote error={errors["business_type"]} />
        </div>

        <p className="text-center text-[12px] leading-relaxed text-white/50">
          By clicking &ldquo;Create account&rdquo;, you agree to TrioPay&apos;s Terms of Acceptable
          Use. Learn how we use and protect your data in our Privacy Policy.
        </p>

        <AuthButton type="submit" disabled={busy}>
          {busy ? "Creating account…" : "Create account"}
        </AuthButton>
      </form>

      <GoogleBlock
        onClick={() =>
          toast.info("Google sign-up is coming soon. For now, sign up with your email.")
        }
      />
    </AuthLayout>
  );
}
