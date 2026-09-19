import { createFileRoute, Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { AuthLayout, TextField } from "@/components/app/AuthLayout";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Create a merchant account — PesaFlow" },
      { name: "description", content: "Register your business, verify your email and start testing M-Pesa, Airtel Money and card payments in sandbox." },
      { property: "og:title", content: "Create a merchant account — PesaFlow" },
      { property: "og:description", content: "Register your business and start in sandbox today." },
    ],
  }),
  component: Register,
});

const steps = ["Account", "Business", "KYC", "Review", "Go live"];

function Register() {
  return (
    <AuthLayout
      title="Create your account"
      subtitle="Step 1 of 5 — you'll add business and KYC details after verifying your email."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-primary">
            Sign in
          </Link>
        </>
      }
    >
      <ol className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide">
        {steps.map((s, i) => (
          <li key={s} className="flex flex-1 items-center gap-1.5">
            <span
              className={
                i === 0
                  ? "grid size-5 place-items-center rounded-full bg-primary text-primary-foreground"
                  : "grid size-5 place-items-center rounded-full border border-border text-muted-foreground"
              }
            >
              {i === 0 ? <Check className="size-3" /> : i + 1}
            </span>
            <span className={i === 0 ? "text-foreground" : "text-muted-foreground"}>{s}</span>
          </li>
        ))}
      </ol>

      <TextField label="Full name" placeholder="Grace Wanjiru" />
      <TextField label="Work email" type="email" placeholder="you@business.co.ke" />
      <TextField label="Business name" placeholder="Duka Fresh Ltd" />
      <TextField
        label="Password"
        type="password"
        placeholder="••••••••"
        hint="Minimum 12 characters. Hashed with bcrypt on the server."
      />
      <Link
        to="/dashboard"
        className="block h-11 rounded-lg bg-primary text-center text-sm font-semibold leading-[2.75rem] text-primary-foreground"
      >
        Create account
      </Link>
      <p className="text-center text-[11px] text-muted-foreground">
        Sandbox access is immediate. Live keys are issued after compliance review.
      </p>
    </AuthLayout>
  );
}
