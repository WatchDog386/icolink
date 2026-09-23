import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/login-success")({
  head: () => ({
    meta: [{ title: "Signed in — TrioPay" }, { name: "robots", content: "noindex" }],
  }),
  component: LoginSuccess,
});

/** How long the confirmation is held before the dashboard opens. */
const HOLD_MS = 1600;

/**
 * The hand-drawn tick: an open circle with a bold check sweeping out past it.
 * Two arcs rather than one, so the ring carries the gap the check passes
 * through.
 */
function SuccessCheck({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" fill="none" className={className} aria-hidden>
      <g stroke="currentColor" strokeLinecap="round" strokeWidth={7}>
        <path d="M79 29 A 40 40 0 1 0 77 96" />
        <path d="M95 54 A 40 40 0 0 1 84 90" />
      </g>
      <path
        d="M28 62 L52 88 L114 8"
        stroke="currentColor"
        strokeWidth={13}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

/**
 * The beat between signing in and the dashboard.
 *
 * The timer is armed once, on mount, with no changing dependencies — an
 * earlier version passed a fresh callback on every render, which restarted
 * the countdown each time and could leave the page sitting there forever.
 * The link below is not decoration either: if the timer is ever throttled,
 * as background tabs do, it is the way out.
 */
function LoginSuccess() {
  const navigate = useNavigate();
  const { user, status } = useAuth();

  // Operators land in the console; everyone else in their own dashboard.
  // Held in a ref so the timer below is armed once and never restarted.
  const go = useRef<() => void>(() => {});
  go.current = () => {
    void navigate({ to: user?.is_platform_admin ? "/admin" : "/dashboard", replace: true });
  };

  useEffect(() => {
    const id = setTimeout(() => go.current(), HOLD_MS);
    return () => clearTimeout(id);
  }, []);

  // Landed here without a session (a stale tab, a shared link): send them back
  // to sign in rather than showing a confirmation that is not true.
  useEffect(() => {
    if (status === "anonymous") void navigate({ to: "/login", replace: true });
  }, [status, navigate]);

  const firstName = user?.name?.split(" ")[0] ?? "";

  return (
    <main className="grid min-h-screen place-items-center bg-white px-4">
      <div className="success-pop w-full max-w-[460px] text-center">
        <style>{`
          @keyframes pf-loading-bounce {
            0%, 80%, 100% { transform: translateY(0); opacity: 0.45; }
            40% { transform: translateY(-8px); opacity: 1; }
          }
        `}</style>
        <SuccessCheck className="mx-auto size-28 text-brand" />
        <h1 className="mt-8 text-[28px] font-bold leading-[1.2] text-ink">Login successful</h1>
        <p className="mt-4 text-[17px] leading-[26px] text-gray-600">
          {firstName ? `Welcome back, ${firstName}. ` : ""}Taking you to your dashboard…
        </p>
        <div className="mt-6 flex items-center justify-center gap-2" aria-hidden>
          {["#ff5f57", "#febc2e", "#28c840"].map((color, i) => (
            <span
              key={color}
              className="size-2.5 rounded-full"
              style={{
                backgroundColor: color,
                animation: "pf-loading-bounce 1.2s ease-in-out infinite",
                animationDelay: `${i * 0.15}s`,
              }}
            />
          ))}
        </div>
      </div>
    </main>
  );
}
