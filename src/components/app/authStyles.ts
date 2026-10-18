import { cn } from "@/lib/utils";

/*
 * Class strings shared by the auth screens (AuthLayout.tsx, register.tsx).
 * Kept out of AuthLayout.tsx so that file exports only components.
 */

/** The small uppercase label every control on the auth panel carries. */
export const authLabel = "block text-[11px] font-medium uppercase tracking-[0.16em] text-white/55";

/** The fields' white, raised surface for buttons and option cards: a top
    highlight, a darker bottom lip and a drop shadow make it stand proud of
    the panel; pressed, it sinks in. */
export const authRaised =
  "border border-white/70 bg-[#f8fafa] text-[#092a36] shadow-[inset_0_1px_0_rgb(255_255_255),inset_0_-3px_0_rgb(9_42_54/0.1),0_6px_16px_rgb(0_0_0/0.35)] transition-[box-shadow,background-color,transform] hover:bg-white active:translate-y-px active:shadow-[inset_2px_2px_6px_rgb(9_42_54/0.2),0_2px_6px_rgb(0_0_0/0.3)]";

/** A chosen option card: sunk into the panel, warm-tinted, terracotta rim. */
export const authPressed =
  "border border-fx-green bg-[#f6e6df] text-[#092a36] shadow-[inset_2px_2px_6px_rgb(9_42_54/0.22),0_0_0_3px_rgb(208_119_86/0.35)]";

/** A skeuomorphic white field on the dark panel: off-white, lifted off the
    panel by a drop shadow, with a soft pressed-in shadow along its top-left
    inner edge so it reads as a well you type into, and a terracotta glow on
    focus. Shared by TextField and the sign-up country select. */
export const authInput = (error?: string) =>
  cn(
    "h-[46px] w-full rounded-xl border bg-[#f8fafa] px-4 text-[16px] text-[#092a36] outline-none transition-[border-color,box-shadow] placeholder:text-[#8a9a9f]",
    "shadow-[inset_2px_2px_5px_rgb(9_42_54/0.16),inset_-1px_-1px_2px_rgb(255_255_255/0.9),0_6px_16px_rgb(0_0_0/0.35)]",
    error
      ? "border-red-400 focus:shadow-[inset_2px_2px_5px_rgb(9_42_54/0.16),0_0_0_3px_rgb(248_113_113/0.35)]"
      : "border-white/70 focus:border-fx-green focus:shadow-[inset_2px_2px_5px_rgb(9_42_54/0.16),0_0_0_3px_rgb(208_119_86/0.35)]",
  );
