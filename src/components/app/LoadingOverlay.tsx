import { useIsFetching } from "@tanstack/react-query";
import { useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/*
 * Loading indicators. The spinner follows dashboard.paystack.com's: a thin
 * ring with one gap, turning every 0.6s, centred where the content will
 * appear, and held back 200ms so a fast response never flashes it.
 */

/** The small pill shown briefly on marketing-site navigation. */
export function LoadingOverlay() {
  return (
    <main className="fixed top-4 right-4 z-50 flex items-center gap-2.5 rounded-full bg-white/80 backdrop-blur-sm px-5 py-3 shadow-lg">
      <span
        aria-hidden
        className="size-5 animate-spin rounded-full border-[3px] border-brand/15 border-t-brand"
      />
      <span className="text-[13px] font-medium tracking-wide text-gray-700">Loading…</span>
    </main>
  );
}

/** The ring on its own, in brand green. */
export function Spinner({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "block size-[36px] animate-spin rounded-full border-[3px] border-brand border-t-transparent",
        className,
      )}
      style={{ animationDuration: "0.6s" }}
    />
  );
}

/** True once `on` has held for `ms`, and false again as soon as it drops. */
function useDelayed(on: boolean, ms = 200) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (!on) {
      setShown(false);
      return undefined;
    }
    const timer = window.setTimeout(() => setShown(true), ms);
    return () => window.clearTimeout(timer);
  }, [on, ms]);
  return shown;
}

/**
 * Full-screen spinner for the session check that runs before a signed-in area
 * renders anything. `className` sets the background to the area's canvas.
 */
export function ScreenLoader({ className }: { className?: string }) {
  const shown = useDelayed(true);
  if (!shown) return null;
  return (
    <div
      role="status"
      className={cn("fixed inset-0 z-50 grid place-items-center bg-dash-canvas", className)}
    >
      <Spinner />
      <span className="sr-only">Loading…</span>
    </div>
  );
}

/**
 * Whether the current page is still fetching the data it opened with. A page
 * opens on mount and on every change of path, and has loaded once the queries
 * it starts have settled. Queries that start after that (a search, the next
 * page of a table, a drawer's detail) load in place and never bring the
 * loader back, and a background refetch never counts: it only looks at
 * queries that have no data yet.
 */
function usePageLoading() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const pending = useIsFetching({ predicate: (q) => q.state.status === "pending" }) > 0;
  const [opening, setOpening] = useState(true);
  const page = useRef({ path: "", started: false });

  useEffect(() => {
    const p = page.current;
    if (p.path !== pathname) {
      p.path = pathname;
      p.started = false;
      setOpening(true);
    }
    if (pending) p.started = true;
    else if (p.started) setOpening(false);
  }, [pathname, pending]);

  // A page that fetches nothing is open straight away.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (!page.current.started) setOpening(false);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  return opening && pending;
}

/**
 * Covers a shell's content area with a centred spinner while the page's data
 * loads, as Paystack's ContentLoader does. Place it in a `relative` box around
 * the content, outside any scroll container; the spinner stays centred in view
 * even when that box is taller than the screen. `className` sets the
 * background to the shell's canvas.
 */
export function ContentLoader({ className }: { className?: string }) {
  const shown = useDelayed(usePageLoading());
  if (!shown) return null;
  return (
    <div role="status" className={cn("absolute inset-0 z-20 bg-dash-canvas", className)}>
      <div className="sticky top-0 grid h-full max-h-screen place-items-center">
        <Spinner />
        <span className="sr-only">Loading…</span>
      </div>
    </div>
  );
}
