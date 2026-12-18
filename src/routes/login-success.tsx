import { createFileRoute, useNavigate, useRouter } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/login-success")({
  head: () => ({
    meta: [{ title: "Signing in — ICOLINK" }, { name: "robots", content: "noindex" }],
  }),
  component: LoginSuccess,
});

/** The least time the loader shows, so it reads as a beat, not a flicker. */
const MIN_MS = 700;
/** Open the dashboard by now even if preloading it has stalled. */
const MAX_MS = 4000;

/**
 * The beat between signing in and the dashboard, after the KUCCPS student
 * portal's preloader: a white screen with one thin ring spinning in the
 * middle, its left and right quarters clear (the "speeding wheel").
 *
 * Meanwhile the destination's code and data are preloaded, and it opens as
 * soon as they're in and MIN_MS has passed, or at MAX_MS regardless. The
 * timers are armed once, on mount, with the destination read through a ref,
 * so re-renders as the session settles can't restart them.
 */
function LoginSuccess() {
  const navigate = useNavigate();
  const router = useRouter();
  const { user, status } = useAuth();

  // Operators land in the console; everyone else in their own dashboard.
  const dest = useRef<"/admin" | "/dashboard">("/dashboard");
  dest.current = user?.is_platform_admin ? "/admin" : "/dashboard";

  useEffect(() => {
    let done = false;
    const go = () => {
      if (done) return;
      done = true;
      void navigate({ to: dest.current, replace: true });
    };
    const started = Date.now();
    void router
      .preloadRoute({ to: dest.current })
      .catch(() => undefined)
      .then(() => {
        setTimeout(go, Math.max(0, MIN_MS - (Date.now() - started)));
      });
    const cap = setTimeout(go, MAX_MS);
    return () => {
      done = true;
      clearTimeout(cap);
    };
  }, [navigate, router]);

  // Landed here without a session (a stale tab, a shared link): back to sign in.
  useEffect(() => {
    if (status === "anonymous") void navigate({ to: "/login", replace: true });
  }, [status, navigate]);

  return (
    <main className="fixed inset-0 z-[99999] bg-white" role="status" aria-live="polite">
      <style>{`
        @keyframes tp-speeding-wheel { to { transform: rotate(360deg); } }
        @media (prefers-reduced-motion: reduce) {
          .tp-speeding-wheel { animation-duration: 2.4s !important; }
        }
      `}</style>
      <span
        className="tp-speeding-wheel absolute left-[calc(50%-24.5px)] top-[calc(50%-24.5px)] block size-[49px] rounded-full border-[3px] border-brand border-x-transparent"
        style={{ animation: "tp-speeding-wheel 575ms linear infinite" }}
        aria-hidden
      />
      <span className="sr-only">Signing you in…</span>
    </main>
  );
}
