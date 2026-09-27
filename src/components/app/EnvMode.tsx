import { useQueryClient } from "@tanstack/react-query";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { FlaskConical } from "lucide-react";
import { setApiMode } from "@/lib/api";
import { cn } from "@/lib/utils";

export type EnvMode = "test" | "live";

const EnvContext = createContext<{
  mode: EnvMode;
  setMode: (m: EnvMode) => void;
  /** True while the mode can't be changed, e.g. test-only during review. */
  locked: boolean;
}>({
  mode: "test",
  setMode: () => {},
  locked: false,
});

const KEY = "pf-env-mode";

export function EnvProvider({
  children,
  defaultMode = "test",
  storageKey = KEY,
  lockedMode,
}: {
  children: ReactNode;
  /** Used until the merchant picks a mode; the live dashboard opens in live. */
  defaultMode?: EnvMode;
  /**
   * The live dashboard keeps its own choice, so a merchant who sat in test
   * mode during review still lands in live mode once approved. Keep the
   * "pf-env" prefix: sign-out preserves those keys.
   */
  storageKey?: string;
  /**
   * Forces a mode and disables switching. A business awaiting review is
   * test-only, as on Paystack: live mode unlocks when it is approved.
   */
  lockedMode?: EnvMode | undefined;
}) {
  const [mode, setModeState] = useState<EnvMode>(() => {
    try {
      const stored = localStorage.getItem(storageKey);
      return stored === "live" || stored === "test" ? stored : defaultMode;
    } catch {
      return defaultMode;
    }
  });

  // Every API call says which mode the switch is on; after a switch, what's
  // on screen belongs to the other mode, so it is fetched again.
  const queryClient = useQueryClient();
  const effective = lockedMode ?? mode;
  // Set while rendering, not in an effect: the pages' queries start in their
  // own effects, which run before this component's.
  setApiMode(effective);
  const previous = useRef(effective);
  useEffect(() => {
    if (previous.current !== effective) {
      previous.current = effective;
      void queryClient.invalidateQueries();
    }
  }, [effective, queryClient]);
  useEffect(() => () => setApiMode(null), []);

  // When the lock lifts (the business was just approved), go to the default
  // mode straight away, as Paystack switches a business to live on approval.
  const wasLocked = useRef(lockedMode);
  useEffect(() => {
    if (wasLocked.current && !lockedMode) setModeState(defaultMode);
    wasLocked.current = lockedMode;
  }, [lockedMode, defaultMode]);

  const setMode = (m: EnvMode) => {
    if (lockedMode) return;
    setModeState(m);
    try {
      localStorage.setItem(storageKey, m);
    } catch {
      /* private mode */
    }
    window.dispatchEvent(new CustomEvent("pf:env", { detail: m }));
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === "m") {
        e.preventDefault();
        if (lockedMode) return;
        setModeState((m) => {
          const next = m === "test" ? "live" : "test";
          try {
            localStorage.setItem(storageKey, next);
          } catch {
            /* noop */
          }
          return next;
        });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [storageKey, lockedMode]);

  return (
    <EnvContext.Provider
      value={{ mode: lockedMode ?? mode, setMode, locked: lockedMode !== undefined }}
    >
      {children}
    </EnvContext.Provider>
  );
}

export const useEnvMode = () => useContext(EnvContext);

/** Paystack-style Test / Live segmented switch for the sidebar. */
export function EnvToggle({ compact }: { compact?: boolean }) {
  const { mode, setMode } = useEnvMode();
  return (
    <div
      className={cn("grid grid-cols-2 rounded-md bg-gray-100 p-1", compact && "w-full")}
      role="group"
      aria-label="Environment"
    >
      {(["test", "live"] as EnvMode[]).map((m) => (
        <button
          key={m}
          onClick={() => setMode(m)}
          className={cn(
            "flex h-7 items-center justify-center gap-1.5 rounded text-xs font-medium transition-all",
            mode === m ? "bg-white text-ink shadow-sm" : "text-gray-500 hover:text-gray-800",
          )}
        >
          <span
            className={cn("size-1.5 rounded-full", m === "test" ? "bg-amber-500" : "bg-brand")}
          />
          {m === "test" ? "Test" : "Live"}
        </button>
      ))}
    </div>
  );
}

/** Amber sandbox strip rendered under the topbar while in test mode. */
export function EnvBanner() {
  const { mode, setMode } = useEnvMode();
  if (mode !== "test") return null;
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-b border-amber-200 bg-amber-50 px-4 py-2 text-center">
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-800">
        <FlaskConical className="size-3.5" /> TEST MODE
      </span>
      <span className="text-xs text-amber-800/80">
        You&apos;re viewing sandbox data — no real money moves.
      </span>
      <button
        onClick={() => setMode("live")}
        className="rounded-md bg-ink px-2.5 py-1 text-[11px] font-medium text-white transition-colors hover:bg-ink-nav"
      >
        Switch to Live
      </button>
    </div>
  );
}
