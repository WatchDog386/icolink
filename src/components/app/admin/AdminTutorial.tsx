import { useLocation, useNavigate } from "@tanstack/react-router";
import { ArrowRight, HelpCircle, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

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
    target: "nav-overview",
    title: "Platform overview",
    description: "Return here any time to see gateway-wide activity and operational highlights.",
  },
  {
    target: "nav-merchants",
    title: "Manage merchants",
    description:
      "Review merchant accounts, inspect their details, and take action on their status.",
  },
  {
    target: "nav-transactions",
    title: "Review transactions",
    description: "Search and inspect payment activity across every merchant on the platform.",
  },
  {
    target: "overview-stats",
    title: "Gateway performance",
    description: "See settled volume, fees, transaction counts, and the success rate at a glance.",
  },
  {
    target: "volume-chart",
    title: "Track settled volume",
    description: "Compare daily settled payment volume across the selected reporting window.",
  },
  {
    target: "busiest-merchants",
    title: "Find your busiest merchants",
    description: "Compare merchant payment counts, settled volume, fees, and account status.",
  },
  {
    target: "account-menu",
    title: "Your operator account",
    description: "Open your profile and settings from the account menu whenever you need them.",
  },
];

const SPOTLIGHT_PADDING = 8;
const TOOLTIP_WIDTH = 360;
const TOOLTIP_GAP = 16;
const VIEWPORT_GUTTER = 16;

function visibleTarget(name: string): HTMLElement | null {
  return (
    Array.from(document.querySelectorAll<HTMLElement>("[data-admin-tour]")).find(
      (element) => element.dataset["adminTour"] === name && element.getClientRects().length > 0,
    ) ?? null
  );
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function AdminTutorial() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [spotlight, setSpotlight] = useState<Spotlight | null>(null);
  const [tooltip, setTooltip] = useState({ left: VIEWPORT_GUTTER, top: VIEWPORT_GUTTER });
  const [pendingStart, setPendingStart] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const step = STEPS[stepIndex]!;

  const updatePosition = useCallback(() => {
    const element = visibleTarget(step.target);
    if (!element) {
      setSpotlight(null);
      setTooltip({
        left: VIEWPORT_GUTTER,
        top: Math.max(VIEWPORT_GUTTER, (window.innerHeight - 240) / 2),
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
    const tooltipHeight = 220;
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

    setSpotlight({
      left,
      top,
      width,
      height,
      viewportWidth,
      viewportHeight,
    });
    setTooltip({ left: tooltipLeft, top: tooltipTop });
  }, [step.target]);

  const endTutorial = useCallback(() => {
    setOpen(false);
    setSpotlight(null);
    window.requestAnimationFrame(() => {
      const restore = previousFocus.current;
      if (restore?.isConnected) restore.focus();
      else triggerRef.current?.focus();
    });
  }, []);

  const startTutorial = () => {
    previousFocus.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setStepIndex(0);
    if (pathname !== "/admin") {
      setPendingStart(true);
      void navigate({ to: "/admin" });
      return;
    }
    setPendingStart(false);
    setOpen(true);
  };

  const nextStep = () => {
    if (stepIndex === STEPS.length - 1) {
      endTutorial();
      return;
    }
    setStepIndex((current) => current + 1);
  };

  useEffect(() => {
    if (!pendingStart || pathname !== "/admin") return;
    const frame = window.requestAnimationFrame(() => {
      setStepIndex(0);
      setOpen(true);
      setPendingStart(false);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [pendingStart, pathname]);

  useEffect(() => {
    if (!open) return;
    const element = visibleTarget(step.target);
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

  const cutout = spotlight;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={startTutorial}
        className="fixed bottom-5 right-5 z-40 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-dash-action px-4 py-2.5 text-[14px] font-semibold text-white shadow-[0_8px_24px_rgb(1_27_51/0.25)] transition hover:bg-dash-action/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dash-action focus-visible:ring-offset-2"
        aria-haspopup="dialog"
      >
        <HelpCircle size={18} aria-hidden />
        Take a tour
      </button>

      {open ? (
        <div className="fixed inset-0 z-[70]" data-admin-tutorial>
          {cutout ? (
            <>
              <div
                className="fixed left-0 top-0 bg-black/65 transition-[height] duration-300"
                style={{ width: "100vw", height: cutout.top }}
                aria-hidden
              />
              <div
                className="fixed left-0 bg-black/65 transition-[top,height,width] duration-300"
                style={{
                  top: cutout.top,
                  width: cutout.left,
                  height: cutout.height,
                }}
                aria-hidden
              />
              <div
                className="fixed right-0 bg-black/65 transition-[top,height,width] duration-300"
                style={{
                  top: cutout.top,
                  width: Math.max(0, cutout.viewportWidth - cutout.left - cutout.width),
                  height: cutout.height,
                }}
                aria-hidden
              />
              <div
                className="fixed bottom-0 left-0 bg-black/65 transition-[height] duration-300"
                style={{
                  width: "100vw",
                  height: Math.max(0, cutout.viewportHeight - cutout.top - cutout.height),
                }}
                aria-hidden
              />
              <div
                className="pointer-events-none fixed rounded-[8px] border-2 border-white shadow-[0_0_0_4px_rgb(255_255_255/0.24),0_0_28px_rgb(255_255_255/0.38)] transition-[left,top,width,height] duration-300"
                style={{
                  left: cutout.left,
                  top: cutout.top,
                  width: cutout.width,
                  height: cutout.height,
                }}
                aria-hidden
              />
            </>
          ) : (
            <div className="fixed inset-0 bg-black/65" aria-hidden />
          )}

          <section
            role="dialog"
            aria-modal="true"
            ref={dialogRef}
            aria-labelledby="admin-tour-title"
            aria-describedby="admin-tour-description"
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
              Admin dashboard · Step {stepIndex + 1} of {STEPS.length}
            </p>
            <h2 id="admin-tour-title" className="mt-2 pr-8 text-[19px] font-semibold">
              {step.title}
            </h2>
            <p
              id="admin-tour-description"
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
        </div>
      ) : null}
    </>
  );
}
