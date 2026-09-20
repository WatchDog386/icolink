import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { FlaskConical } from "lucide-react";
import { cn } from "@/lib/utils";

export type EnvMode = "test" | "live";

const EnvContext = createContext<{ mode: EnvMode; setMode: (m: EnvMode) => void }>({
  mode: "test",
  setMode: () => {},
});

const KEY = "pf-env-mode";

export function EnvProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<EnvMode>(() => {
    try {
      return (localStorage.getItem(KEY) as EnvMode) === "live" ? "live" : "test";
    } catch {
      return "test";
    }
  });

  const setMode = (m: EnvMode) => {
    setModeState(m);
    try {
      localStorage.setItem(KEY, m);
    } catch {
      /* private mode */
    }
    window.dispatchEvent(new CustomEvent("pf:env", { detail: m }));
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === "m") {
        e.preventDefault();
        setModeState((m) => {
          const next = m === "test" ? "live" : "test";
          try {
            localStorage.setItem(KEY, next);
          } catch {
            /* noop */
          }
          return next;
        });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return <EnvContext.Provider value={{ mode, setMode }}>{children}</EnvContext.Provider>;
}

export const useEnvMode = () => useContext(EnvContext);

/** Paystack-style Test / Live segmented switch for the sidebar. */
export function EnvToggle({ compact }: { compact?: boolean }) {
  const { mode, setMode } = useEnvMode();
  return (
    <div
      className={cn(
        "grid grid-cols-2 rounded-md bg-[#f0f2f5] p-1",
        compact && "w-full",
      )}
      role="group"
      aria-label="Environment"
    >
      {(["test", "live"] as EnvMode[]).map((m) => (
        <button
          key={m}
          onClick={() => setMode(m)}
          className={cn(
            "flex h-8 items-center justify-center gap-1.5 rounded-[5px] text-[13px] font-semibold transition-all",
            mode === m
              ? "bg-white text-[#011b33] shadow-sm"
              : "text-[#8492a6] hover:text-[#33475b]",
          )}
        >
          <span
            className={cn(
              "size-1.5 rounded-full",
              m === "test" ? "bg-[#f0a22e]" : "bg-[#00b87a]",
            )}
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
    <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-b border-[#f5dfa8] bg-[#fef6e0] px-4 py-2 text-center">
      <span className="inline-flex items-center gap-1.5 text-[12.5px] font-bold text-[#8a6100]">
        <FlaskConical className="size-3.5" /> TEST MODE
      </span>
      <span className="text-[12.5px] text-[#8a6100]/80">
        You&apos;re viewing sandbox data — no real money moves.
      </span>
      <button
        onClick={() => setMode("live")}
        className="rounded-md bg-[#011b33] px-2.5 py-1 text-[11.5px] font-bold text-white transition-colors hover:bg-[#00a36d]"
      >
        Switch to Live
      </button>
    </div>
  );
}
