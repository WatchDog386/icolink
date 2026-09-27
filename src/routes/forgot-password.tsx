import { createFileRoute, Link } from "@tanstack/react-router";
import { AuthButton, AuthLayout, TextField } from "@/components/app/AuthLayout";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { title: "Reset your password — TrioPay" },
      {
        name: "description",
        content:
          "Request a secure, expiring password reset link for your TrioPay merchant account.",
      },
      { property: "og:title", content: "Reset your password — TrioPay" },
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
      backdrop={false}
      footer={
        <Link to="/login" className="font-semibold text-brand-soft hover:text-white">
          Back to sign in
        </Link>
      }
    >
      <TextField label="Email address" type="email" placeholder="you@business.co.ke" />
      <AuthButton>Send reset link</AuthButton>
    </AuthLayout>
  );
}
