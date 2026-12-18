import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { PageHero } from "@/components/app/marketing/PageHero";

export const Route = createFileRoute("/_marketing/coming-soon")({
  head: () => ({
    meta: [
      { title: "ICOLINK in your area — get notified" },
      {
        name: "description",
        content:
          "ICOLINK isn't available in your area yet. Leave your email and we'll let you know when our internet and CCTV services launch there.",
      },
    ],
  }),
  component: ComingSoonPage,
});

const fieldCls =
  "mt-2 h-12 w-full rounded-xl bg-mist px-4 text-sm text-gray-900 outline-none ring-1 ring-gray-900/[0.06] transition-shadow placeholder:text-gray-400 focus:bg-white focus:ring-2 focus:ring-brand";

/**
 * Where "Other" in the header's country picker lands: we are not live in the
 * visitor's market, so we ask where they are and how to reach them.
 *
 * Like the newsletter form, there is no list to post to yet, so the sign-up is
 * kept in local state. Wire `submit` up to a real endpoint before this ships.
 */
function ComingSoonPage() {
  const [country, setCountry] = useState("");
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (country.trim() && email.trim()) setSent(true);
  };

  return (
    <PageHero
      eyebrow="Coming soon"
      title="ICOLINK isn't in your area"
      highlight="yet"
      description="We're expanding across Kenya, with internet and CCTV services already available in Nyahururu, Maralal, Ol Kalou and Ma4. Tell us where you are and we'll email you the day we reach you."
    >
      {sent ? (
        <div className="mt-10 max-w-lg rounded-2xl bg-mist p-6 sm:p-8" role="status">
          <p className="text-base font-bold text-gray-900">You&apos;re on the list</p>
          <p className="mt-2 text-sm leading-relaxed text-fx-navy">
            We&apos;ll email <span className="font-bold text-gray-900">{email.trim()}</span> as soon
            as ICOLINK is available in {country.trim()}.
          </p>
          <Link to="/" className="mt-6 inline-block text-sm font-bold text-brand-ink">
            Back to the homepage
          </Link>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-10 max-w-lg">
          <label className="block">
            <span className="text-sm font-bold text-gray-900">
              Your town or area <span className="text-red-500">*</span>
            </span>
            <input
              required
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              autoComplete="address-level2"
              placeholder="e.g. Nyeri"
              className={fieldCls}
            />
          </label>

          <label className="mt-5 block">
            <span className="text-sm font-bold text-gray-900">
              Your email <span className="text-red-500">*</span>
            </span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              placeholder="you@example.com"
              className={fieldCls}
            />
          </label>

          <button
            type="submit"
            className="mt-7 h-12 w-full rounded-xl bg-brand text-sm font-bold text-white transition-colors hover:bg-brand-hover"
          >
            Notify me
          </button>
          <p className="mt-3 text-xs text-gray-500">
            We&apos;ll only use your email to tell you when ICOLINK is available in your area. Read
            our{" "}
            <Link to="/privacy" className="font-semibold text-gray-700 underline">
              Privacy Policy
            </Link>
            .
          </p>
        </form>
      )}
    </PageHero>
  );
}
