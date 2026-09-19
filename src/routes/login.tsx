import { createFileRoute, Link } from "@tanstack/react-router";
import { AuthLayout, TextField } from "@/components/app/AuthLayout";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — PesaFlow" },
      { name: "description", content: "Sign in to your PesaFlow merchant dashboard to manage payments, payouts and API keys." },
      { property: "og:title", content: "Sign in — PesaFlow" },
      { property: "og:description", content: "Sign in to your PesaFlow merchant dashboard." },
    ],
  }),
  component: Login,
});

function Login() {
  return (
    <AuthLayout
      title="Sign in"
      subtitle="Sessions are issued by Laravel Sanctum with rate limiting and login audit logs."
      footer={
        <>
          New to PesaFlow?{" "}
          <Link to="/register" className="font-semibold text-primary">
            Create an account
          </Link>
        </>
      }
    >
      <TextField label="Work email" type="email" placeholder="you@business.co.ke" />
      <TextField label="Password" type="password" placeholder="••••••••" />
      <div className="flex items-center justify-between text-xs">
        <label className="inline-flex items-center gap-2 text-muted-foreground">
          <input type="checkbox" className="size-3.5 rounded border-input" /> Keep me signed in
        </label>
        <Link to="/forgot-password" className="font-semibold text-primary">
          Forgot password?
        </Link>
      </div>
      <Link
        to="/dashboard"
        className="block h-11 rounded-lg bg-primary text-center text-sm font-semibold leading-[2.75rem] text-primary-foreground"
      >
        Sign in
      </Link>
      <p className="text-center text-[11px] text-muted-foreground">
        Two-factor authentication is enforced for admin and payout-approver roles.
      </p>
    </AuthLayout>
  );
}
