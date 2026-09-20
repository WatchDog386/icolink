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
      footer={null}
    >
      <div className="grid grid-cols-2 gap-4">
        <TextField label="First name" placeholder="Grace" />
        <TextField label="Last name" placeholder="Wanjiru" />
      </div>
      <TextField label="Email address" type="email" placeholder="you@business.co.ke" />
      <label className="block">
        <span className="text-[13px] font-semibold text-white/90">
          What country is your business based in?
        </span>
        <select
          defaultValue="KE"
          className="mt-1.5 h-11 w-full rounded-2xl border border-white/20 bg-white px-4 text-[14px] text-[#011b33] outline-none transition-all focus:border-white/40 focus:ring-2 focus:ring-white/20"
        >
          <option value="KE">Kenya</option>
          <option value="UG">Uganda</option>
          <option value="TZ">Tanzania</option>
          <option value="RW">Rwanda</option>
          <option value="NG">Nigeria</option>
          <option value="GH">Ghana</option>
          <option value="ZA">South Africa</option>
          <option value="CI">Côte d&apos;Ivoire</option>
        </select>
      </label>
      <TextField
        label="Password"
        type="password"
        placeholder="••••••••"
        hint="Minimum 12 characters. Hashed with bcrypt on the server."
      />
      <p className="text-center text-[12px] leading-relaxed text-white/60">
        By clicking &ldquo;Create account&rdquo;, you agree to PesaFlow&apos;s Terms of
        Acceptable Use. Learn how we use and protect your data in our Privacy Policy.
      </p>
      <Link
        to="/success"
        className="block h-11 rounded-full bg-emerald-500 text-center text-sm font-semibold leading-[2.75rem] text-white hover:bg-emerald-600"
      >
        Create account
      </Link>
    </AuthLayout>
  );
}
