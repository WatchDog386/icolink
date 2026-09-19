import { createFileRoute, Link } from "@tanstack/react-router";
import { AuthLayout, TextField } from "@/components/app/AuthLayout";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { title: "Reset your password — PesaFlow" },
      { name: "description", content: "Request a secure, expiring password reset link for your PesaFlow merchant account." },
      { property: "og:title", content: "Reset your password — PesaFlow" },
      { property: "og:description", content: "Request a secure password reset link." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ForgotPassword,
});

function ForgotPassword() {
  return (
    <AuthLayout
      title="Reset your password"
      subtitle="We'll email a signed link that expires in 60 minutes. Reset attempts are rate limited and audited."
      footer={
        <Link to="/login" className="font-semibold text-primary">
          Back to sign in
        </Link>
      }
    >
      <TextField label="Work email" type="email" placeholder="you@business.co.ke" />
      <button className="h-11 w-full rounded-lg bg-primary text-sm font-semibold text-primary-foreground">
        Send reset link
      </button>
    </AuthLayout>
  );
}
