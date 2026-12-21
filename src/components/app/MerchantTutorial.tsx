import { ArrowRight, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

interface TutorialStep {
  target: string;
  title: string;
  description: string;
}

interface Spotlight {
  left: number;
  top: number;
  width: number;
  height: number;
  viewportWidth: number;
  viewportHeight: number;
}

const STEPS: TutorialStep[] = [
  {
    target: "payment-period",
    title: "Choose a reporting period",
    description: "Switch between the last 7 and 30 days to review the period that matters to you.",
  },
  {
    target: "revenue-chart",
    title: "Track daily performance",
    description: "View your daily revenue or successful payment count across all payment channels.",
  },
  {
    target: "success-rate",
    title: "Monitor your success rate",
    description: "See how many payment attempts succeeded, failed, or were abandoned.",
  },
  {
    target: "payment-issues",
    title: "Spot payment issues",
    description: "Find failed payments by provider and identify which channel may need attention.",
  },
  {
    target: "abandonment-rate",
    title: "Review abandoned payments",
    description: "Check where customers leave checkout before completing a payment.",
  },
  {
    target: "internet-plans",
    title: "Manage your internet plans",
    description: "See how many internet packages you offer and open plans to update pricing.",
  },
  {
    target: "active-subscribers",
    title: "Track active subscribers",
    description: "See how many subscribers are active and open subscribers for the full list.",
  },
];

const SPOTLIGHT_PADDING = 8;
const TOOLTIP_WIDTH = 360;
const TOOLTIP_GAP = 16;
const VIEWPORT_GUTTER = 16;

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function findTarget(name: string): HTMLElement | null {
  return (
    Array.from(document.querySelectorAll<HTMLElement>("[data-merchant-tour]")).find(
      (element) => element.dataset["merchantTour"] === name && element.getClientRects().length > 0,
    ) ?? null
  );
}

export function MerchantTutorial({
  open,
  onEnd,
  restoreFocus,
}: {
  open: boolean;
  onEnd: () => void;
  restoreFocus: () => void;
}) {
  const [stepIndex, setStepIndex] = useState(0);
  const [spotlight, setSpotlight] = useState<Spotlight | null>(null);
  const [tooltip, setTooltip] = useState({ left: VIEWPORT_GUTTER, top: VIEWPORT_GUTTER });
  const dialogRef = useRef<HTMLElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const step = STEPS[stepIndex]!;

  const endTutorial = useCallback(() => {
    setSpotlight(null);
    onEnd();
    window.requestAnimationFrame(restoreFocus);
  }, [onEnd, restoreFocus]);

  const updatePosition = useCallback(() => {
    const element = findTarget(step.target);
    if (!element) {
      setSpotlight(null);
      setTooltip({
        left: VIEWPORT_GUTTER,
        top: Math.max(VIEWPORT_GUTTER, (window.innerHeight - 220) / 2),
      });
      return;
    }

    const rect = element.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const left = clamp(
      rect.left - SPOTLIGHT_PADDING,
      VIEWPORT_GUTTER,
      viewportWidth - VIEWPORT_GUTTER,
    );
    const top = clamp(
      rect.top - SPOTLIGHT_PADDING,
      VIEWPORT_GUTTER,
      viewportHeight - VIEWPORT_GUTTER,
    );
    const right = clamp(
      rect.right + SPOTLIGHT_PADDING,
      VIEWPORT_GUTTER,
      viewportWidth - VIEWPORT_GUTTER,
    );
    const bottom = clamp(
      rect.bottom + SPOTLIGHT_PADDING,
      VIEWPORT_GUTTER,
      viewportHeight - VIEWPORT_GUTTER,
    );
    const width = Math.max(0, right - left);
    const height = Math.max(0, bottom - top);
    const tooltipWidth = Math.min(TOOLTIP_WIDTH, viewportWidth - VIEWPORT_GUTTER * 2);
    const tooltipHeight = Math.min(220, viewportHeight - VIEWPORT_GUTTER * 2);
    const tooltipLeft = clamp(
      left + width / 2 - tooltipWidth / 2,
      VIEWPORT_GUTTER,
      viewportWidth - tooltipWidth - VIEWPORT_GUTTER,
    );
    const below = bottom + TOOLTIP_GAP;
    const above = top - TOOLTIP_GAP - tooltipHeight;
    const tooltipTop =
      below + tooltipHeight <= viewportHeight - VIEWPORT_GUTTER
        ? below
        : above >= VIEWPORT_GUTTER
          ? above
          : clamp(below, VIEWPORT_GUTTER, viewportHeight - tooltipHeight - VIEWPORT_GUTTER);

    setSpotlight({ left, top, width, height, viewportWidth, viewportHeight });
    setTooltip({ left: tooltipLeft, top: tooltipTop });
  }, [step.target]);

  const nextStep = () => {
    if (stepIndex === STEPS.length - 1) {
      endTutorial();
      return;
    }
    setStepIndex((current) => current + 1);
  };

  useEffect(() => {
    if (!open) {
      setStepIndex(0);
      return;
    }

    const element = findTarget(step.target);
    element?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });

    let frame = 0;
    const schedulePosition = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(updatePosition);
    };
    schedulePosition();
    const focusFrame = window.requestAnimationFrame(() => nextRef.current?.focus());
    window.addEventListener("resize", schedulePosition);
    window.addEventListener("scroll", schedulePosition, true);

    return () => {
      window.cancelAnimationFrame(frame);
      window.cancelAnimationFrame(focusFrame);
      window.removeEventListener("resize", schedulePosition);
      window.removeEventListener("scroll", schedulePosition, true);
    };
  }, [open, step.target, updatePosition]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        endTutorial();
      } else if (event.key === "Tab") {
        const controls = Array.from(
          dialogRef.current?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)") ?? [],
        );
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [endTutorial, open]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[70]" data-merchant-tutorial>
      {spotlight ? (
        <>
          <div
            className="fixed left-0 top-0 bg-black/65 transition-[height] duration-300"
            style={{ width: "100vw", height: spotlight.top }}
            aria-hidden
          />
          <div
            className="fixed left-0 bg-black/65 transition-[top,height,width] duration-300"
            style={{ top: spotlight.top, width: spotlight.left, height: spotlight.height }}
            aria-hidden
          />
          <div
            className="fixed right-0 bg-black/65 transition-[top,height,width] duration-300"
            style={{
              top: spotlight.top,
              width: Math.max(0, spotlight.viewportWidth - spotlight.left - spotlight.width),
              height: spotlight.height,
            }}
            aria-hidden
          />
          <div
            className="fixed bottom-0 left-0 bg-black/65 transition-[height] duration-300"
            style={{
              width: "100vw",
              height: Math.max(0, spotlight.viewportHeight - spotlight.top - spotlight.height),
            }}
            aria-hidden
          />
          <div
            className="pointer-events-none fixed rounded-[8px] border-2 border-white shadow-[0_0_0_4px_rgb(255_255_255/0.24),0_0_28px_rgb(255_255_255/0.38)] transition-[left,top,width,height] duration-300"
            style={{
              left: spotlight.left,
              top: spotlight.top,
              width: spotlight.width,
              height: spotlight.height,
            }}
            aria-hidden
          />
        </>
      ) : (
        <div className="fixed inset-0 bg-black/65" aria-hidden />
      )}

      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="merchant-tour-title"
        aria-describedby="merchant-tour-description"
        className="fixed z-[72] max-h-[calc(100dvh-32px)] overflow-y-auto rounded-xl border border-dash-line bg-white p-5 text-dash-text shadow-[0_20px_60px_rgb(0_0_0/0.32)] sm:p-6"
        style={{
          left: tooltip.left,
          top: tooltip.top,
          width: `min(${TOOLTIP_WIDTH}px, calc(100vw - ${VIEWPORT_GUTTER * 2}px))`,
        }}
      >
        <button
          type="button"
          onClick={endTutorial}
          aria-label="End dashboard tour"
          className="absolute right-3 top-3 grid size-9 place-items-center rounded-full text-dash-muted transition hover:bg-dash-row hover:text-dash-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dash-action"
        >
          <X size={18} aria-hidden />
        </button>
        <p className="pr-10 text-[11px] font-semibold uppercase tracking-[0.1em] text-dash-action">
          Merchant dashboard · Step {stepIndex + 1} of {STEPS.length}
        </p>
        <h2 id="merchant-tour-title" className="mt-2 pr-8 text-[19px] font-semibold">
          {step.title}
        </h2>
        <p
          id="merchant-tour-description"
          className="mt-2 text-[14px] leading-relaxed text-dash-muted"
        >
          {step.description}
        </p>
        <div className="mt-5 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={endTutorial}
            className="min-h-[40px] rounded-md border border-dash-line px-4 text-[13px] font-semibold text-dash-text transition hover:bg-dash-row focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dash-action"
          >
            End
          </button>
          <button
            ref={nextRef}
            type="button"
            onClick={nextStep}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-md bg-dash-action px-4 text-[13px] font-semibold text-white transition hover:bg-dash-action/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dash-action focus-visible:ring-offset-2"
          >
            Next
            <ArrowRight size={15} aria-hidden />
          </button>
        </div>
      </section>
    </div>,
    document.body,
  );
}
