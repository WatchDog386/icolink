import { Link } from "@tanstack/react-router";
import {
  Activity,
  Banknote,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coins,
  Copy,
  CreditCard,
  FileCode2,
  FileSpreadsheet,
  Gauge,
  Globe2,
  Landmark,
  LayoutDashboard,
  LifeBuoy,
  Mail,
  Link2,
  Lock,
  MonitorSmartphone,
  Receipt,
  RefreshCw,
  Rocket,
  Scale,
  Search,
  Send,
  ShieldCheck,
  Smartphone,
  Users,
  Wallet,
  Webhook,
  type LucideIcon,
} from "lucide-react";
import {
  Fragment,
  useEffect,
  useRef,
  useState,
  type FocusEvent as ReactFocusEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { toast } from "@/lib/actions";
import { cn } from "@/lib/utils";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  ArrowLink,
  FxLink,
  GreenPill,
  OutlinePill,
  fxBody,
  fxH2,
  fxH3,
  fxPad,
  fxPageH3,
} from "@/components/app/marketing/fx";

/*
 * Everything on the homepage below the hero, laid out section by section after
 * forex.com: "Why TrioPay?" beside a 2×2 card grid, a navy split with one huge figure, an icon list
 * beside a wordmark, story cards, a device shot, the API panel, a tabbed rate
 * table, a tailored-content picker, article cards under a gradient banner,
 * trust copy, FAQs and the numbered account strip.
 */

/* ─────────────────────────────────────────── 2. the way Kenya pays: rails */

/*
 * Laid out after a VR store's "Most popular" shelf, set straight on the
 * section: a coverflow of payment rails. The selected rail sits enlarged in the middle,
 * its art breaking out over the top of the card, and its details are set
 * large underneath. Clicking, swiping or arrowing to a side card rotates it
 * to the middle.
 *
 * Everything inside a card is sized in cqw of the card itself, so the side
 * cards are exact scaled-down copies at every width.
 */

/** A rounded trapezoid in a 100×108 box: the top edge rises to the right and
    both sides splay outward, as the reference's cards. A mask rather than a
    clip path, so it stretches with the card. */
const CARD_MASK = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 108" preserveAspectRatio="none"><path d="M19.9 8.3L70.1 2.5Q92 0 93.6 21.9L99 94Q100 108 86 108L14 108Q0 108 0.7 94L4.2 25Q5 10 19.9 8.3Z"/></svg>',
)}")`;

/** A cut-out photo rising out of the card, fading into it at the bottom. */
function Cutout({ src, className }: { src: string; className: string }) {
  return (
    <img
      src={src}
      alt=""
      loading="lazy"
      className={cn(
        "pointer-events-none absolute select-none [mask-image:linear-gradient(to_bottom,black_58%,transparent_92%)]",
        className,
      )}
    />
  );
}

/** A phone showing the M-Pesa PIN prompt, and the receipt that follows. */
function StkArt() {
  return (
    <>
      <span className="absolute left-[7%] top-[-27%] flex aspect-[9/17] w-[31%] -rotate-[13deg] flex-col rounded-[5.5cqw] bg-[#0b0f1a] p-[1.3cqw] shadow-[0_3cqw_7cqw_rgb(0_0_0/0.45)]">
        <span className="flex flex-1 flex-col overflow-hidden rounded-[4.4cqw] bg-white">
          <span className="block bg-fx-green px-[2.6cqw] pb-[1.8cqw] pt-[3.6cqw] text-[3.2cqw] font-semibold tracking-[0.06em] text-white">
            M-PESA
          </span>
          <span className="flex flex-1 flex-col px-[2.6cqw] py-[2.4cqw] text-[2.4cqw] leading-[1.35] text-fx-navy">
            <span className="block">
              Pay <span className="font-semibold">KES 1,250</span> to Duka Fresh Ltd?
            </span>
            <span className="block mt-[2cqw] text-black/50">Enter M-PESA PIN</span>
            <span className="mt-[1.4cqw] flex gap-[1.4cqw]">
              {[0, 1, 2, 3].map((d) => (
                <span key={d} className="size-[2cqw] rounded-full bg-fx-navy" />
              ))}
            </span>
            <span className="mt-auto rounded-full bg-fx-green py-[1.3cqw] text-center font-semibold text-white">
              OK
            </span>
          </span>
        </span>
      </span>
      <span className="absolute right-[8%] top-[4%] flex rotate-[5deg] items-center gap-[1.6cqw] rounded-full bg-white py-[2cqw] pl-[2cqw] pr-[3.2cqw] text-[3.4cqw] font-semibold text-fx-navy shadow-[0_2cqw_5cqw_rgb(0_0_0/0.3)]">
        <span className="grid size-[4.6cqw] place-items-center rounded-full bg-fx-green text-white">
          <Check className="size-[3cqw]" strokeWidth={3} />
        </span>
        KES 1,250 received
      </span>
    </>
  );
}

/** Two cards fanned out of the top of the card. */
function CardArt() {
  return (
    <span className="absolute left-[12%] top-[-24%] w-[60%] -rotate-[8deg]">
      <span className="absolute inset-0 translate-x-[14%] translate-y-[-12%] rotate-[14deg] rounded-[4cqw] bg-[linear-gradient(135deg,#ffd166_0%,#f59e0b_100%)] shadow-[0_2cqw_5cqw_rgb(0_0_0/0.25)]" />
      <span className="block relative aspect-[1.586] rounded-[4cqw] bg-[linear-gradient(135deg,#0f172a_0%,#12225c_60%,#1e3a8a_100%)] p-[4.6cqw] text-white shadow-[0_3cqw_7cqw_rgb(0_0_0/0.4)]">
        <span className="block h-[7cqw] w-[10cqw] rounded-[1.6cqw] bg-[linear-gradient(135deg,#f6e27a_0%,#c9a227_100%)]" />
        <span className="numeric mt-[5cqw] block text-[4.6cqw] tracking-[0.14em]">•••• 4242</span>
        <span className="absolute bottom-[4cqw] right-[4.6cqw] text-[3.4cqw] font-semibold tracking-[0.1em] text-white/80">
          DEBIT
        </span>
      </span>
    </span>
  );
}

/** A Pesalink transfer, already matched to its invoice. */
function SlipArt() {
  return (
    <span className="absolute left-[14%] top-[-25%] w-[58%] rotate-[7deg] rounded-[3.6cqw] bg-white p-[4.6cqw] text-fx-navy shadow-[0_3cqw_7cqw_rgb(0_0_0/0.35)]">
      <span className="flex items-center gap-[1.8cqw] text-[3.6cqw] font-semibold text-[#6d28d9]">
        <Landmark className="size-[4.4cqw]" strokeWidth={2} />
        Pesalink
      </span>
      <span className="block mt-[2.6cqw] text-[3cqw] text-black/50">Transfer received</span>
      <span className="block numeric text-[7cqw] font-semibold leading-tight">KES 48,000</span>
      <span className="mt-[2.2cqw] flex items-center gap-[1.4cqw] text-[3cqw] font-medium text-fx-green">
        <Check className="size-[3.6cqw]" strokeWidth={3} />
        Matched to INV-0042
      </span>
    </span>
  );
}

type Rail = {
  id: string;
  name: string;
  /** The card's three lines, top to bottom, beside its pill. */
  kind: string;
  note: string;
  /** The pill: the rate wherever pricing publishes one. */
  pill: string;
  /** Leads the facts row under the selected rail. */
  lead: string;
  body: string;
  bg: string;
  /** Navy type, where white can't hold on a light card. */
  darkInk?: boolean;
  icon: LucideIcon;
  art: ReactNode;
};

/* Rates, caps and settlement as on the pricing page. Pricing publishes no
   collection fee for bank transfer, so that pill names the rail instead. */
const rails: Rail[] = [
  {
    id: "bank",
    name: "Bank transfer",
    kind: "Any Kenyan bank",
    note: "Matched automatically",
    pill: "Pesalink",
    lead: "Pesalink",
    body: "Pesalink transfers from any Kenyan bank, matched to the right payment automatically.",
    bg: "linear-gradient(150deg, #b794f6 0%, #7c3aed 48%, #4c1d95 100%)",
    icon: Landmark,
    art: <SlipArt />,
  },
  {
    id: "airtel",
    name: "Airtel Money",
    kind: "Airtel prompt",
    note: "Fee capped at KES 300",
    pill: "1.5%",
    lead: "1.5% per payment",
    body: "A payment prompt straight to your customer's Airtel line, at the same rate and fee cap as M-Pesa.",
    bg: "linear-gradient(150deg, #ff7a59 0%, #ef233c 48%, #a3101b 100%)",
    icon: Smartphone,
    art: <Cutout src="/pay-airtel.webp" className="left-[3%] top-[-31%] w-[52%]" />,
  },
  {
    id: "mpesa",
    name: "M-Pesa",
    kind: "STK push · Paybill · Till",
    note: "Fee capped at KES 300",
    pill: "1.5%",
    lead: "1.5% per payment",
    body: "STK push, Paybill and Till — the way most of Kenya pays. Your customer approves with their M-Pesa PIN, on any phone, with no app to install.",
    bg: "radial-gradient(110% 85% at 100% 0%, #13a86c 0%, rgb(19 168 108 / 0) 58%), linear-gradient(165deg, #1d2438 0%, #151a2a 100%)",
    icon: Smartphone,
    art: <StkArt />,
  },
  {
    id: "cards",
    name: "Local cards",
    kind: "Visa & Mastercard",
    note: "Fee capped at KES 500",
    pill: "2.9%",
    lead: "2.9% per payment",
    body: "Visa and Mastercard issued in Kenya. Large payments get cheap fast: the fee never goes above KES 500.",
    bg: "linear-gradient(150deg, #4fd1ff 0%, #2f6bff 50%, #2a2fb8 100%)",
    icon: CreditCard,
    art: <CardArt />,
  },
  {
    id: "intl",
    name: "International cards",
    kind: "Cross-border",
    note: "Charge in KES or USD",
    pill: "3.8%",
    lead: "3.8% per payment",
    body: "Visa and Mastercard from around the world. Charge in KES or USD, and settle into a Kenya-based USD account.",
    bg: "linear-gradient(150deg, #ffe066 0%, #ffb703 50%, #fb8500 100%)",
    darkInk: true,
    icon: Globe2,
    art: <Cutout src="/pay-intl.webp" className="left-[34%] top-[-33%] w-[58%]" />,
  },
];

/** A rail's place relative to the selected one, from -2 (far left) to 2. */
function slotOf(i: number, sel: number) {
  const n = rails.length;
  return ((i - sel + n + 2) % n) - 2;
}

function RailCard({ rail }: { rail: Rail }) {
  return (
    <span
      className={cn(
        "@container absolute inset-0 block text-left",
        rail.darkInk ? "text-fx-navy" : "text-white",
      )}
    >
      <span
        className="absolute inset-0 [filter:drop-shadow(0_5cqw_6cqw_rgb(18_34_92/0.28))]"
        aria-hidden
      >
        <span
          className="absolute inset-0"
          style={{
            background: rail.bg,
            maskImage: CARD_MASK,
            maskSize: "100% 100%",
            WebkitMaskImage: CARD_MASK,
            WebkitMaskSize: "100% 100%",
          }}
        >
          <span className="absolute inset-0 bg-[radial-gradient(80%_60%_at_15%_5%,rgb(255_255_255/0.3),transparent_65%)]" />
        </span>
      </span>

      <span className="pointer-events-none absolute inset-0" aria-hidden>
        {rail.art}
      </span>

      <span className="absolute inset-x-[8cqw] bottom-[8cqw]">
        <span className="block text-balance text-[8cqw] font-medium leading-[1.15]">
          {rail.name}
        </span>
        <span className="mt-[4cqw] flex items-end justify-between gap-[3cqw]">
          <span className="min-w-0 space-y-[1.2cqw] text-[4.4cqw] leading-[1.25]">
            <span className="block opacity-75">{rail.kind}</span>
            <span className="block">{rail.note}</span>
            <span className="flex items-center gap-[1.6cqw]">
              <Clock className="size-[4.2cqw] shrink-0" strokeWidth={2} aria-hidden />
              Settles T+1
            </span>
          </span>
          <span
            className={cn(
              "numeric shrink-0 rounded-[3.4cqw] px-[4.2cqw] py-[2.8cqw] text-[5.6cqw] font-medium",
              rail.darkInk ? "bg-white/55" : "bg-black/25",
            )}
          >
            {rail.pill}
          </span>
        </span>
      </span>
    </span>
  );
}

/**
 * When a homepage slideshow holds still: while a mouse is over it, while
 * keyboard focus is in it, while it is off screen or the tab is hidden, and
 * always for anyone who asks for reduced motion. Spread `bind` on its wrapper.
 */
function useSlideshowHold() {
  const ref = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const [keyboardIn, setKeyboardIn] = useState(false);
  const [inView, setInView] = useState(false);
  const [pageHidden, setPageHidden] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const io = new IntersectionObserver(([e]) => setInView(e?.isIntersecting ?? false), {
      threshold: 0.4,
    });
    if (ref.current) io.observe(ref.current);
    const onVisibility = () => setPageHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return {
    paused: hovered || keyboardIn || !inView || pageHidden || reducedMotion,
    reducedMotion,
    bind: {
      ref,
      onPointerEnter: (e: ReactPointerEvent) => {
        if (e.pointerType === "mouse") setHovered(true);
      },
      onPointerLeave: (e: ReactPointerEvent) => {
        if (e.pointerType === "mouse") setHovered(false);
      },
      onFocus: (e: ReactFocusEvent) => {
        if (e.target.matches(":focus-visible")) setKeyboardIn(true);
      },
      onBlur: (e: ReactFocusEvent) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setKeyboardIn(false);
      },
    },
  };
}

/** How long each rail holds the middle before the slideshow moves on. */
const RAIL_MS = 5000;

/** The rail in the middle, the one before it, and whether the cards that
    wrapped round the ends of the shelf have faded back in yet. */
type Shelf = { sel: number; from: number; settled: boolean };

function moveTo(s: Shelf, next: number): Shelf {
  const sel = (next + rails.length) % rails.length;
  return sel === s.sel ? s : { sel, from: s.sel, settled: false };
}

export function WhyTrioPay() {
  const [shelf, setShelf] = useState<Shelf>({ sel: 2, from: 2, settled: true });
  const { sel } = shelf;
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const swipe = useRef({ x: 0, swiped: false });
  const rail = rails[sel]!;

  /* Cards that wrap from one end of the shelf to the other jump there
     unseen and fade in, rather than sliding across behind the rest. */
  const jumped = (i: number) =>
    !shelf.settled && Math.abs(slotOf(i, sel) - slotOf(i, shelf.from)) > 2;

  function select(next: number, focus = false) {
    setShelf((s) => moveTo(s, next));
    if (focus) tabs.current[(next + rails.length) % rails.length]?.focus();
  }

  useEffect(() => {
    if (shelf.settled) return;
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setShelf((s) => ({ ...s, settled: true })));
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, [shelf]);

  /* The slideshow moves on by itself, holding as useSlideshowHold says. */
  const hold = useSlideshowHold();
  const { paused } = hold;

  /* Restarts whenever the rail changes, so a manual pick gets a full turn. */
  useEffect(() => {
    if (paused) return;
    const t = window.setTimeout(() => setShelf((s) => moveTo(s, s.sel + 1)), RAIL_MS);
    return () => window.clearTimeout(t);
  }, [sel, paused]);

  return (
    <section className="overflow-x-clip bg-fx-bg">
      <div className={cn("page-container", fxPad)}>
        <h2 className={cn(fxH2, "mt-[16px] text-fx-navy")}>
          Payments that work the way Kenya pays
        </h2>

        {/* Card sizes and offsets below are in cqw of this wrapper. */}
        <div {...hold.bind} className="@container mt-[48px] lg:mt-[60px]">
          <div
            role="tablist"
            aria-label="Payment methods"
            className="relative h-[calc(var(--w)*1.46)] touch-pan-y [--k:0.66] [--s1:56cqw] [--s2:100cqw] [--w:64cqw] sm:[--k:0.6] sm:[--s1:31cqw] sm:[--s2:55cqw] sm:[--w:36cqw] lg:[--k:0.56] lg:[--s1:22cqw] lg:[--s2:38cqw] lg:[--w:25cqw]"
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft") select(sel - 1, true);
              else if (e.key === "ArrowRight") select(sel + 1, true);
              else return;
              e.preventDefault();
            }}
            onPointerDown={(e) => {
              swipe.current = { x: e.clientX, swiped: false };
            }}
            onPointerUp={(e) => {
              const dx = e.clientX - swipe.current.x;
              if (Math.abs(dx) < 40) return;
              swipe.current.swiped = true;
              select(sel + (dx < 0 ? 1 : -1));
            }}
          >
            {/* Floor shadow under the selected card. */}
            <span
              className="absolute left-1/2 top-[calc(var(--w)*1.36)] h-[calc(var(--w)*0.07)] w-[calc(var(--w)*0.8)] -translate-x-1/2 rounded-[50%] bg-fx-navy/20 blur-[14px]"
              aria-hidden
            />
            {rails.map((r, i) => {
              const slot = slotOf(i, sel);
              const side = Math.abs(slot);
              const offset =
                slot === 0
                  ? "0px"
                  : `calc(${Math.sign(slot)} * var(${side === 1 ? "--s1" : "--s2"}))`;
              return (
                <button
                  key={r.id}
                  ref={(el) => {
                    tabs.current[i] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`rail-tab-${r.id}`}
                  aria-selected={slot === 0}
                  aria-controls="rail-panel"
                  aria-label={r.name}
                  tabIndex={slot === 0 ? 0 : -1}
                  onClick={() => {
                    if (swipe.current.swiped) swipe.current.swiped = false;
                    else select(i);
                  }}
                  className={cn(
                    "absolute left-1/2 top-[calc(var(--w)*0.3)] ml-[calc(var(--w)/-2)] h-[calc(var(--w)*1.08)] w-(--w) rounded-[24px] outline-none transition-[transform,opacity] duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:ring-2 focus-visible:ring-fx-blue focus-visible:ring-offset-4 motion-reduce:transition-none",
                    slot !== 0 && "cursor-pointer",
                    jumped(i) && "opacity-0 transition-none",
                  )}
                  style={{
                    transform: `translateX(${offset}) scale(${slot === 0 ? 1 : "var(--k)"})`,
                    zIndex: 10 - side,
                  }}
                >
                  <RailCard rail={r} />
                </button>
              );
            })}
          </div>

          {/* The selected rail, set large, as the reference's title block. */}
          <div
            id="rail-panel"
            role="tabpanel"
            aria-labelledby={`rail-tab-${rail.id}`}
            aria-live={paused ? "polite" : "off"}
            className="grid gap-[22px] lg:grid-cols-[1fr_auto] lg:items-end lg:gap-[60px]"
          >
            <div
              key={rail.id}
              className="duration-500 animate-in fade-in slide-in-from-bottom-2 motion-reduce:animate-none"
            >
              <div className="flex flex-wrap items-center gap-x-[18px] gap-y-[12px]">
                <span
                  className={cn(
                    "grid size-[40px] shrink-0 place-items-center rounded-[8px]",
                    rail.darkInk ? "text-fx-navy" : "text-white",
                  )}
                  style={{ background: rail.bg }}
                  aria-hidden
                >
                  <rail.icon size={20} strokeWidth={1.8} />
                </span>
                <h3 className={cn(fxPageH3, "text-fx-navy")}>{rail.name}</h3>
                <p className={cn(fxBody, "text-fx-navy")}>
                  <span className="font-medium">{rail.lead}</span>
                  <span className="text-black/45"> · {rail.note} · Settles T+1</span>
                </p>
              </div>
              <p className="mt-[16px] max-w-[640px] text-[16px] leading-[25px] text-fx-navy">
                {rail.body}
              </p>
            </div>

            <div className="flex items-center justify-between gap-[20px] lg:flex-col lg:items-end">
              <ArrowLink to="/pricing">See pricing</ArrowLink>
              <div className="flex items-center gap-[10px]">
                <button
                  type="button"
                  onClick={() => select(sel - 1)}
                  aria-label="Previous payment method"
                  className="grid size-[44px] place-items-center rounded-full border border-fx-navy/15 bg-white text-fx-navy transition-colors hover:bg-fx-navy hover:text-white"
                >
                  <ChevronLeft size={20} strokeWidth={2} aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => select(sel + 1)}
                  aria-label="Next payment method"
                  className="grid size-[44px] place-items-center rounded-full border border-fx-navy/15 bg-white text-fx-navy transition-colors hover:bg-fx-navy hover:text-white"
                >
                  <ChevronRight size={20} strokeWidth={2} aria-hidden />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────────────────────────── 3. navy split: pricing figure */

export function PricingFeature() {
  return (
    <section className="relative overflow-hidden bg-ink">
      {/* The photo bleeds off the right edge, as forex.com's does. */}
      <div className="absolute inset-y-0 right-0 hidden w-[46%] lg:block" aria-hidden>
        <img
          src="https://i.pinimg.com/736x/be/c0/62/bec062d36d71d9d2e27d0e2c1a67a67e.jpg"
          alt=""
          loading="lazy"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/90 to-ink/65" />
        <div className="absolute inset-0 grid place-items-center">
          <p className="text-center text-white">
            <span className="block text-[26px] font-light">Fees as low as</span>
            <span className="numeric -mt-[10px] block text-[150px] font-normal leading-none">
              1.5%
            </span>
          </p>
        </div>
      </div>

      <div className={cn("page-container relative", fxPad)}>
        <div className="max-w-[560px]">
          <h2 className={cn(fxH2, "text-white")}>Pricing that moves your business forward</h2>
          <h3 className={cn(fxH3, "mt-[24px] font-medium text-white")}>
            Pay only when you get paid
          </h3>
          <p className={cn(fxBody, "mt-[16px] text-white/85")}>
            No setup fees, no monthly minimums and nothing charged on failed payments. M-Pesa and
            Airtel Money cost 1.5% per successful payment, local cards 2.9%.
          </p>
          <p className={cn(fxBody, "mt-[14px] text-white/85")}>
            Fees are capped, so large transactions get cheap fast: KES 300 on mobile money, KES 500
            on local cards.
          </p>
          <div className="mt-[28px] flex flex-wrap gap-[12px]">
            <GreenPill to="/register">Create a free account</GreenPill>
            <OutlinePill to="/pricing" tone="white">
              See full pricing
            </OutlinePill>
          </div>
          <p className="mt-[34px] text-[13px] italic text-white/70">
            International cards are 3.8% per successful charge. Payouts are a flat fee banded by
            amount, from KES 20.
          </p>
        </div>

        {/* Phones and tablets get the figure under the copy instead of beside it. */}
        <p className="mt-[36px] text-white lg:hidden">
          <span className="block text-[22px] font-light">Fees as low as</span>
          <span className="numeric block text-[86px] font-normal leading-none">1.5%</span>
        </p>
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────────────────── 5. customer stories */

/*
 * Laid out after an outdoor retailer's brand strip: square tiles set edge to
 * edge, the current one grown wider and taller with a deep shadow under it
 * and its name over a dark foot, the others a brand mark over the photo.
 * Under the strip, a progress line and 1–4 with the current number set
 * large, and the current customer's own words.
 *
 * Quotes as on the Customers page.
 */
const stories = [
  {
    id: "duka",
    company: "Duka Fresh",
    sector: "Retail",
    mark: "DF",
    tint: "#14964f",
    headline: "M-Pesa failures dropped from 11% to under 3%",
    quote:
      "The retry logic and status polling just work. We stopped losing sales to prompts that never arrived.",
    person: "Grace Wanjiru, Founder",
    img: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1400&q=72",
  },
  {
    id: "safiri",
    company: "Safiri Travel",
    sector: "Travel",
    mark: "ST",
    tint: "#0954b5",
    headline: "Reconciliation went from a full day to minutes",
    quote:
      "It used to take two analysts a full day. Now finance exports the settlement file and they are done.",
    person: "Brian Otieno, CFO",
    img: "https://i.pinimg.com/1200x/48/40/fe/4840fea19f4da4e27f230ca3de992927.jpg",
  },
  {
    id: "nuru",
    company: "Nuru Health",
    sector: "Healthcare",
    mark: "NH",
    tint: "#e2711d",
    headline: "Integrated in an afternoon, live the same week",
    quote:
      "The sandbox STK simulator meant we never touched a real phone until go-live, and nothing surprised us.",
    person: "Faith Achieng, CTO",
    img: "https://i.pinimg.com/1200x/75/c1/32/75c1321702679acc8d280ab7e3a2df7c.jpg",
  },
  {
    id: "kaskazi",
    company: "Kaskazi Foods",
    sector: "Food",
    mark: "KF",
    tint: "#c8102e",
    headline: "Paid in the chat, settled the next morning",
    quote:
      "I sell through WhatsApp. A payment link takes ten seconds to make and the money is in my till the next morning.",
    person: "Amina Hassan, Owner",
    img: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1400&q=72",
  },
];

/** How long each story holds the stage before the strip moves on. */
const STORY_MS = 6000;

export function CustomerStories() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const hold = useSlideshowHold();
  const story = stories[active]!;

  function select(next: number, focus = false) {
    const n = (next + stories.length) % stories.length;
    setActive(n);
    if (focus) tabs.current[n]?.focus();
  }

  return (
    <section className="bg-white">
      <div className={cn("page-container", fxPad)}>
        <div className="flex flex-wrap items-end justify-between gap-[20px]">
          <h2 className={cn(fxH2, "text-fx-navy")}>Businesses growing with TrioPay</h2>
          <OutlinePill to="/customers">View more</OutlinePill>
        </div>

        <div {...hold.bind} className="mt-[36px] lg:mt-[52px]">
          <div
            role="tablist"
            aria-label="Customer stories"
            className="flex h-[300px] items-center sm:h-[340px] lg:h-[400px]"
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft") select(active - 1, true);
              else if (e.key === "ArrowRight") select(active + 1, true);
              else return;
              e.preventDefault();
            }}
          >
            {stories.map((s, i) => {
              const on = i === active;
              return (
                <button
                  key={s.id}
                  ref={(el) => {
                    tabs.current[i] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`story-tab-${s.id}`}
                  aria-selected={on}
                  aria-controls="story-panel"
                  aria-label={s.company}
                  tabIndex={on ? 0 : -1}
                  onClick={() => select(i)}
                  style={{ backgroundColor: s.tint }}
                  className={cn(
                    "group relative min-w-0 overflow-hidden text-left outline-none transition-[flex-grow,height,box-shadow] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:ring-2 focus-visible:ring-fx-blue focus-visible:ring-offset-2 motion-reduce:transition-none",
                    on
                      ? "z-10 h-full flex-[4_1_0%] shadow-[0_46px_60px_-26px_rgb(18_34_92/0.5)] sm:flex-[2.2_1_0%] lg:flex-[1.75_1_0%]"
                      : "h-[66%] flex-[1_1_0%] cursor-pointer",
                  )}
                >
                  <img
                    src={s.img}
                    alt=""
                    loading="lazy"
                    className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-[1.04] motion-reduce:transition-none"
                  />

                  {/* Off the stage: a light wash and the brand mark. */}
                  <span
                    className={cn(
                      "absolute inset-0 bg-black/15 transition-opacity duration-500",
                      on && "opacity-0",
                    )}
                  />
                  <span
                    className={cn(
                      "absolute left-1/2 top-1/2 grid size-[40px] -translate-x-1/2 -translate-y-1/2 place-items-center text-[12px] font-semibold tracking-[0.04em] text-white transition-opacity duration-300 lg:size-[56px] lg:text-[15px]",
                      on && "opacity-0",
                    )}
                    style={{ background: s.tint }}
                  >
                    {s.mark}
                  </span>

                  {/* On the stage: a dark foot under its name. */}
                  <span
                    className={cn(
                      "absolute inset-0 bg-[linear-gradient(180deg,rgb(0_0_0/0)_35%,rgb(0_0_0/0.85)_100%)] transition-opacity duration-500",
                      !on && "opacity-0",
                    )}
                  />
                  <span
                    className={cn(
                      "absolute inset-x-[20px] bottom-[20px] text-white transition-[opacity,translate] duration-500 lg:inset-x-[30px] lg:bottom-[30px]",
                      on ? "opacity-100 delay-200" : "translate-y-[12px] opacity-0",
                    )}
                  >
                    <span
                      className="grid size-[30px] place-items-center text-[11px] font-semibold tracking-[0.04em]"
                      style={{ background: s.tint }}
                    >
                      {s.mark}
                    </span>
                    <span className="mt-[12px] block text-[24px] font-medium leading-[1.15] sm:text-[28px] lg:text-[34px]">
                      {s.company}
                    </span>
                    <span className="mt-[6px] block text-[15px] leading-[21px] text-white/85 lg:text-[16px]">
                      {s.headline}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-[26px] grid gap-[26px] lg:mt-[34px] lg:grid-cols-[1fr_auto] lg:gap-[80px]">
            {/* The progress line runs the slideshow: when it fills, the strip moves on. */}
            <div className="flex items-center justify-end gap-[22px] lg:order-2">
              <span className="relative h-[2px] w-[130px] overflow-hidden bg-black/10 sm:w-[200px]">
                <span
                  key={active}
                  className="absolute inset-0 origin-left bg-fx-green"
                  style={
                    hold.reducedMotion
                      ? { transform: `scaleX(${(active + 1) / stories.length})` }
                      : {
                          animation: `story-progress ${STORY_MS}ms linear forwards`,
                          animationPlayState: hold.paused ? "paused" : "running",
                        }
                  }
                  onAnimationEnd={() => select(active + 1)}
                />
              </span>
              <span className="flex items-baseline gap-[6px]">
                {stories.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => select(i)}
                    aria-label={`Story ${i + 1}: ${s.company}`}
                    aria-current={i === active || undefined}
                    className={cn(
                      "numeric px-[5px] leading-none transition-colors",
                      i === active
                        ? "text-[36px] font-medium text-fx-navy"
                        : "text-[15px] text-black/35 hover:text-fx-navy",
                    )}
                  >
                    {i + 1}
                  </button>
                ))}
              </span>
            </div>

            <div
              id="story-panel"
              role="tabpanel"
              aria-labelledby={`story-tab-${story.id}`}
              aria-live={hold.paused ? "polite" : "off"}
            >
              <div
                key={story.id}
                className="max-w-[560px] duration-500 animate-in fade-in slide-in-from-bottom-2 motion-reduce:animate-none"
              >
                <p className="text-[16px] leading-[25px] text-fx-navy">“{story.quote}”</p>
                <p className="mt-[12px] text-[14px] text-fx-navy">
                  <span className="font-medium">{story.person}</span>
                  <span className="text-black/45">
                    {" "}
                    · {story.company}, {story.sector}
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────── 6. platforms + device shot */

const platforms = [
  {
    icon: MonitorSmartphone,
    title: "Hosted checkout",
    body: (
      <>
        A checkout your customers already know how to use, on any phone. Share it as a{" "}
        <FxLink to="/how-it-works">payment link</FxLink> or drop it into your site.
      </>
    ),
  },
  {
    icon: LayoutDashboard,
    title: "Merchant dashboard",
    body: (
      <>
        Watch payments land in real time, refund in two clicks, and export the{" "}
        <FxLink to="/why">settlement report</FxLink> your accountant asks for.
      </>
    ),
  },
  {
    icon: Coins,
    title: "Multi-currency wallets",
    body: <>Collect in Nairobi, hold dollars, and pay suppliers abroad at mid-market rates.</>,
  },
];

/** A laptop and phone drawn in CSS — no stock photo of a dashboard. */
function DeviceShot() {
  return (
    <div className="relative mx-auto w-full max-w-[520px] pb-[30px] pl-[40px] sm:pl-0">
      <div className="rounded-[12px] bg-[#1b1b1f] p-[10px] shadow-[0_18px_44px_rgb(1_27_51/0.25)]">
        <div className="overflow-hidden rounded-[6px] bg-ink">
          <div className="flex items-center gap-[10px] border-b border-white/10 px-[12px] py-[8px]">
            <span className="size-[7px] rounded-full bg-[#ff5f57]" />
            <span className="size-[7px] rounded-full bg-[#febc2e]" />
            <span className="size-[7px] rounded-full bg-[#28c840]" />
          </div>
          <div className="flex">
            <div className="hidden w-[76px] shrink-0 space-y-[9px] bg-white/5 px-[10px] py-[14px] sm:block">
              {[70, 50, 60, 40, 55].map((w, i) => (
                <span
                  key={i}
                  className={cn(
                    "block h-[6px] rounded-full",
                    i === 1 ? "bg-fx-sky" : "bg-white/20",
                  )}
                  style={{ width: `${w}%` }}
                />
              ))}
            </div>
            <div className="min-w-0 flex-1 p-[16px]">
              <p className="text-[11px] uppercase tracking-[0.08em] text-white/50">Today</p>
              <p className="numeric mt-[4px] text-[22px] font-semibold text-white">KES 184,200</p>
              <svg viewBox="0 0 260 90" className="mt-[12px] w-full" aria-hidden>
                <defs>
                  <linearGradient id="fx-spark" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0e89c8" stopOpacity="0.5" />
                    <stop offset="100%" stopColor="#0e89c8" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M0 70 L26 58 L52 64 L78 40 L104 48 L130 28 L156 36 L182 18 L208 26 L234 12 L260 20 V90 H0 Z"
                  fill="url(#fx-spark)"
                />
                <path
                  d="M0 70 L26 58 L52 64 L78 40 L104 48 L130 28 L156 36 L182 18 L208 26 L234 12 L260 20"
                  fill="none"
                  stroke="#0e89c8"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
              <div className="mt-[12px] space-y-[8px]">
                {["M-Pesa · ORDER-10234", "Card · ORDER-10235"].map((r) => (
                  <div key={r} className="flex items-center justify-between gap-3">
                    <span className="truncate text-[11px] text-white/60">{r}</span>
                    <span className="size-[6px] shrink-0 rounded-full bg-fx-green" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="mx-auto h-[10px] w-[64%] rounded-b-[8px] bg-[#2a2a30]" />

      {/* Phone showing the checkout, overlapping the laptop's lower-left. */}
      <div className="absolute -bottom-[6px] left-0 w-[124px] rounded-[18px] border-[5px] border-[#1b1b1f] bg-white shadow-[0_14px_30px_rgb(1_27_51/0.28)] sm:-left-[10px] sm:w-[140px]">
        <div className="rounded-[13px] bg-white px-[12px] py-[14px]">
          <p className="text-[10px] uppercase tracking-[0.08em] text-fx-navy/60">Pay TrioPay</p>
          <p className="numeric mt-[2px] text-[17px] font-semibold text-fx-navy">KES 2,500</p>
          <div className="mt-[10px] space-y-[6px]">
            <span className="flex h-[24px] items-center rounded-[4px] bg-fx-green px-[8px] text-[10px] font-semibold text-white">
              M-Pesa
            </span>
            <span className="flex h-[24px] items-center rounded-[4px] border border-fx-line px-[8px] text-[10px] text-fx-navy">
              Airtel Money
            </span>
            <span className="flex h-[24px] items-center rounded-[4px] border border-fx-line px-[8px] text-[10px] text-fx-navy">
              Card
            </span>
          </div>
          <span className="mt-[10px] block h-[26px] rounded-full bg-fx-navy" />
        </div>
      </div>
    </div>
  );
}

export function WithoutCompromise() {
  return (
    <section className="bg-white">
      <div className={cn("page-container lg:pr-0", fxPad)}>
        <h2 className={cn(fxH2, "text-center text-fx-navy")}>Get paid without compromise</h2>
        <p className={cn(fxBody, "mt-[10px] text-center text-fx-navy")}>
          Our checkout, dashboard and API give you every possible edge.
        </p>
        <div className="mt-[40px] grid items-center gap-[40px] lg:grid-cols-2 lg:gap-[60px]">
          <div>
            <ul className="space-y-[26px]">
              {platforms.map((p) => (
                <li key={p.title}>
                  {/* Ink, the hero's background colour, rather than fx-blue. */}
                  <p className="flex items-center gap-[12px]">
                    <p.icon size={22} strokeWidth={1.4} className="shrink-0 text-ink" aria-hidden />
                    <span className={cn(fxH3, "text-ink")}>{p.title}</span>
                  </p>
                  <p className={cn(fxBody, "mt-[8px] pl-[34px] text-fx-navy")}>{p.body}</p>
                </li>
              ))}
            </ul>
            <OutlinePill to="/integration" className="mt-[30px]">
              Choose how to integrate
            </OutlinePill>
          </div>
          <img src="/triopay.png" alt="TrioPay" loading="lazy" className="scale-[1.3]" />
        </div>
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────────────── 7. the API, on navy */

const CODE_TABS = ["node", "php", "python", "curl"] as const;

const CODE_SNIPPETS: Record<(typeof CODE_TABS)[number], string> = {
  node: `import TrioPay from "triopay-node";

const triopay = new TrioPay(process.env.TRIOPAY_SECRET);

const payment = await triopay.payments.create(
  {
    amount: 500000, // KES 5,000.00 in minor units
    currency: "KES",
    email: "customer@example.com",
    reference: "ORDER-12345",
    payment_method: "mpesa",
  },
  { idempotencyKey: "ORDER-12345" },
);

console.log(payment.checkout_url); // send the customer here
// => https://pay.triopay.io/ORDER-12345`,
  php: `$triopay = new \\TrioPay\\Client($_ENV['TRIOPAY_SECRET']);

$payment = $triopay->payments->create([
    'amount' => 500000, // KES 5,000.00 in minor units
    'currency' => 'KES',
    'email' => 'customer@example.com',
    'reference' => 'ORDER-12345',
    'payment_method' => 'mpesa',
], ['idempotency_key' => 'ORDER-12345']);

// => $payment->checkout_url`,
  python: `import os
import triopay

client = triopay.Client(api_key=os.environ["TRIOPAY_SECRET"])

payment = client.payments.create(
    amount=500000,  # KES 5,000.00 in minor units
    currency="KES",
    email="customer@example.com",
    reference="ORDER-12345",
    payment_method="mpesa",
    idempotency_key="ORDER-12345",
)

print(payment.checkout_url)
# => https://pay.triopay.io/ORDER-12345`,
  curl: `curl https://api.triopay.io/api/v1/payments \\
  -H "Authorization: Bearer $TRIOPAY_SECRET" \\
  -H "Idempotency-Key: ORDER-12345" \\
  -d '{
    "amount": 500000,
    "currency": "KES",
    "email": "customer@example.com",
    "reference": "ORDER-12345",
    "payment_method": "mpesa"
  }'`,
};

function highlightCode(code: string, lang: string) {
  const tokens = code.split(/(\s+)/);
  return (
    <>
      {tokens.map((token, i) => {
        if (!token.trim()) return <span key={i}>{token}</span>;

        const isKeyword =
          /^(import|from|const|let|var|function|return|if|else|for|while|async|await|try|catch|new|class|extends|super|this|typeof|instanceof|in|of|public|private|protected|static|export|default|interface|type|enum|then|finally|throw|switch|case|break|continue|do|yield|delete|void|with|debugger)\b/.test(
            token,
          );
        const isString = /^('.*?'|".*?"|`.*?`)$/.test(token);
        const isNumber = /^\d+(\.\d+)?$/.test(token);
        const isComment = /^\/\/.*$/.test(token) || /^\/\*/.test(token) || /\*\/$/.test(token);
        const isFunction = /^[a-zA-Z_$][\w$]*(?=\s*\()/.test(token);
        const isOperator = /^[=+\-*/%<>!&|^~?:]+$/.test(token);
        const isPunctuation = /^[{}()[\],.;]+$/.test(token);
        const isVariable = /^\$\w+/.test(token);

        let colorClass = "text-gray-800";
        if (isComment) colorClass = "text-gray-500 italic";
        else if (isString) colorClass = "text-emerald-700";
        else if (isNumber) colorClass = "text-amber-700";
        else if (isKeyword) colorClass = "text-fuchsia-700";
        else if (isFunction) colorClass = "text-blue-700";
        else if (isOperator) colorClass = "text-gray-600";
        else if (isPunctuation) colorClass = "text-gray-500";
        else if (isVariable) colorClass = "text-cyan-700";

        if (lang === "curl") {
          if (/^-H|^-d|^curl/.test(token)) colorClass = "text-fuchsia-700";
          else if (/^https?:\/\//.test(token)) colorClass = "text-emerald-700";
          else if (/^\$/.test(token)) colorClass = "text-cyan-700";
          else if (/^"[^"]*":/.test(token)) colorClass = "text-blue-700";
          else if (/^"[^"]*"$/.test(token)) colorClass = "text-emerald-700";
        }

        if (lang === "php" && /^\$[\w_]+/.test(token)) colorClass = "text-cyan-700";

        if (lang === "python" && /^def|^class|^import|^from|^as|^with|^lambda/.test(token)) {
          colorClass = "text-fuchsia-700";
        }

        return (
          <span key={i} className={colorClass}>
            {token}
          </span>
        );
      })}
    </>
  );
}

/** Copy-to-clipboard control for the code panel's title bar. */
function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1200);
        } catch {
          /* clipboard blocked — nothing to report */
        }
      }}
      className="inline-flex items-center gap-1.5 rounded-md border border-black/10 bg-white px-3 py-1.5 text-[12px] font-medium text-fx-navy/70 transition-colors hover:border-fx-navy/30 hover:text-fx-navy"
    >
      {copied ? <Check className="size-3.5 text-fx-green" /> : <Copy className="size-3.5" />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

/** The file each sample is shown as, with its language's colour dot. */
const CODE_FILES: Record<(typeof CODE_TABS)[number], { name: string; dot: string }> = {
  node: { name: "payment.js", dot: "bg-[#f7df1e]" },
  php: { name: "payment.php", dot: "bg-[#8892bf]" },
  python: { name: "payment.py", dot: "bg-[#3776ab]" },
  curl: { name: "payment.sh", dot: "bg-[#89e051]" },
};

/**
 * Tabbed SDK samples in a light macOS editor window: the MacBook's traffic
 * lights (as in DeviceShot), then one file tab per language on a grey title
 * bar. The active tab is the editor's white, so it runs straight into the
 * code below it, as file tabs do in a Mac editor.
 */
function CodePanel() {
  const [tab, setTab] = useState<(typeof CODE_TABS)[number]>("node");
  return (
    <div className="overflow-hidden rounded-[10px] bg-white shadow-[0_18px_44px_rgb(1_27_51/0.12)] ring-1 ring-black/10">
      <div className="flex items-stretch bg-[#ececef]">
        <div className="flex shrink-0 items-center gap-[7px] px-[14px]" aria-hidden>
          <span className="size-[11px] rounded-full bg-[#ff5f57]" />
          <span className="size-[11px] rounded-full bg-[#febc2e]" />
          <span className="size-[11px] rounded-full bg-[#28c840]" />
        </div>
        <div role="tablist" aria-label="Code samples" className="flex min-w-0 overflow-x-auto">
          {CODE_TABS.map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={cn(
                "flex shrink-0 items-center gap-[7px] border-r border-black/[0.08] px-[14px] py-[10px] font-mono text-[12px] transition-colors",
                tab === t
                  ? "bg-white text-fx-navy"
                  : "text-fx-navy/55 hover:bg-black/[0.04] hover:text-fx-navy",
              )}
            >
              <span
                className={cn("size-[7px] shrink-0 rounded-full", CODE_FILES[t].dot)}
                aria-hidden
              />
              {CODE_FILES[t].name}
            </button>
          ))}
        </div>
        <div className="ml-auto flex shrink-0 items-center pl-2 pr-[10px]">
          <CopyButton text={CODE_SNIPPETS[tab]} />
        </div>
      </div>
      <pre className="font-mono overflow-x-auto p-6 text-[13px] leading-relaxed text-gray-800">
        {highlightCode(CODE_SNIPPETS[tab], tab)}
      </pre>
    </div>
  );
}

export function DeveloperSection() {
  return (
    <section className="relative overflow-hidden bg-white">
      <div
        className={cn(
          // The code panel takes the wider column, so all four file tabs and
          // the longest line fit without scrolling. Below xl there is not room
          // for that beside the copy, so the two stack.
          "page-container relative grid items-center gap-[40px] xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] xl:gap-[60px]",
          fxPad,
        )}
      >
        <CodePanel />
        <div>
          <h2 className={cn(fxH2, "text-fx-navy")}>Build it your way with the TrioPay API</h2>
          <p className={cn(fxBody, "mt-[20px] text-fx-navy")}>
            Developers love our clear, predictable APIs. Build anything from a weekend project to a
            product serving hundreds of thousands of customers.
          </p>
          <p className={cn(fxBody, "mt-[14px] text-fx-navy")}>
            Collect one-time and recurring payments, send instant payouts to M-Pesa and banks, and
            test everything in a sandbox that never moves real money.
          </p>
          <OutlinePill to="/developers" className="mt-[28px]">
            Explore the quickstart
          </OutlinePill>
        </div>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────── 8. the rate table with tabs */

const RATE_TABS = ["All", "Mobile money", "Cards", "Payouts"] as const;
type RateTab = (typeof RATE_TABS)[number];

const rates: {
  method: string;
  tab: Exclude<RateTab, "All">;
  fee: string;
  cap: string;
  charged: string;
  detail: string;
}[] = [
  {
    method: "M-Pesa (STK push, Paybill, Till)",
    tab: "Mobile money",
    fee: "1.5%",
    cap: "KES 300",
    charged: "Per successful payment",
    detail:
      "Your customer approves a prompt on their phone with their M-Pesa PIN. Settles T+1 to your bank account or M-Pesa wallet, net of fees.",
  },
  {
    method: "Airtel Money",
    tab: "Mobile money",
    fee: "1.5%",
    cap: "KES 300",
    charged: "Per successful payment",
    detail:
      "Same API call and checkout as M-Pesa, so supporting both rails costs you no extra work. Settles T+1.",
  },
  {
    method: "Local cards (Visa, Mastercard)",
    tab: "Cards",
    fee: "2.9%",
    cap: "KES 500",
    charged: "Per successful charge",
    detail:
      "Cards issued in Kenya, with 3D Secure. Card data never touches your servers, so your PCI scope stays small.",
  },
  {
    method: "International cards",
    tab: "Cards",
    fee: "3.8%",
    cap: "No cap",
    charged: "Per successful charge",
    detail:
      "Charge international cards in KES or USD, and settle into a Kenya-based USD account if you prefer.",
  },
  {
    method: "Payout to an M-Pesa wallet",
    tab: "Payouts",
    fee: "KES 20 – 60",
    cap: "Flat fee",
    charged: "Per payout, banded by amount",
    detail: "KES 20 up to KES 1,500, KES 40 up to KES 20,000, and KES 60 above that.",
  },
  {
    method: "Payout to a Paybill or Till",
    tab: "Payouts",
    fee: "KES 40 – 350",
    cap: "Flat fee",
    charged: "Per payout, banded by amount",
    detail:
      "From KES 40 on small payouts up to KES 350 on payouts of a million shillings and above.",
  },
  {
    method: "Payout to a bank account",
    tab: "Payouts",
    fee: "KES 80 – 350",
    cap: "Flat fee",
    charged: "Per payout, banded by amount",
    detail:
      "From KES 80 up to KES 10,000, and KES 350 on payouts of a million shillings and above.",
  },
];

export function RateTable() {
  const [tab, setTab] = useState<RateTab>("All");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);

  const q = query.trim().toLowerCase();
  const filtered = rates.filter(
    (r) => (tab === "All" || r.tab === tab) && (!q || r.method.toLowerCase().includes(q)),
  );
  const visible = showAll ? filtered : filtered.slice(0, 5);

  return (
    <section className="bg-fx-bg">
      <div className={cn("page-container", fxPad)}>
        <h2 className={cn(fxH2, "text-center text-fx-navy")}>
          Transparent pricing on every payment method
        </h2>

        <div className="mt-[34px] overflow-hidden rounded-none bg-[#f1f1f3]">
          <div className="custom-scrollbar flex overflow-x-auto bg-ink">
            {RATE_TABS.map((t) => (
              <button
                key={t}
                onClick={() => {
                  setTab(t);
                  setShowAll(false);
                }}
                aria-pressed={tab === t}
                className={cn(
                  "relative whitespace-nowrap px-[26px] py-[22px] text-[16px] transition-colors",
                  tab === t ? "font-medium text-white" : "text-white/80 hover:text-white",
                )}
              >
                {t}
                {tab === t ? (
                  <span className="absolute inset-x-[26px] bottom-0 h-[3px] bg-white" aria-hidden />
                ) : null}
              </button>
            ))}
          </div>

          <div className="px-[18px] py-[22px] sm:px-[30px]">
            <label className="relative block w-full sm:w-[300px]">
              <span className="sr-only">Search payment methods</span>
              <Search
                size={16}
                className="pointer-events-none absolute left-[14px] top-1/2 -translate-y-1/2 text-fx-navy/40"
                aria-hidden
              />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search payment methods"
                className="h-[40px] w-full rounded-full border border-fx-line pl-[38px] pr-[14px] text-[15px] text-fx-navy outline-none placeholder:text-fx-navy/40 focus:border-fx-blue"
              />
            </label>

            <table className="mt-[18px] w-full table-fixed text-left">
              <caption className="sr-only">TrioPay fees by payment method</caption>
              <colgroup>
                <col />
                <col className="w-[96px]" />
                <col className="hidden w-[110px] sm:table-column" />
                <col className="hidden w-[220px] md:table-column" />
                <col className="w-[40px]" />
              </colgroup>
              <thead>
                <tr className="border-b border-fx-line text-[14px] text-fx-navy/70">
                  <th scope="col" className="py-[12px] pr-[12px] font-normal">
                    Payment method
                  </th>
                  <th scope="col" className="py-[12px] pr-[12px] font-normal">
                    Fee
                  </th>
                  <th scope="col" className="hidden py-[12px] pr-[12px] font-normal sm:table-cell">
                    Capped at
                  </th>
                  <th scope="col" className="hidden py-[12px] pr-[12px] font-normal md:table-cell">
                    Charged
                  </th>
                  <th scope="col">
                    <span className="sr-only">Details</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {visible.map((r) => (
                  <Fragment key={r.method}>
                    <tr
                      tabIndex={0}
                      role="button"
                      aria-expanded={open === r.method}
                      onClick={() => setOpen(open === r.method ? null : r.method)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setOpen(open === r.method ? null : r.method);
                        }
                      }}
                      className={cn(
                        "cursor-pointer border-b border-fx-line/70 text-[15px] focus:outline-none focus-visible:bg-fx-bg",
                        open === r.method && "border-b-0",
                      )}
                    >
                      <td className="py-[16px] pr-[12px] text-fx-blue">{r.method}</td>
                      <td className="numeric py-[16px] pr-[12px] text-fx-navy">{r.fee}</td>
                      <td className="numeric hidden py-[16px] pr-[12px] text-fx-navy sm:table-cell">
                        {r.cap}
                      </td>
                      <td className="hidden py-[16px] pr-[12px] text-fx-navy md:table-cell">
                        {r.charged}
                      </td>
                      <td className="py-[16px] text-right">
                        <ChevronDown
                          size={18}
                          className={cn(
                            "inline-block text-fx-navy/50 transition-transform",
                            open === r.method && "rotate-180",
                          )}
                          aria-hidden
                        />
                      </td>
                    </tr>
                    {open === r.method ? (
                      <tr className="border-b border-fx-line/70">
                        <td
                          colSpan={5}
                          className="pb-[16px] text-[16px] leading-[22px] text-fx-navy/80"
                        >
                          {r.detail}
                        </td>
                      </tr>
                    ) : null}
                  </Fragment>
                ))}
                {visible.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-[26px] text-center text-[15px] text-fx-navy/70">
                      No payment method matches “{query}”.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>

            {filtered.length > 5 ? (
              <div className="mt-[8px] flex justify-center">
                <button
                  onClick={() => setShowAll((v) => !v)}
                  className="inline-flex items-center gap-[8px] py-[10px] text-[15px] text-fx-navy"
                >
                  {showAll ? "Show less" : "Show more"}
                  <ChevronDown
                    size={16}
                    className={cn("transition-transform", showAll && "rotate-180")}
                    aria-hidden
                  />
                </button>
              </div>
            ) : null}
          </div>
        </div>

        <p className="mt-[16px] text-[14px] text-fx-navy/70">
          Fees are deducted from each successful transaction before settlement, so you never get an
          invoice. <FxLink to="/pricing">See the full pricing page</FxLink> for volume discounts.
        </p>
      </div>
    </section>
  );
}

/* ───────────────────────────────────────────── 9. tailored content picker */

type Audience = "new" | "growing" | "developer";

const AUDIENCES: { id: Audience; label: string }[] = [
  { id: "new", label: "new to accepting payments" },
  { id: "growing", label: "running a growing business" },
  { id: "developer", label: "a developer" },
];

const tailored: Record<
  Audience,
  {
    tab: string;
    icon: typeof Smartphone;
    title: string;
    body: ReactNode;
    cta: { label: string; to: string };
    img: string;
    alt: string;
  }[]
> = {
  new: [
    {
      tab: "Getting started",
      icon: Rocket,
      title: "Open a free account",
      body: (
        <>
          Sign up, tell us about your business, and start testing in a sandbox the same day. There
          is nothing to pay until you take your first real payment.
        </>
      ),
      cta: { label: "Create a free account", to: "/register" },
      img: "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&w=1200&q=70",
      alt: "A laptop on a desk",
    },
    {
      tab: "Getting paid",
      icon: Link2,
      title: "Get paid without a website",
      body: (
        <>
          Create a payment link or a storefront, share it on WhatsApp, and your customer pays with
          M-Pesa, Airtel Money or a card. <FxLink to="/how-it-works">See how it works</FxLink>.
        </>
      ),
      cta: { label: "See how payments work", to: "/how-it-works" },
      img: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1200&q=70",
      alt: "A customer paying at a shop counter",
    },
    {
      tab: "What it costs",
      icon: CreditCard,
      title: "Pay only when you get paid",
      body: (
        <>
          1.5% on mobile money, 2.9% on local cards, capped so big payments stay cheap. No setup
          fees and nothing charged on failed payments.
        </>
      ),
      cta: { label: "See full pricing", to: "/pricing" },
      img: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1200&q=70",
      alt: "Paperwork and a calculator on a desk",
    },
    {
      tab: "Going live",
      icon: ShieldCheck,
      title: "The pre-launch checklist",
      body: (
        <>
          Verify your business, add a payout account and run a test payment on every rail before you
          switch to live keys.
        </>
      ),
      cta: { label: "Read the guides", to: "/guides" },
      img: "https://images.unsplash.com/photo-1554224154-26032ffc0d07?auto=format&fit=crop&w=1200&q=70",
      alt: "A desk with documents and a phone",
    },
  ],
  growing: [
    {
      tab: "Reconciliation",
      icon: FileSpreadsheet,
      title: "Close your books in minutes",
      body: (
        <>
          Every shilling posts as a balanced double-entry in an immutable ledger, and the settlement
          report matches your bank statement line for line.
        </>
      ),
      cta: { label: "See how it works", to: "/how-it-works" },
      img: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1200&q=70",
      alt: "Paperwork and a calculator on a desk",
    },
    {
      tab: "Payouts",
      icon: Send,
      title: "Pay suppliers and staff",
      body: (
        <>
          Send money out to M-Pesa wallets, Paybills, Tills and bank accounts, for a flat fee banded
          by amount rather than a percentage.
        </>
      ),
      cta: { label: "See payout fees", to: "/pricing" },
      img: "https://images.unsplash.com/photo-1580519542036-c47de6196ba5?auto=format&fit=crop&w=1200&q=70",
      alt: "Bank notes from several countries",
    },
    {
      tab: "Going global",
      icon: Globe2,
      title: "Hold and convert currencies",
      body: (
        <>
          Collect in Nairobi, hold USD, EUR or GBP, and pay suppliers abroad at mid-market rates
          without a bank account in every city.
        </>
      ),
      cta: { label: "Why TrioPay", to: "/why" },
      img: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1200&q=70",
      alt: "A map, camera and notebook",
    },
    {
      tab: "Risk and rules",
      icon: Lock,
      title: "Built to hold real money",
      body: (
        <>
          Segregated settlement accounts, fraud scoring on every payment, and controls designed
          around the CBK&apos;s payment service provider framework.
        </>
      ),
      cta: { label: "Read about compliance", to: "/compliance" },
      img: "https://images.unsplash.com/photo-1604594849809-dfedbc827105?auto=format&fit=crop&w=1200&q=70",
      alt: "Coins stacked on a surface",
    },
  ],
  developer: [
    {
      tab: "Quickstart",
      icon: Rocket,
      title: "First payment in one call",
      body: (
        <>
          Create a payment, send the customer to the returned checkout URL, and listen for the
          webhook. Typed SDKs for Node, PHP and Python.
        </>
      ),
      cta: { label: "Read the quickstart", to: "/developers" },
      img: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=70",
      alt: "A laptop showing code",
    },
    {
      tab: "API reference",
      icon: FileSpreadsheet,
      title: "Every endpoint, documented",
      body: (
        <>
          Payments, refunds, payouts, customers and webhooks, with request and response examples for
          each one.
        </>
      ),
      cta: { label: "Open the API reference", to: "/docs/api" },
      img: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=70",
      alt: "An analytics dashboard on a tablet",
    },
    {
      tab: "Testing",
      icon: Smartphone,
      title: "A sandbox that behaves",
      body: (
        <>
          Test keys never move real money, and the STK simulator lets you approve, decline or time
          out a prompt without touching a phone.
        </>
      ),
      cta: { label: "Read the docs", to: "/docs" },
      img: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=1200&q=70",
      alt: "A phone on a desk",
    },
    {
      tab: "Webhooks",
      icon: Send,
      title: "Events you can replay",
      body: (
        <>
          Every event is signed and carries a unique id, retries back off over five attempts, and
          you can replay any delivery from the dashboard.
        </>
      ),
      cta: { label: "See the webhook guide", to: "/docs" },
      img: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=70",
      alt: "A laptop showing code",
    },
  ],
};

export function TailoredContent() {
  const [audience, setAudience] = useState<Audience>("new");
  const [tab, setTab] = useState(0);
  const items = tailored[audience];
  const item = items[Math.min(tab, items.length - 1)]!;

  return (
    <section className="bg-white">
      <div className={cn("page-container", fxPad)}>
        <h2 className={cn(fxH2, "text-fx-navy")}>Choose what fits your business</h2>
        <p className={cn(fxH3, "mt-[10px] text-fx-navy")}>Where are you starting from?</p>

        <div className="mt-[22px] flex flex-wrap items-center gap-[14px]">
          <p className={cn(fxH3, "text-fx-navy")}>I&apos;m</p>
          <span className="relative">
            <select
              aria-label="Your situation"
              value={audience}
              onChange={(e) => {
                setAudience(e.target.value as Audience);
                setTab(0);
              }}
              className="h-[44px] appearance-none rounded-full border-2 border-fx-navy bg-white pl-[20px] pr-[44px] text-[17px] text-fx-navy outline-none sm:text-[20px]"
            >
              {AUDIENCES.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.label}
                </option>
              ))}
            </select>
            <ChevronDown
              size={18}
              className="pointer-events-none absolute right-[16px] top-1/2 -translate-y-1/2 text-fx-navy"
              aria-hidden
            />
          </span>
          <p className={cn(fxH3, "text-fx-navy")}>and looking for:</p>
          <GreenPill to="/register" className="ml-auto">
            Create a free account
          </GreenPill>
        </div>

        <div className="mt-[28px] overflow-hidden rounded-[8px] border border-fx-line bg-white shadow-[0_2px_18px_rgb(1_27_51/0.06)]">
          <div className="custom-scrollbar grid grid-flow-col overflow-x-auto">
            {items.map((t, i) => (
              <button
                key={t.tab}
                onClick={() => setTab(i)}
                aria-pressed={i === tab}
                className={cn(
                  "flex min-w-[170px] flex-col items-center gap-[8px] px-[18px] py-[18px] text-[15px] transition-colors",
                  i === tab
                    ? "bg-white text-fx-navy"
                    : "bg-[linear-gradient(90deg,#11377c_0%,#1e95cb_100%)] text-white/90 hover:text-white",
                )}
              >
                <t.icon size={20} strokeWidth={1.5} aria-hidden />
                {t.tab}
              </button>
            ))}
          </div>

          <div className="grid items-center gap-[26px] p-[24px] sm:p-[34px] lg:grid-cols-2">
            <div>
              <h3 className={cn(fxH3, "text-fx-navy")}>{item.title}</h3>
              <p className={cn(fxBody, "mt-[12px] text-fx-navy")}>{item.body}</p>
              <OutlinePill to={item.cta.to} className="mt-[22px]">
                {item.cta.label}
              </OutlinePill>
            </div>
            <img
              src={item.img}
              alt={item.alt}
              loading="lazy"
              className="h-[240px] w-full rounded-[4px] object-cover lg:h-[280px]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ──────────────────────────────────── 10. articles, with the gradient banner */

const articles = [
  {
    title: "Why STK push fails, and how we got success rates above 92%",
    category: "Engineering & design",
    date: "Sep 12, 2026",
    img: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=900&q=70",
    alt: "A phone on a desk",
  },
  {
    title: "Introducing instant payouts to Paybill and Till numbers",
    category: "Product updates",
    date: "Aug 28, 2026",
    img: "https://images.unsplash.com/photo-1604594849809-dfedbc827105?auto=format&fit=crop&w=900&q=70",
    alt: "Stacked coins",
  },
  {
    title: "A merchant's guide to T+1 settlement in Kenya",
    category: "Payments 101",
    date: "Aug 14, 2026",
    img: "https://images.unsplash.com/photo-1554224154-26032ffc0d07?auto=format&fit=crop&w=900&q=70",
    alt: "Documents and a phone on a desk",
  },
];

export function LatestArticles() {
  return (
    <>
      <section className="bg-white">
        <div className="page-container pb-[40px] pt-[56px] lg:pt-[80px]">
          <h2 className={cn(fxH2, "text-fx-navy")}>Latest articles</h2>
          <div className="mt-[30px] grid gap-[24px] md:grid-cols-3">
            {articles.map((a) => (
              <Link
                key={a.title}
                to="/blog"
                className="group overflow-hidden rounded-none bg-[#f1f1f3] transition-transform hover:-translate-y-[3px]"
              >
                <img
                  src={a.img}
                  alt={a.alt}
                  loading="lazy"
                  className="h-[190px] w-full object-cover"
                />
                <div className="px-[20px] py-[22px]">
                  <h3 className="text-[24px] font-bold leading-[30px] text-fx-navy group-hover:underline">
                    {a.title}
                  </h3>
                  <p className="mt-[16px] text-[14px] leading-[20px] text-fx-navy/70">{a.date}</p>
                  <span className="mt-[12px] inline-flex rounded-[4px] border border-fx-navy/40 px-[8px] py-[3px] text-[12px] uppercase tracking-[0.04em] text-fx-navy/80">
                    {a.category}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* forex.com's banner, on the white of the articles above it. */}
      <div className="bg-white">
        <div className="page-container">
          <div className="flex flex-col gap-[18px] rounded-[8px] bg-ink px-[26px] py-[26px] sm:flex-row sm:items-center sm:justify-between sm:px-[34px]">
            <div>
              <p className="text-[24px] font-medium text-white">Stay one step ahead</p>
              <p className="mt-[6px] text-[16px] text-white/85">
                Payments in Kenya move fast. Get product news and guides as they land.
              </p>
            </div>
            <Link
              to="/blog"
              className="inline-flex h-[44px] shrink-0 items-center justify-center rounded-full bg-white px-[24px] text-[14px] font-medium uppercase tracking-[0.03em] text-fx-navy transition-colors hover:bg-white/90"
            >
              News and guides
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}

/* ────────────────────────────────────────────────────────────── 11. trust */

const trustBadges = [
  {
    icon: ShieldCheck,
    title: "Segregated customer funds",
    body: "Merchant balances are held in ring-fenced settlement accounts, separate from our operating capital.",
  },
  {
    icon: Lock,
    title: "Encrypted end to end",
    body: "TLS in transit, encryption at rest, and card data that never touches your servers.",
  },
  {
    icon: Check,
    title: "CBK PSP guidelines",
    body: "Built around the Central Bank of Kenya's payment service provider framework and its KYC rules.",
  },
];

export function TrustSection() {
  return (
    <section className="bg-white">
      <div
        className={cn(
          "page-container grid gap-[40px] lg:grid-cols-2 lg:gap-[60px]",
          "pb-[56px] pt-[46px] lg:pb-[80px]",
        )}
      >
        <div>
          <h2 className={cn(fxH2, "max-w-[420px] text-fx-navy")}>Money you can depend on</h2>
          <p className={cn(fxBody, "mt-[18px] text-fx-navy")}>
            Balances sit in ring-fenced settlement accounts, every transaction posts as a balanced
            double-entry in an immutable ledger, and balances are never derived from a raw sum over
            transactions.
          </p>
          <OutlinePill to="/compliance" className="mt-[26px]">
            About our compliance
          </OutlinePill>
        </div>
        <ul className="space-y-[24px]">
          {trustBadges.map((b) => (
            <li key={b.title} className="flex gap-[16px]">
              <b.icon
                size={26}
                strokeWidth={1.3}
                className="mt-[2px] shrink-0 text-fx-blue"
                aria-hidden
              />
              <span>
                <span className={cn(fxH3, "block text-fx-navy")}>{b.title}</span>
                <span className={cn(fxBody, "mt-[6px] block text-fx-navy")}>{b.body}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────── 12. FAQ */

const faqs = [
  {
    q: "How fast do I actually get paid?",
    a: "Successful transactions settle T+1 by default — funds land in your bank or M-Pesa till the next business day, net of fees. Faster settlement schedules are available on request.",
  },
  {
    q: "What are the fees?",
    a: "1.5% on M-Pesa and Airtel Money, 2.9% on local cards and 3.8% on international cards. Fees are capped at KES 300 on mobile money and KES 500 on local cards. No setup fees, no monthly minimums.",
  },
  {
    q: "Is my customers' money safe?",
    a: "Yes. Customer funds are held in segregated settlement accounts, every transaction posts as a balanced double-entry in an immutable ledger, and balances are never derived from a raw SUM over transactions.",
  },
  {
    q: "Do you support Airtel Money and cards, or just M-Pesa?",
    a: "All three, behind one API and one hosted checkout: M-Pesa STK push, Airtel Money, and Visa/Mastercard — local and international.",
  },
  {
    q: "How do I test before going live?",
    a: "Every account gets sandbox pk_test / sk_test keys that never move real money, plus an STK push simulator so you can test the full flow without a real phone.",
  },
  {
    q: "What happens if I accidentally send the same payment request twice?",
    a: "Every mutating endpoint requires an Idempotency-Key. A retried request with the same key returns the original payment instead of charging the customer again.",
  },
];

export function FaqSection() {
  return (
    <section className="bg-fx-bg relative overflow-hidden">
      <img
        src="/faq.png"
        alt=""
        className="absolute left-[70%] top-1/2 -translate-y-1/2 h-[75%] object-contain"
      />
      <div className={cn(fxPad, "relative z-10")}>
        <h2 className={cn(fxH2, "text-center text-fx-navy")}>Frequently asked questions</h2>
        <p className={cn(fxBody, "mx-auto mt-[10px] max-w-[620px] text-center text-fx-navy")}>
          Can&apos;t find what you are looking for? Visit the <FxLink to="/help">help desk</FxLink>{" "}
          or <FxLink to="/contact">start a chat with our support team</FxLink>.
        </p>
        <Accordion type="single" collapsible className="mx-auto mt-[30px] max-w-[860px]">
          {faqs.map((f, i) => (
            <AccordionItem
              key={f.q}
              value={`faq-${i}`}
              className="mb-[14px] overflow-hidden rounded-[8px] border-0 bg-[#f1f1f3] shadow-[0_1px_2px_rgb(1_27_51/0.04)]"
            >
              <AccordionTrigger className="px-[24px] py-[22px] text-left text-[17px] font-medium text-fx-navy hover:no-underline">
                {f.q}
              </AccordionTrigger>
              <AccordionContent className="px-[24px] pb-[22px] text-[16px] leading-[26px] text-fx-navy/80">
                {f.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────── 13. numbered account strip */

const steps = [
  { n: "1", title: "Apply", body: "for a free account" },
  { n: "2", title: "Integrate", body: "in an afternoon" },
  { n: "3", title: "Get paid", body: "on every rail" },
];

/**
 * Ink, matching SiteFooter directly below it, so the band and the footer read
 * as one continuous dark surface at the foot of the page.
 */
export function StepsBand() {
  return (
    <section className="bg-ink">
      <div className="page-container grid gap-[34px] py-[56px] lg:grid-cols-2 lg:items-center">
        <ol className="flex items-start justify-between gap-[12px] sm:justify-start sm:gap-[26px]">
          {steps.map((s, i) => (
            <li key={s.n} className="flex items-start gap-[12px] sm:gap-[26px]">
              <div className="text-center text-white">
                <p className="text-[38px] font-light leading-none sm:text-[46px]">{s.n}</p>
                <p className="mt-[10px] text-[17px] font-medium">{s.title}</p>
                <p className="text-[14px] text-white/80">{s.body}</p>
              </div>
              {i < steps.length - 1 ? (
                <span className="mt-[24px] hidden h-px w-[60px] bg-white/40 sm:block" aria-hidden />
              ) : null}
            </li>
          ))}
        </ol>
        <div className="lg:text-right">
          {/* Sized to stay on one line beside the three numbered steps. */}
          <p className="whitespace-nowrap text-[24px] font-light leading-[1.2] text-white sm:text-[30px] lg:text-[34px]">
            Open your account today
          </p>
          <div className="mt-[16px] flex flex-wrap gap-[12px] lg:justify-end">
            <GreenPill to="/register">Create a free account</GreenPill>
            <OutlinePill to="/contact" tone="white">
              Contact sales
            </OutlinePill>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ──────────────────────────── 14. the one-line CTA banner, used twice */

/**
 * forex.com's slim gradient banner: one line of copy, one white pill. It sits
 * between sections rather than inside one, so it brings its own padding.
 */
export function CtaBanner({ text, label, to }: { text: string; label: string; to: string }) {
  return (
    <div className="bg-white">
      <div className="page-container py-[30px]">
        <div className="flex flex-col gap-[16px] rounded-[8px] bg-ink px-[26px] py-[26px] sm:flex-row sm:items-center sm:justify-between sm:px-[40px]">
          <p className="text-[24px] leading-[30px] text-white">{text}</p>
          <Link
            to={to}
            className="inline-flex h-[44px] shrink-0 items-center justify-center rounded-full bg-white px-[24px] text-[14px] font-medium uppercase tracking-[0.03em] text-fx-navy transition-colors hover:bg-white/90"
          >
            {label}
          </Link>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────── 15. six tools, in an icon grid */

const tools = [
  {
    icon: Activity,
    title: "A live payments feed",
    body: "Watch M-Pesa, Airtel Money and card payments land as they happen, with the status of every attempt.",
  },
  {
    icon: RefreshCw,
    title: "Refunds in two clicks",
    body: "Refund in full or in part from the transaction itself, and follow it until the money is back.",
  },
  {
    icon: Receipt,
    title: "Settlement reports",
    body: "Export the report that matches your bank statement line for line, ready for your accountant.",
  },
  {
    icon: Link2,
    title: "Payment links and pages",
    body: "Create a page, share the link, get paid. No developer and no website needed.",
  },
  {
    icon: Users,
    title: "Team roles and audit logs",
    body: "Give each colleague the access they need, and see who did what and when.",
  },
  {
    icon: Webhook,
    title: "Webhooks and API keys",
    body: "Signed events you can replay, and separate test and live keys for every environment.",
  },
];

export function ToolsGrid() {
  return (
    <section className="bg-fx-bg">
      <div className={cn("page-container", fxPad)}>
        <h2 className={cn(fxH2, "text-center text-fx-navy")}>
          Everything you need, in one dashboard
        </h2>
        <div className="mt-[40px] grid gap-x-[40px] gap-y-[36px] sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((t) => (
            <div key={t.title}>
              <t.icon size={30} strokeWidth={1.3} className="text-fx-blue" aria-hidden />
              <h3 className="mt-[14px] text-[20px] leading-[26px] text-fx-navy">{t.title}</h3>
              <p className="mt-[8px] text-[16px] leading-[25px] text-fx-navy">{t.body}</p>
            </div>
          ))}
        </div>
        <div className="mt-[40px] flex justify-center">
          <GreenPill to="/why">Explore the dashboard</GreenPill>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────────────────────── 16. the three-figure stats panel */

const stats = [
  {
    figure: "92%",
    sub: "+",
    body: "of M-Pesa prompts end in a completed payment after smart retries.*",
  },
  { figure: "T+1", sub: "", body: "Settlement to your bank account or M-Pesa wallet, by default." },
  { figure: "2,400", sub: "+", body: "Kenyan businesses already get paid with TrioPay." },
];

export function StatsPanel() {
  return (
    <section className="bg-fx-bg">
      <div className="page-container pb-[56px] lg:pb-[80px]">
        <div className="grid gap-[30px] rounded-[10px] bg-ink px-[30px] py-[40px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:px-[50px]">
          <div>
            <h2 className={cn(fxH2, "text-white")}>Payments that go through</h2>
            <p className={cn(fxBody, "mt-[16px] max-w-[360px] text-white/85")}>
              Smart retries, provider routing and a checkout your customers already know how to use.
            </p>
          </div>
          <dl className="grid gap-[26px] sm:grid-cols-3">
            {stats.map((s) => (
              <div key={s.figure}>
                <dt className="numeric text-[44px] font-semibold leading-none text-white">
                  {s.figure}
                  <span className="text-[26px] font-light">{s.sub}</span>
                </dt>
                <dd className="mt-[12px] text-[16px] leading-[22px] text-white/85">{s.body}</dd>
              </div>
            ))}
          </dl>
        </div>
        <p className="mt-[16px] text-[13px] leading-[20px] text-fx-navy/70">
          *Measured across M-Pesa STK push attempts on TrioPay after retries.{" "}
          <FxLink to="/blog">Read how we measure it</FxLink>. Settlement timing depends on your
          bank; T+1 is the default schedule and can be changed on request.
        </p>
      </div>
    </section>
  );
}

/* ─────────────────────────────────── 17. support and guidance, on navy */

const supportLinks = [
  {
    icon: Banknote,
    title: "Pricing and charges",
    body: "We are clear about what every payment costs, and what it never costs.",
    label: "Our pricing",
    to: "/pricing",
  },
  {
    icon: Wallet,
    title: "Ways to get paid",
    body: "M-Pesa, Airtel Money, cards, Pesalink and payment links, in one checkout.",
    label: "How payments work",
    to: "/how-it-works",
  },
  {
    icon: FileCode2,
    title: "Developer documentation",
    body: "Guides, the full API reference and SDKs for Node, PHP and Python.",
    label: "Read the docs",
    to: "/docs",
  },
  {
    icon: LifeBuoy,
    title: "Help when you need it",
    body: "A help desk that answers, and a human on the end of it when you need one.",
    label: "Help desk",
    to: "/help",
  },
];

const resources = [
  {
    title: "Merchant guides",
    body: "Get the most out of TrioPay. Step-by-step guides on going live, reconciling your books and handling disputes.",
    label: "See the guides",
    to: "/guides",
    img: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1000&q=70",
    alt: "Colleagues working together at a laptop",
  },
  {
    title: "Video tutorials",
    body: "Short walkthroughs of the dashboard, the checkout and your first integration, from the team that built them.",
    label: "Watch the tutorials",
    to: "/video-tutorials",
    img: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1000&q=70",
    alt: "A team reviewing figures at a table",
  },
];

export function SupportGuidance() {
  return (
    <section className="bg-ink">
      <div className={cn("page-container", fxPad)}>
        <h2 className={cn(fxH2, "text-center text-white")}>Get paid with support and guidance</h2>
        <div className="mt-[40px] grid gap-[30px] sm:grid-cols-2 lg:grid-cols-4">
          {supportLinks.map((s) => (
            <div key={s.title} className="flex flex-col">
              <s.icon size={30} strokeWidth={1.2} className="text-white" aria-hidden />
              <h3 className="mt-[14px] text-[20px] leading-[26px] text-white">{s.title}</h3>
              <p className="mt-[8px] flex-1 text-[16px] leading-[22px] text-white/85">{s.body}</p>
              <ArrowLink to={s.to} tone="white" className="mt-[18px]">
                {s.label}
              </ArrowLink>
            </div>
          ))}
        </div>

        <div className="mt-[50px] grid gap-[30px] md:grid-cols-2">
          {resources.map((r) => (
            <div key={r.title}>
              <img
                src={r.img}
                alt={r.alt}
                loading="lazy"
                className="h-[190px] w-full rounded-[6px] object-cover"
              />
              <h3 className={cn(fxH3, "mt-[18px] text-white")}>{r.title}</h3>
              <p className="mt-[10px] text-[16px] leading-[25px] text-white/85">{r.body}</p>
              <GreenPill to={r.to} className="mt-[18px]">
                {r.label}
              </GreenPill>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ──────────────────────────────────────── 18. two questions, side by side */

const questions = [
  {
    q: "How do I get started?",
    a: (
      <>
        Create a free account, tell us about your business and start testing in the sandbox the same
        day. Nothing is charged until you take your first real payment.
      </>
    ),
    label: "Create a free account",
    to: "/register",
  },
  {
    q: "Which integration is right for me?",
    a: (
      <>
        Payment links and storefronts need no code at all. If you have a developer, the API and SDKs
        give you full control of the checkout.
      </>
    ),
    label: "Compare integrations",
    to: "/integration",
  },
];

export function StartQuestions() {
  return (
    <section className="bg-fx-bg">
      <div className="page-container grid gap-[40px] py-[50px] md:grid-cols-2 lg:gap-[60px]">
        {questions.map((q) => (
          <div key={q.q}>
            <h2 className={cn(fxPageH3, "text-fx-navy")}>{q.q}</h2>
            <p className={cn(fxBody, "mt-[14px] text-fx-navy")}>{q.a}</p>
            <ArrowLink to={q.to} className="mt-[18px]">
              {q.label}
            </ArrowLink>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ───────────────────────────────────── 19. the advantage, as a photo slider */

/** The pair of square arrow buttons tradexsolutionsltd.com uses on its slider. */
function SquareArrows({
  onPrev,
  onNext,
  label,
  className,
}: {
  onPrev: () => void;
  onNext: () => void;
  label: string;
  className?: string;
}) {
  const cls =
    "grid size-[54px] place-items-center bg-fx-green text-white transition-colors hover:bg-fx-green-hover";
  return (
    <div className={cn("flex gap-[6px]", className)}>
      <button type="button" onClick={onPrev} aria-label={`Previous ${label}`} className={cls}>
        <ChevronLeft size={22} strokeWidth={2} aria-hidden />
      </button>
      <button type="button" onClick={onNext} aria-label={`Next ${label}`} className={cls}>
        <ChevronRight size={22} strokeWidth={2} aria-hidden />
      </button>
    </div>
  );
}

/**
 * Advances every `ms` unless paused, and never when the visitor has asked for
 * reduced motion. Returns the index and the controls.
 */
function useAutoSlider(count: number, ms = 6500) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || count < 2) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const id = setTimeout(() => setIndex((i) => (i + 1) % count), ms);
    return () => clearTimeout(id);
  }, [index, paused, count, ms]);

  const go = (step: number) => setIndex((i) => (i + step + count) % count);
  return { index, setIndex, go, setPaused };
}

const advantageSlides = [
  {
    title: "Payments that go through",
    body: "Smart retries and provider routing keep M-Pesa prompts from falling through the cracks, so more of your customers finish paying.",
    label: "Why TrioPay",
    to: "/why",
    img: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1800&q=72",
    alt: "A customer paying at a shop counter",
  },
  {
    title: "Money you can account for",
    body: "Segregated settlement accounts and a double-entry ledger behind every shilling, with a settlement report that matches your bank statement.",
    label: "How settlement works",
    to: "/how-it-works",
    img: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1800&q=72",
    alt: "A dashboard of figures on a tablet",
  },
  {
    title: "Built for Kenyan rails",
    body: "M-Pesa, Airtel Money, Pesalink and cards, with payouts to wallets, Paybills, Tills and bank accounts — all behind one integration.",
    label: "See the payment methods",
    to: "/pricing",
    img: "https://i.pinimg.com/736x/ff/99/6c/ff996c7c0ad94c9bd93002b69dcd5ff0.jpg",
    alt: "Mobile payments in Kenya",
  },
  {
    title: "Support that answers",
    body: "A Nairobi team that knows Daraja error codes and settlement timings, not a queue that forgets your ticket overnight.",
    label: "Talk to support",
    to: "/help",
    img: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1800&q=72",
    alt: "Colleagues working together at a laptop",
  },
];

export function Advantage() {
  const { index, setIndex, go, setPaused } = useAutoSlider(advantageSlides.length);

  return (
    <section
      className="relative overflow-hidden bg-ink"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="The TrioPay advantage"
    >
      {/*
        The reference slides its track sideways over 1.5s while the copy lags
        behind it — Swiper's parallax, where each line trails the photo by a
        different distance and settles at 0 as its slide becomes active.
      */}
      <div
        className="flex transition-transform duration-[1500ms] ease-[cubic-bezier(0.25,0.1,0.25,1)] motion-reduce:transition-none"
        style={{ transform: `translate3d(-${index * 100}%,0,0)` }}
      >
        {advantageSlides.map((s, i) => {
          const lag = (distance: number) => ({
            transform: `translate3d(${(i - index) * distance}px,0,0)`,
            transition: "transform 1500ms cubic-bezier(0.25,0.1,0.25,1)",
          });
          return (
            <div
              key={s.title}
              className="relative w-full shrink-0"
              aria-hidden={i === index ? undefined : true}
            >
              <img
                src={s.img}
                alt=""
                loading="lazy"
                className="absolute top-0 left-0 h-full w-full object-top object-cover scale-[0.95] translate-y-4"
              />
              <span
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(95deg, rgb(1 27 51 / 0.94) 0%, rgb(1 27 51 / 0.82) 45%, rgb(1 27 51 / 0.45) 100%)",
                }}
                aria-hidden
              />
              <div className="page-container relative flex min-h-[560px] flex-col justify-center py-[70px] lg:min-h-[660px]">
                <div className="max-w-[660px]">
                  <h2 style={lag(500)} className={cn(fxH2, "text-white")}>
                    {s.title}
                  </h2>
                  <p
                    style={lag(900)}
                    className={cn(fxBody, "mt-[18px] max-w-[540px] text-white/85")}
                  >
                    {s.body}
                  </p>
                  <div
                    style={lag(700)}
                    className="mt-[28px] flex flex-wrap items-center gap-[14px]"
                  >
                    <GreenPill to="/register">Create a free account</GreenPill>
                    <OutlinePill to={s.to} tone="white">
                      {s.label}
                    </OutlinePill>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Controls sit above the track, so they stay put while it moves. */}
      <div className="page-container pointer-events-none absolute inset-x-0 bottom-[34px]">
        <SquareArrows
          onPrev={() => go(-1)}
          onNext={() => go(1)}
          label="advantage"
          className="pointer-events-auto justify-end"
        />
      </div>

      <ol className="absolute right-[26px] top-1/2 hidden -translate-y-1/2 flex-col items-center gap-[14px] xl:flex">
        {advantageSlides.map((s, i) => (
          <li key={s.title} className="flex flex-col items-center gap-[14px]">
            <button
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show ${s.title}`}
              aria-current={i === index ? "true" : undefined}
              className={cn(
                "numeric text-[15px] transition-colors",
                i === index ? "font-semibold text-white" : "text-white/45 hover:text-white/80",
              )}
            >
              {String(i + 1).padStart(2, "0")}
            </button>
            {i < advantageSlides.length - 1 ? (
              <span className="h-[26px] w-px bg-white/25" aria-hidden />
            ) : null}
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ─────────────────────────── 20. three promises and the newsletter band */

const promises = [
  {
    icon: Clock,
    title: "Real-time payments",
    body: "M-Pesa, Airtel Money and card payments appear in your dashboard as they happen, with the status of every attempt and the fee already worked out. Nothing waits for a nightly file.",
  },
  {
    icon: ShieldCheck,
    title: "Verified businesses",
    body: "Every business is checked against the Central Bank of Kenya's KYC rules before it can take live payments, so you know who you are paying and who is paying you.",
  },
  {
    icon: Scale,
    title: "Peace of mind",
    body: "Balances sit in ring-fenced settlement accounts and every shilling posts as a balanced double-entry in an immutable ledger, settled to your bank or M-Pesa the next business day.",
  },
];

export function NewsletterBand() {
  const [email, setEmail] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/\S+@\S+\.\S+/.test(email.trim())) {
      toast.error("Enter a valid email address");
      return;
    }
    // There is no mailing-list backend yet, so say so rather than pretend.
    toast.info(
      "Newsletter sign-up isn't connected yet — email hello@triopay.io and we'll add you.",
    );
    setEmail("");
  };

  return (
    <section className="bg-fx-bg">
      <div className="page-container pt-[90px]">
        <div className="grid gap-[40px] text-center md:grid-cols-3 md:gap-[30px]">
          {promises.map((p) => (
            <div key={p.title} className="flex flex-col items-center px-[10px]">
              <p.icon size={56} strokeWidth={1.5} className="text-[#1fc341]" aria-hidden />
              <h3 className={cn(fxH3, "mt-[24px] text-fx-navy")}>{p.title}</h3>
              <p className={cn(fxBody, "mt-[14px] max-w-[360px] text-fx-navy/80")}>{p.body}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-[95px] bg-[#ececf4]">
        <div className="page-container flex flex-col gap-[20px] py-[30px] lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-[24px]">
            <Mail size={56} strokeWidth={1.5} className="shrink-0 text-[#1fc341]" aria-hidden />
            <div>
              <p className={cn(fxH3, "text-fx-navy")}>Newsletter</p>
              <p className={cn(fxBody, "mt-[4px] text-fx-navy/80")}>
                Sign up for product news and payment guides
              </p>
            </div>
          </div>

          <form onSubmit={submit} className="flex w-full max-w-[550px] lg:w-[550px]">
            <label className="min-w-0 flex-1">
              <span className="sr-only">Email address</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter Your E-mail"
                className="h-[38px] w-full bg-white px-[14px] text-[15px] text-fx-navy ring-1 ring-inset ring-fx-line outline-none placeholder:text-[#8a8a8a]"
              />
            </label>
            <button
              type="submit"
              className="h-[38px] shrink-0 bg-[#1fc341] px-[30px] text-[13px] font-bold uppercase tracking-[0.04em] text-white transition-colors hover:bg-[#1aab39]"
            >
              Subscribe
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
