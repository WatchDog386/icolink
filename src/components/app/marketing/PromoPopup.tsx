import * as DialogPrimitive from "@radix-ui/react-dialog";
import { useLocation } from "@tanstack/react-router";
import { X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ActionPill, OutlinePill } from "@/components/app/marketing/fx";
import { cn } from "@/lib/utils";

const DISMISSED_KEY = "icolink:contact-prompt-dismissed";
/** How long a dismissal keeps the advert away. */
const SNOOZE_MS = 7 * 24 * 60 * 60 * 1000;
/** How long a visitor stays on one page before the advert opens. */
const DELAY_MS = 6000;

/** Pages where an advert would interrupt a task rather than invite one. */
const QUIET_PREFIXES = ["/docs", "/privacy", "/terms", "/coming-soon", "/status"];

function isQuiet(pathname: string) {
  return QUIET_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

function isSnoozed() {
  try {
    const at = Number(localStorage.getItem(DISMISSED_KEY));
    return at > 0 && Date.now() - at < SNOOZE_MS;
  } catch {
    // Blocked storage can't remember a dismissal, so stay closed rather than
    // reopening on every page load.
    return true;
  }
}

/**
 * In-app advert, after forex.com's account picker: a product shot, one line
 * of pitch, and two cards, one for a live account and one for the sandbox.
 *
 * It opens once per page load, after the visitor has stayed on a page for a
 * few seconds. Closing it any way (the X, Escape, the backdrop or a card's
 * button) keeps it away for a week in this browser.
 */
export function PromoPopup() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const shown = useRef(false);

  useEffect(() => {
    if (shown.current || isQuiet(pathname) || isSnoozed()) return;
    const timer = window.setTimeout(() => {
      shown.current = true;
      setOpen(true);
    }, DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  const dismiss = () => {
    setOpen(false);
    try {
      localStorage.setItem(DISMISSED_KEY, String(Date.now()));
    } catch {
      // Not remembered, but isSnoozed() keeps it closed when storage is blocked.
    }
  };

  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) dismiss();
      }}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0" />
        <DialogPrimitive.Content
          className={cn(
            // Portalled to <body>, outside the layout, so it restates the
            // marketing typeface, and the homepage's palette on "/".
            pathname === "/" && "home-palette",
            "marketing-type type-scaled fixed left-1/2 top-1/2 z-50 max-h-[calc(100dvh-32px)] w-[calc(100%-32px)] max-w-[720px] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-lg bg-fx-bg px-5 pb-8 pt-6 text-center text-black shadow-float outline-none sm:px-8",
            "duration-200 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95",
          )}
        >
          <DialogPrimitive.Close
            aria-label="Close"
            className="absolute right-3 top-3 grid size-10 place-items-center rounded-full text-black transition-colors hover:bg-black/5"
          >
            <X className="size-6" strokeWidth={3} />
          </DialogPrimitive.Close>

          <img
            src="/gettoknowicolink.jpg.jpeg"
            alt="ICOLINK technicians working on a network connection"
            width={1204}
            height={1024}
            className="mx-auto h-auto w-[200px] sm:w-[260px]"
          />
          <DialogPrimitive.Title className="mx-auto mt-4 max-w-[580px] text-balance fs-26 font-semibold lh-34 sm:fs-34 sm:lh-42">
            Looking for internet service in your area?
          </DialogPrimitive.Title>
          <DialogPrimitive.Description className="mt-3 fs-15 lh-22">
            Ask ICOLINK about packages, installation and service availability.
          </DialogPrimitive.Description>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 sm:gap-6">
            <Offer
              title="Explore internet packages."
              body="Choose a service area to see the listed monthly internet plans."
            >
              <ActionPill to="/pricing" onClick={dismiss}>
                View packages
              </ActionPill>
            </Offer>
            <Offer
              title="Contact our team."
              body="Ask ICOLINK about internet installation, CCTV or service availability."
            >
              <OutlinePill to="/contact" onClick={dismiss}>
                Contact ICOLINK
              </OutlinePill>
            </Offer>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

function Offer({ title, body, children }: { title: string; body: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-lg bg-white px-5 py-6 text-center shadow-soft ring-1 ring-gray-900/[0.06]">
      <h3 className="text-balance fs-20 lh-26">{title}</h3>
      <p className="mt-2 flex-1 text-pretty fs-13 lh-20 text-black/70">{body}</p>
      <div className="mt-5">{children}</div>
    </div>
  );
}
