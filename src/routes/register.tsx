import { createFileRoute, Link } from "@tanstack/react-router";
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

function Register() {
  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start testing M-Pesa, Airtel Money and card payments in sandbox."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-emerald-400 hover:text-emerald-300">
            Sign in
          </Link>
        </>
      }
    >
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
        className="block h-11 rounded-full bg-emerald-500 text-center text-sm font-semibold leading-[2.75rem] text-white hover:bg-emerald-600"
      >
        Create account
      </Link>
    </AuthLayout>
  );
}
