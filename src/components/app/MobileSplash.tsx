import { useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { LogoMark } from "@/components/app/Logo";
import { useAuth } from "@/lib/auth";

/** Phones only: below Tailwind's `md`. Tablets and desktops keep the homepage. */
export const MOBILE_QUERY = "(max-width: 767px)";

/** How long the logo shows before sign-in opens. */
const SPLASH_MS = 5000;

/**
 * The hand-over must not wait for the app. Through a port-forwarding tunnel
 * the dev server's ~300 modules can take a minute to arrive, and until they
 * do, React's timer below never starts — the splash just spins. This plain
 * script ships in the server-rendered HTML and leaves for sign-in (or the
 * dashboard, with a saved session) at the five-second mark regardless. When
 * the app is up first, its effect clears this timer and navigates itself.
 */
const SPLASH_FALLBACK = `(function () {
  if (!window.matchMedia(${JSON.stringify(MOBILE_QUERY)}).matches) return;
  window.__tpSplash = window.setTimeout(function () {
    if (location.pathname !== "/") return;
    var token = null;
    try { token = localStorage.getItem("pf-auth-token"); } catch (e) {}
    location.replace(token ? "/dashboard" : "/login");
  }, Math.max(0, ${SPLASH_MS} - performance.now()));
})();`;

/**
 * Phones don't get the marketing homepage. On a phone "/" is this splash (the
 * logo, centred on navy) and nothing else; after five seconds it opens
 * sign-in, or the dashboard when a session is saved.
 *
 * The marketing layout renders it in place of the homepage below `md` and
 * hides it from `md` up, in CSS, so the server-rendered page is already right
 * before the client knows the screen width. While it shows, the page is
 * pinned: no scrolling, no rubber-band bounce, nothing wider than the screen.
 */
export function MobileSplash() {
  const navigate = useNavigate();
  const { status, user } = useAuth();

  useEffect(() => {
    if (!window.matchMedia(MOBILE_QUERY).matches) return;
    const targets = [document.documentElement, document.body];
    const saved = targets.map((el) => el.getAttribute("style"));
    for (const el of targets) {
      el.style.overflow = "hidden";
      el.style.overscrollBehavior = "none";
      el.style.height = "100%";
    }
    return () => {
      targets.forEach((el, i) => {
        const style = saved[i];
        if (style === null || style === undefined) el.removeAttribute("style");
        else el.setAttribute("style", style);
      });
    };
  }, []);

  useEffect(() => {
    if (status === "loading" || !window.matchMedia(MOBILE_QUERY).matches) return;
    // Counted from when the page started loading, not from when the app took
    // over, so a slow connection doesn't add its load time on top of the five
    // seconds. performance.now() is milliseconds since navigation began.
    const remaining = Math.max(0, SPLASH_MS - performance.now());
    // The app made it in time, so it does the hand-over itself (client-side,
    // and admins straight to /admin); stand the inline fallback down.
    window.clearTimeout((window as { __tpSplash?: number }).__tpSplash);
    const timer = setTimeout(() => {
      // Replace, so Back from sign-in leaves rather than replaying the splash.
      const to =
        status === "authenticated" ? (user?.is_platform_admin ? "/admin" : "/dashboard") : "/login";
      void navigate({ to, replace: true });
    }, remaining);
    return () => clearTimeout(timer);
  }, [status, user, navigate]);

  return (
    <div
      aria-label="TrioPay"
      className="fixed inset-0 z-[1000] flex h-[100dvh] w-screen touch-none select-none flex-col items-center justify-center overflow-hidden overscroll-none bg-ink md:hidden"
    >
      <div className="mobile-splash-in flex flex-col items-center gap-4">
        <LogoMark className="h-24" />
        <span className="text-[32px] font-normal leading-none tracking-tight">
          <span className="text-white">Trio</span>
          <span className="text-brand-soft">Pay</span>
        </span>
      </div>
      <span className="absolute bottom-[max(env(safe-area-inset-bottom),40px)] h-6 w-6 animate-spin rounded-full border-2 border-white/15 border-t-brand" />
      {/* Runs as soon as the HTML arrives, before (and without) the app. */}
      <script dangerouslySetInnerHTML={{ __html: SPLASH_FALLBACK }} />
    </div>
  );
}
