import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

/**
 * Email capture used on the blog and the Decode Fintech page.
 *
 * There is no list to post to yet, so the form keeps the submitted address in
 * local state and swaps in the confirmation the reference shows. Wire the
 * handler up to a real endpoint before this ships to production.
 */
export function SubscribeForm({
  cta = "Subscribe",
  placeholder = "Enter your email address",
  dark = false,
  className,
}: {
  cta?: string;
  placeholder?: string;
  dark?: boolean;
  className?: string;
}) {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  if (sent) {
    return (
      <p
        className={cn("text-sm font-bold", dark ? "text-brand-soft" : "text-brand-ink", className)}
      >
        Thanks for subscribing — check your inbox to confirm.
      </p>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (email.trim()) setSent(true);
      }}
      className={cn("max-w-lg", className)}
    >
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={placeholder}
          aria-label="Email address"
          className={cn(
            "h-12 min-w-0 flex-1 rounded-full px-5 text-sm outline-none ring-1 transition",
            dark
              ? "bg-white/10 text-white ring-white/15 placeholder:text-white/40 focus:ring-2 focus:ring-brand-soft"
              : "bg-gray-900/[0.04] text-gray-900 ring-transparent placeholder:text-gray-400 focus:bg-white focus:ring-2 focus:ring-brand/40",
          )}
        />
        <button
          type="submit"
          className="h-12 shrink-0 rounded-full bg-brand px-7 text-sm font-bold text-white transition-colors hover:bg-brand-hover"
        >
          {cta}
        </button>
      </div>
      <p className={cn("mt-3 text-xs", dark ? "text-white/45" : "text-gray-500")}>
        You can unsubscribe at any time. Read our{" "}
        <Link
          to="/privacy"
          className={cn("font-semibold underline", dark ? "text-white/70" : "text-gray-700")}
        >
          Privacy Policy
        </Link>
        .
      </p>
    </form>
  );
}
