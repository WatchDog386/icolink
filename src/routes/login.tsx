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
          <Link to="/register" className="font-semibold text-emerald-400 hover:text-emerald-300">
            Create an account
          </Link>
        </>
      }
    >
      <TextField label="Work email" type="email" placeholder="you@business.co.ke" />
      <TextField label="Password" type="password" placeholder="••••••••" />
      <div className="flex items-center justify-between text-xs">
        <label className="inline-flex items-center gap-2 text-white/80">
          <input type="checkbox" className="size-4 rounded-lg border-white/30 bg-white/10 text-emerald-500 focus:ring-emerald-400" /> Keep me signed in
        </label>
        <Link to="/forgot-password" className="font-semibold text-emerald-400 hover:text-emerald-300">
          Forgot password?
        </Link>
      </div>
      <Link
        to="/dashboard"
        className="block h-11 rounded-full bg-emerald-500 text-center text-sm font-semibold leading-[2.75rem] text-white hover:bg-emerald-600"
      >
        Sign in
      </Link>
    </AuthLayout>
  );
}
