import { cn } from "@/lib/utils";

/*
 * Class strings shared by the auth screens (AuthLayout.tsx, register.tsx).
 * Kept out of AuthLayout.tsx so that file exports only components.
 */

/** The small uppercase label every control on the auth panel carries. */
export const authLabel = "block text-[11px] font-medium uppercase tracking-[0.16em] text-white/55";

/** Underline-only control on the dark panel: no box, one hairline that turns
    terracotta on focus. Shared by TextField and the sign-up country select. */
export const authInput = (error?: string) =>
  cn(
    "h-[40px] w-full border-0 border-b bg-transparent px-0 text-[16px] text-white outline-none transition-colors placeholder:text-white/30",
    error ? "border-red-400 focus:border-red-300" : "border-white/25 focus:border-fx-green",
  );
