import { Link } from "@tanstack/react-router";
import {
  Building2,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  CreditCard,
  FileSpreadsheet,
  Globe2,
  Headset,
  LifeBuoy,
  Link2,
  Lock,
  Mail,
  MonitorSmartphone,
  Rocket,
  Scale,
  Search,
  Send,
  ShieldCheck,
  Smartphone,
  Wrench,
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
  ActionPill,
  OutlinePill,
  fxBody,
  fxH2,
  fxH3,
  fxPad,
  fxPageH3,
} from "@/components/app/marketing/fx";

/*
 * Everything on the homepage below the hero, laid out section by section after
 * forex.com: "Why ICOLINK?" beside a 2×2 card grid, a navy split with one huge
 * figure, an icon list beside a wordmark, story cards, a device shot, a setup
 * guide, a tabbed package table, a tailored-content picker, article cards under
 * a gradient banner, trust copy, FAQs and the numbered account strip.
 */

/* ───────────────────────────────────────── 2. our services: coverflow cards */

/*
 * Laid out after basispoint.group's Services section: a centred intro on the
 * off-white band, then a coverflow of rail cards that straddles the line
 * where the band turns navy. The selected rail sits large in the middle with
 * an "Explore" bar along its foot; the others step back and shrink to either
 * side. Under the cards, on the navy, the rails are listed as uppercase tabs:
 * the active one turns green with a rule beneath, and its details follow.
 * Clicking a card or a tab, swiping, or arrowing moves the shelf.
 *
 * Everything inside a card is sized in cqw of the card itself, so the side
 * cards are exact scaled-down copies at every width.
 */

/** Unsplash, cropped for the cards. */
const railPhoto = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1000&h=900&q=75`;

type Rail = {
  id: string;
  name: string;
  /** The pill: the rate wherever pricing publishes one. */
  pill: string;
  /** Leads the facts line under the tabs. */
  lead: string;
  note: string;
  body: string;
  /** The card's photograph, and what it shows. */
  photo: string;
  alt: string;
  icon: LucideIcon;
};

/* Internet services shown in the existing services carousel. */
const rails: Rail[] = [
  {
    id: "home",
    name: "Home internet",
    pill: "From KSh 1,500/mo",
    lead: "Home internet",
    note: "Plans vary by service area",
    body: "Monthly internet packages for households. Check the plans listed for your area and contact ICOLINK to confirm availability.",
    photo: "https://i.pinimg.com/736x/75/88/48/758848179fe847a8c3edb365c543a9d3.jpg",
    alt: "Home and business connectivity",
    icon: MonitorSmartphone,
  },
  {
    id: "business",
    name: "Business internet",
    pill: "Packages by area",
    lead: "Business internet",
    note: "Ask about local availability",
    body: "Internet connectivity for businesses. Contact our team to discuss availability and the package options listed for your service area.",
    photo: "https://i.pinimg.com/736x/75/88/48/758848179fe847a8c3edb365c543a9d3.jpg",
    alt: "Home and business connectivity",
    icon: Building2,
  },
  {
    id: "installation",
    name: "Internet installation",
    pill: "Contact our team",
    lead: "Internet installation",
    note: "Availability depends on location",
    body: "ICOLINK technicians install connectivity equipment. Contact the team to ask about service at your address.",
    photo: "/gettoknowicolink.jpg.jpeg",
    alt: "ICOLINK technicians installing a connection on a utility pole",
    icon: Wrench,
  },
  {
    id: "support",
    name: "Customer support",
    pill: "Here to help",
    lead: "Customer support",
    note: "Call or email ICOLINK",
    body: "Talk to the team about packages, service availability, installation and support.",
    photo: "https://i.pinimg.com/1200x/9b/7a/8c/9b7a8cddf5b090e4e996fcb30ffa24bf.jpg",
    alt: "Here to help",
    icon: Headset,
  },
  {
    id: "cctv",
    name: "CCTV installation",
    pill: "Homes and businesses",
    lead: "CCTV installation",
    note: "Ask about installation",
    body: "CCTV installation services for homes and businesses. Contact ICOLINK to discuss your requirements.",
    photo: "https://i.pinimg.com/736x/b8/c9/51/b8c951120e1314ba4363bc7206fa59e3.jpg",
    alt: "CCTV installation for homes and businesses",
    icon: ShieldCheck,
  },
];

/** A rail's place relative to the selected one, from -2 (far left) to 2. */
function slotOf(i: number, sel: number) {
  const n = rails.length;
  return ((i - sel + n + 2) % n) - 2;
}

/** A square-cornered photo card: the rail's photograph edge to edge, the
    rate in a glass pill, and, on the selected card only, the reference's
    translucent navy "Explore" bar along the foot. */
function RailCard({ rail, active }: { rail: Rail; active: boolean }) {
  return (
    <span className="@container absolute inset-0 block overflow-hidden bg-ink text-left text-white shadow-[13px_11px_50px_0_rgb(13_38_51/0.55)]">
      <img
        src={rail.photo}
        alt={rail.alt}
        loading="lazy"
        draggable={false}
        className="absolute inset-0 size-full select-none object-cover"
      />
      <span
        className="absolute inset-0 bg-[linear-gradient(180deg,rgb(8_43_87/0.35)_0%,rgb(8_43_87/0)_30%,rgb(8_43_87/0)_62%,rgb(8_43_87/0.55)_100%)]"
        aria-hidden
      />

      <span className="numeric absolute right-[5cqw] top-[5cqw] rounded-full border border-white/30 bg-[rgb(8_43_87/0.45)] px-[3.6cqw] py-[1.6cqw] text-[3.8cqw] font-medium backdrop-blur-sm">
        {rail.pill}
      </span>

      <span
        className={cn(
          "absolute inset-x-0 bottom-0 flex justify-center bg-[rgb(8_43_87/0.87)] py-[3.2cqw] transition-opacity duration-700",
          active ? "opacity-100" : "opacity-0",
        )}
      >
        <Link
          to="/pricing"
          tabIndex={active ? 0 : -1}
          onClick={(e) => e.stopPropagation()}
          className="rounded-full border border-white/70 px-[5cqw] py-[1.8cqw] text-[3.4cqw] text-white transition-colors hover:border-white hover:bg-white hover:text-fx-navy"
        >
          Explore {rail.name}
        </Link>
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

/** The rail in the middle, the one before it, and whether the cards that
    wrapped round the ends of the shelf have faded back in yet. */
type Shelf = { sel: number; from: number; settled: boolean };

function moveTo(s: Shelf, next: number): Shelf {
  const sel = (next + rails.length) % rails.length;
  return sel === s.sel ? s : { sel, from: s.sel, settled: false };
}

export function WhyICOLINK() {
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

  const wrapRef = useRef<HTMLDivElement>(null);

  /* Below lg there is no tall scroll wrapper: the shelf slides on by itself,
     holding while hovered, focused, off screen or reduced motion is asked. */
  useEffect(() => {
    if (paused || window.matchMedia("(min-width: 1024px)").matches) return;
    const id = setTimeout(() => setShelf((s) => moveTo(s, s.sel + 1)), 5000);
    return () => clearTimeout(id);
  }, [sel, paused]);

  /* Vertical scroll through the tall wrapper walks the rail selection from
     the first service to the last; once finished, the page scrolls on. */
  useEffect(() => {
    let raf = 0;
    const isDesktop = () => window.matchMedia("(min-width: 1024px)").matches;
    const update = () => {
      raf = 0;
      const wrap = wrapRef.current;
      if (!wrap || !isDesktop()) return;
      const rect = wrap.getBoundingClientRect();
      const total = wrap.offsetHeight - window.innerHeight;
      const p = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0;
      const next = Math.round(p * (rails.length - 1));
      setShelf((s) => (s.sel === next ? s : moveTo(s, next)));
    };
    const onScroll = () => {
      if (!isDesktop() || raf) return;
      raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section className="relative overflow-x-clip bg-fx-bg text-fx-navy">
      <div
        ref={wrapRef}
        style={
          { "--scroll-height": `calc(100vh + ${(rails.length - 1) * 80}vh)` } as React.CSSProperties
        }
        className="lg:h-(--scroll-height)"
      >
        <div className="relative flex flex-col justify-center overflow-hidden py-[48px] lg:sticky lg:top-0 lg:h-screen lg:py-0">
          <div className="page-container text-center">
            <p className="fs-13 font-medium uppercase tracking-[0.22em] text-fx-blue">Our services</p>
            <h2 className={cn(fxH2, "mx-auto mt-[14px] max-w-[760px] text-fx-navy")}>
              Connectivity for homes and businesses
            </h2>
            <p className="mx-auto mt-[16px] max-w-[574px] fs-16 lh-25 text-fx-navy/80">
              Home internet, business internet, installation, customer support and CCTV installation.
            </p>
          </div>

          {/* Card sizes and offsets below are in cqw of this wrapper; --h is the
              card height, and the navy starts halfway down it. */}
          <div
            {...hold.bind}
            className="@container relative mt-[28px] pb-[24px] [--h:calc(var(--w)*0.9)] [--k1:0.8] [--k2:0.66] [--s1:52cqw] [--s2:84cqw] [--w:68cqw] sm:[--s1:34cqw] sm:[--s2:58cqw] sm:[--w:44cqw] lg:[--s1:26cqw] lg:[--s2:44cqw] lg:[--w:30cqw]"
          >
        <div
          className="absolute inset-x-0 bottom-[-100vh] top-[calc(var(--h)/2+16px)] bg-ink"
          aria-hidden
        />

        <div
          className="relative h-[calc(var(--h)+32px)] touch-pan-y"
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
          {rails.map((r, i) => {
            const slot = slotOf(i, sel);
            const side = Math.abs(slot);
            const offset =
              slot === 0
                ? "0px"
                : `calc(${Math.sign(slot)} * var(${side === 1 ? "--s1" : "--s2"}))`;
            const scale = slot === 0 ? "1" : side === 1 ? "var(--k1)" : "var(--k2)";
            return (
              <div
                key={r.id}
                aria-hidden={slot !== 0}
                onClick={() => {
                  if (swipe.current.swiped) swipe.current.swiped = false;
                  else if (slot !== 0) select(i);
                }}
                className={cn(
                  "absolute left-1/2 top-[16px] ml-[calc(var(--w)/-2)] h-(--h) w-(--w) transition-[transform,opacity,filter] duration-[700ms] ease-in-out motion-reduce:transition-none",
                  slot !== 0 && "cursor-pointer brightness-[0.82]",
                  jumped(i) && "opacity-0 transition-none",
                )}
                style={{
                  transform: `translateX(${offset}) scale(${scale})`,
                  zIndex: 10 - side,
                }}
              >
                <RailCard rail={r} active={slot === 0} />
              </div>
            );
          })}
        </div>

        <div className="page-container relative">
          <div
            role="tablist"
            aria-label="ICOLINK services"
            className="-mx-4 mt-[28px] flex flex-wrap items-center justify-center gap-x-5 gap-y-1 px-4 lg:mx-0 lg:grid lg:grid-cols-5 lg:gap-0 lg:px-0"
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft") select(sel - 1, true);
              else if (e.key === "ArrowRight") select(sel + 1, true);
              else return;
              e.preventDefault();
            }}
          >
            {rails.map((r, i) => {
              const on = i === sel;
              return (
                <button
                  key={r.id}
                  ref={(el) => {
                    tabs.current[i] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`rail-tab-${r.id}`}
                  aria-selected={on}
                  aria-controls="rail-panel"
                  tabIndex={on ? 0 : -1}
                  onClick={() => select(i)}
                  className="group py-[6px] text-center outline-none"
                >
                  <span
                    className={cn(
                      "relative mx-auto block w-fit whitespace-nowrap pb-[8px] fs-15 uppercase tracking-[0.14em] transition-colors duration-300 group-focus-visible:outline group-focus-visible:outline-2 group-focus-visible:outline-offset-4 group-focus-visible:outline-fx-sky lg:fs-17",
                      on ? "text-fx-green" : "text-white hover:text-fx-sky",
                      "after:absolute after:bottom-0 after:left-1/2 after:h-[2px] after:-translate-x-1/2 after:bg-fx-green after:transition-[width] after:duration-300",
                      on ? "after:w-full" : "after:w-0",
                    )}
                  >
                    {r.name}
                  </span>
                </button>
              );
            })}
          </div>

          <div
            id="rail-panel"
            role="tabpanel"
            aria-labelledby={`rail-tab-${rail.id}`}
            aria-live={paused ? "polite" : "off"}
            className="mx-auto mt-[20px] max-w-[640px] text-center text-white"
          >
            <div
              key={rail.id}
              className="duration-500 animate-in fade-in slide-in-from-bottom-2 motion-reduce:animate-none"
            >
              <p className="fs-14 uppercase tracking-[0.12em] text-fx-sky">
                {rail.lead} · {rail.note}
              </p>
              <p className="mt-[14px] fs-16 lh-25 text-white/80">{rail.body}</p>
            </div>
            <Link
              to="/pricing"
              className="mt-[28px] inline-flex h-[40px] items-center rounded-full border border-fx-sky/70 px-[28px] fs-14 text-white transition-colors hover:border-fx-sky hover:bg-fx-sky hover:text-fx-navy"
            >
              View packages
            </Link>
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
    <section className="relative -mt-px overflow-hidden bg-ink">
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
            <span className="block fs-26 font-light">KSh per month from</span>
            <span className="numeric -mt-[10px] block fs-150 font-normal leading-none">1,500</span>
          </p>
        </div>
      </div>

      <div className={cn("page-container relative", fxPad)}>
        <div className="max-w-[560px]">
          <h2 className={cn(fxH2, "max-md:fs-24 max-md:lh-32 text-white")}>
            Internet packages for your area
          </h2>
          <h3
            className={cn(
              fxH3,
              "mt-[24px] max-md:mt-[16px] max-md:fs-20 max-md:lh-26 font-medium text-white",
            )}
          >
            Monthly plans to keep you connected
          </h3>
          <p className={cn(fxBody, "mt-[16px] max-md:mt-[10px] max-md:fs-14 max-md:lh-20 text-white/85")}>
            Internet plans are available in Nyahururu, Maralal, Ol Kalou and Ma4. Package speed and
            price depend on the service area.
          </p>
          <p className={cn(fxBody, "mt-[14px] max-md:mt-[10px] max-md:fs-14 max-md:lh-20 text-white/85")}>
            Listed packages range from 8 Mbps to 35 Mbps and KSh 1,500 to KSh 4,000 per month.
            Contact ICOLINK to confirm coverage at your address.
          </p>
          <div className="mt-[28px] max-md:mt-[20px] flex flex-wrap gap-[12px] max-sm:flex-nowrap max-sm:gap-[8px]">
            <ActionPill
              to="/pricing"
              className="whitespace-nowrap max-sm:h-9 max-sm:gap-[4px] max-sm:px-3 max-sm:fs-11"
            >
              View internet packages
            </ActionPill>
            <OutlinePill
              to="/pricing"
              tone="white"
              className="whitespace-nowrap max-sm:h-9 max-sm:px-3 max-sm:fs-11"
            >
              Compare areas
            </OutlinePill>
          </div>
          <p className="mt-[34px] max-md:mt-[24px] fs-13 max-md:fs-12 italic text-white/70">
            Packages begin at KSh 1,500 per month in Nyahururu, Ol Kalou and Ma4.
          </p>
        </div>

        {/* Phones and tablets get the figure under the copy instead of beside it. */}
        <p className="mt-[36px] max-md:mt-[24px] text-white lg:hidden">
          <span className="block fs-22 max-md:fs-16 font-light">KSh per month from</span>
          <span className="numeric block fs-86 max-md:fs-56 font-normal leading-none">1,500</span>
        </p>
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────────────────── 5. customer stories */
const stories = [
  {
    company: "ICOLINK · Project 1",
    headline: "Internet equipment installation",
    quote: "ICOLINK Technologies Limited connectivity project.",
    person: "Project 1",
    img: "/project1.jpg.jpeg",
    alt: "ICOLINK Project 1",
  },
  {
    company: "ICOLINK · Project 2",
    headline: "Network connection in the field",
    quote: "ICOLINK Technologies Limited connectivity project.",
    person: "Project 2",
    img: "/project2.jpg.jpeg",
    alt: "ICOLINK Project 2",
  },
  {
    company: "ICOLINK · Project 3",
    headline: "Connectivity installation",
    quote: "ICOLINK Technologies Limited connectivity project.",
    person: "Project 3",
    img: "/project3.jpg.jpeg",
    alt: "ICOLINK Project 3",
  },
];

export function CustomerStories() {
  return (
    <section className="bg-white">
      <div className={cn("page-container", fxPad)}>
        <h2 className={cn(fxH2, "text-center text-fx-navy")}>ICOLINK connectivity projects</h2>
        <div className="mt-[34px] grid gap-[24px] md:grid-cols-3">
          {stories.map((s) => (
            <article key={s.company} className="overflow-hidden rounded-none bg-[#f1f1f3]">
              <img
                src={s.img}
                alt={s.alt}
                loading="lazy"
                className="h-[230px] w-full object-cover"
              />
              <div className="px-[22px] py-[22px]">
                <p className="fs-14 uppercase tracking-[0.04em] text-fx-navy/70">{s.company}</p>
                <h3 className="mt-[10px] fs-17 font-bold lh-24 text-fx-navy">{s.headline}</h3>
                <p className="mt-[10px] fs-16 lh-22 text-fx-navy">{s.quote}</p>
                <p className="mt-[12px] fs-14 text-fx-navy/70">{s.person}</p>
              </div>
            </article>
          ))}
        </div>
        <div className="mt-[34px] flex justify-center">
          <OutlinePill to="/customers">View more</OutlinePill>
        </div>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────── 7. testimonials */
const testimonials = [
  {
    company: "ICOLINK · Home User",
    headline: "Reliable connection since day one",
    quote:
      "ICOLINK has provided our home with fast, stable internet. No downtime, great speeds, and the team was helpful during installation.",
    person: "James M.",
  },
  {
    company: "ICOLINK · Business Owner",
    headline: "Our business is always online",
    quote:
      "Switching to ICOLINK was the best decision for our growing business. Stable connectivity and excellent local support.",
    person: "Mercy W.",
  },
  {
    company: "ICOLINK · CCTV Client",
    headline: "Peace of mind with CCTV installation",
    quote:
      "Professional CCTV installation and reliable internet. The team knows exactly what we needed for our premises.",
    person: "Peter O.",
  },
];

export function Testimonials() {
  return (
    <section className="bg-white">
      <div className={cn("page-container", fxPad)}>
        <h2 className={cn(fxH2, "text-center text-fx-navy")}>What our customers say</h2>
        <div className="mt-[34px] grid gap-[24px] md:grid-cols-3">
          {testimonials.map((t) => (
            <article key={t.company} className="overflow-hidden rounded-none bg-[#f1f1f3]">
              <img
                src="/placeholder-testimonial.jpg"
                alt={t.company}
                loading="lazy"
                className="h-[230px] w-full object-cover"
              />
              <div className="px-[22px] py-[22px]">
                <p className="fs-14 uppercase tracking-[0.04em] text-fx-navy/70">{t.company}</p>
                <h3 className="mt-[10px] fs-17 font-bold lh-24 text-fx-navy">{t.headline}</h3>
                <p className="mt-[10px] fs-16 lh-22 text-fx-navy">{t.quote}</p>
                <p className="mt-[12px] fs-14 text-fx-navy/70">{t.person}</p>
              </div>
            </article>
          ))}
        </div>
        <div className="mt-[34px] flex justify-center">
          <button
            id="shareStoryBtn"
            className="relative inline-flex items-center gap-2 px-8 py-3 rounded uppercase text-sm font-medium text-fx-navy border border-hp-green hover:bg-hp-green hover:text-white transition-colors"
          >
            Share your story
            <svg class="size-[14px]" aria-hidden>
              <use href="/assets/icons.svg#arrow-right" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────── 6. platforms + device shot */

const platforms = [
  {
    icon: MonitorSmartphone,
    title: "Home internet",
    body: (
      <>
        Monthly internet packages for households in our listed service areas. Check the{" "}
        <FxLink to="/pricing">packages and prices</FxLink> for your location.
      </>
    ),
  },
  {
    icon: Building2,
    title: "Business internet",
    body: (
      <>
        Connectivity options for businesses. Contact ICOLINK to discuss local service availability
        and installation.
      </>
    ),
  },
  {
    icon: Wrench,
    title: "Installation and support",
    body: <>Get in touch about internet installation, CCTV installation or customer support.</>,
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
              <p className="fs-11 uppercase tracking-[0.08em] text-white/50">ICOLINK packages</p>
              <p className="numeric mt-[4px] fs-22 font-semibold text-white">8–35 Mbps</p>
              <svg viewBox="0 0 260 90" className="mt-[12px] w-full" aria-hidden>
                <defs>
                  <linearGradient id="fx-spark" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-fx-sky)" stopOpacity="0.5" />
                    <stop offset="100%" stopColor="var(--color-fx-sky)" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M0 70 L26 58 L52 64 L78 40 L104 48 L130 28 L156 36 L182 18 L208 26 L234 12 L260 20 V90 H0 Z"
                  fill="url(#fx-spark)"
                />
                <path
                  d="M0 70 L26 58 L52 64 L78 40 L104 48 L130 28 L156 36 L182 18 L208 26 L234 12 L260 20"
                  fill="none"
                  stroke="var(--color-fx-sky)"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
              <div className="mt-[12px] space-y-[8px]">
                {["Nyahururu · from KSh 1,500/mo", "Maralal · from KSh 2,000/mo"].map((r) => (
                  <div key={r} className="flex items-center justify-between gap-3">
                    <span className="truncate fs-11 text-white/60">{r}</span>
                    <span className="size-[6px] shrink-0 rounded-full bg-rail-mpesa" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="mx-auto h-[10px] w-[64%] rounded-b-[8px] bg-[#2a2a30]" />

      {/* Package card overlapping the laptop's lower-left. */}
      <div className="absolute -bottom-[6px] left-0 w-[124px] rounded-[18px] border-[5px] border-[#1b1b1f] bg-white shadow-[0_14px_30px_rgb(1_27_51/0.28)] sm:-left-[10px] sm:w-[140px]">
        <div className="rounded-[13px] bg-white px-[12px] py-[14px]">
          <p className="fs-10 uppercase tracking-[0.08em] text-fx-navy/60">Monthly plan</p>
          <p className="numeric mt-[2px] fs-17 font-semibold text-fx-navy">KSh 2,500</p>
          <div className="mt-[10px] space-y-[6px]">
            <span className="flex h-[24px] items-center rounded-[4px] bg-rail-mpesa px-[8px] fs-10 font-semibold text-white">
              20 Mbps
            </span>
            <span className="flex h-[24px] items-center rounded-[4px] border border-fx-line px-[8px] fs-10 text-fx-navy">
              Home internet
            </span>
            <span className="flex h-[24px] items-center rounded-[4px] border border-fx-line px-[8px] fs-10 text-fx-navy">
              Contact support
            </span>
          </div>
          <span className="mt-[10px] block h-[26px] rounded-full bg-fx-navy" />
        </div>
      </div>
    </div>
  );
}

export function WithoutCompromise() {
  const slides = [
    { src: "/hero1.png", alt: "Stay connected without compromise" },
    { src: "/availble.png", alt: "ICOLINK service availability" },
    { src: "/hero.png", alt: "ICOLINK internet services" },
  ];
  const [slide, setSlide] = useState({ cur: 0, prev: -1, dir: 1 });
  const { cur: index, prev, dir } = slide;
  useEffect(() => {
    const id = setInterval(
      () => setSlide((s) => ({ cur: (s.cur + 1) % slides.length, prev: s.cur, dir: 1 })),
      4000,
    );
    return () => clearInterval(id);
  }, [slides.length]);
  const go = (delta: number) =>
    setSlide((s) => ({
      cur: (s.cur + delta + slides.length) % slides.length,
      prev: s.cur,
      dir: delta >= 0 ? 1 : -1,
    }));
  const slideStyle = (i: number) => {
    if (i === index) return { opacity: 1, transform: "translateX(0)" };
    if (i === prev) return { opacity: 0, transform: "translateX(0)" };
    return { opacity: 0, transform: `translateX(${dir > 0 ? 64 : -64}px)` };
  };
  return (
    <section className="bg-white">
      <div className={cn("page-container lg:pr-0", fxPad)}>
          <h2 className={cn(fxH2, "text-center text-fx-navy")}>Stay connected without compromise</h2>
        <p className={cn(fxBody, "mt-[10px] text-center text-fx-navy")}>
          Explore ICOLINK internet services, installation and customer support.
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
            <OutlinePill to="/contact" className="mt-[30px]">
              Ask about availability
            </OutlinePill>
          </div>
          <div
            className="relative overflow-hidden rounded-[16px] bg-fx-paper"
            aria-roledescription="carousel"
          >
            <div className="relative aspect-[16/10] w-full lg:aspect-[4/3]">
              {slides.map((s, i) => (
                <img
                  key={s.src}
                  src={s.src}
                  alt={s.alt}
                  loading={i === 0 ? "eager" : "lazy"}
                  style={slideStyle(i)}
                  className="absolute inset-0 size-full object-contain transition-[opacity,transform] duration-700 ease-out motion-reduce:transition-none"
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous slide"
              className="absolute left-3 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-fx-navy shadow-sm transition hover:bg-white"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next slide"
              className="absolute right-3 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-fx-navy shadow-sm transition hover:bg-white"
            >
              <ChevronRight size={18} />
            </button>
            <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2">
              {slides.map((s, i) => (
                <button
                  key={s.src}
                  type="button"
                  onClick={() => go(i - index)}
                  aria-label={`Go to slide ${i + 1}`}
                  aria-current={i === index}
                  className={cn(
                    "size-2 rounded-full transition",
                    i === index ? "w-5 bg-fx-navy" : "bg-fx-navy/30 hover:bg-fx-navy/50",
                  )}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────── 7. internet setup, on white */

const CODE_TABS = ["windows", "macos", "android", "router"] as const;

const CODE_SNIPPETS: Record<(typeof CODE_TABS)[number], string> = {
  windows: `# Check your connection before you call support
ipconfig /all
ping -n 4 1.1.1.1
netsh wlan show profiles

# Note your Wi-Fi name and signal strength
# 0703 126 213 · icolinktechnologies@gmail.com`,
  macos: `# Check your connection before you call support
networksetup -getinfo "Wi-Fi"
ping -c 4 1.1.1.1

# Note your Wi-Fi name and signal strength
# 0703 126 213 · icolinktechnologies@gmail.com`,
  android: `# Before you call support
1. Open Settings > Network & internet > Wi-Fi
2. Forget and rejoin your ICOLINK network
3. Note the signal strength and any error

# 0703 126 213 · icolinktechnologies@gmail.com`,
  router: `# Router setup at a glance
1. Connect the router to the ICOLINK cable
2. Power on and wait for the lights to become steady
3. Join the Wi-Fi name printed on the router
4. Open the router page and set a strong password

# Need help? 0703 126 213`,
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
        else if (isString) colorClass = "text-brand-ink";
        else if (isNumber) colorClass = "text-amber-700";
        else if (isKeyword) colorClass = "text-fuchsia-700";
        else if (isFunction) colorClass = "text-brand-ink";
        else if (isOperator) colorClass = "text-gray-600";
        else if (isPunctuation) colorClass = "text-gray-500";
        else if (isVariable) colorClass = "text-cyan-700";

        if (lang === "curl") {
          if (/^-H|^-d|^curl/.test(token)) colorClass = "text-fuchsia-700";
          else if (/^https?:\/\//.test(token)) colorClass = "text-brand-ink";
          else if (/^\$/.test(token)) colorClass = "text-cyan-700";
          else if (/^"[^"]*":/.test(token)) colorClass = "text-brand-ink";
          else if (/^"[^"]*"$/.test(token)) colorClass = "text-brand-ink";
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
      className="inline-flex items-center gap-1.5 rounded-md border border-black/10 bg-white px-3 py-1.5 fs-12 font-medium text-fx-navy/70 transition-colors hover:border-fx-navy/30 hover:text-fx-navy"
    >
      {copied ? <Check className="size-3.5 text-fx-green" /> : <Copy className="size-3.5" />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

/** The file each guide is shown as, with its platform's colour dot. */
const CODE_FILES: Record<(typeof CODE_TABS)[number], { name: string; dot: string }> = {
  windows: { name: "windows.txt", dot: "bg-[#0078d4]" },
  macos: { name: "macos.txt", dot: "bg-[#6e6e73]" },
  android: { name: "android.txt", dot: "bg-[#3ddc84]" },
  router: { name: "router.txt", dot: "bg-[#3b82f6]" },
};

/**
 * Tabbed setup guides in a light macOS editor window: the MacBook's traffic
 * lights (as in DeviceShot), then one file tab per platform on a grey title
 * bar. The active tab is the editor's white, so it runs straight into the
 * steps below it, as file tabs do in a Mac editor.
 */
function CodePanel() {
  const [tab, setTab] = useState<(typeof CODE_TABS)[number]>("windows");
  return (
    <div className="overflow-hidden rounded-[10px] bg-white shadow-[0_18px_44px_rgb(1_27_51/0.12)] ring-1 ring-black/10">
      <div className="flex items-stretch bg-[#ececef]">
        <div className="flex shrink-0 items-center gap-[7px] px-[14px]" aria-hidden>
          <span className="size-[11px] rounded-full bg-[#ff5f57]" />
          <span className="size-[11px] rounded-full bg-[#febc2e]" />
          <span className="size-[11px] rounded-full bg-[#28c840]" />
        </div>
        <div role="tablist" aria-label="Setup guides" className="flex min-w-0 overflow-x-auto">
          {CODE_TABS.map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={cn(
                "flex shrink-0 items-center gap-[7px] border-r border-black/[0.08] px-[14px] py-[10px] font-mono fs-12 transition-colors",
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
      <pre className="font-mono overflow-x-auto p-6 fs-13 leading-relaxed text-gray-800">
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
          <h2 className={cn(fxH2, "text-fx-navy")}>Get online with ICOLINK</h2>
          <p className={cn(fxBody, "mt-[20px] text-fx-navy")}>
            Our team installs your connection, helps you set up your router and Wi-Fi, and stays
            reachable if you need a hand.
          </p>
          <p className={cn(fxBody, "mt-[14px] text-fx-navy")}>
            Follow the setup steps for your device, check coverage in your area, or call us on
            0703 126 213.
          </p>
          <OutlinePill to="/contact" className="mt-[28px]">
            Ask about installation
          </OutlinePill>
        </div>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────── 8. internet packages by area */

const RATE_TABS = ["All", "Nyahururu, Ol Kalou & Ma4", "Maralal"] as const;
type RateTab = (typeof RATE_TABS)[number];

interface Package {
  speed: string;
  location: Exclude<RateTab, "All">;
  price: string;
  description: string;
  features: string[];
  popular?: boolean;
}

const packages: Package[] = [
  {
    speed: "8 Mbps",
    location: "Nyahururu, Ol Kalou & Ma4",
    price: "KSh 1,500",
    description: "Everyday browsing, messaging and standard video",
    features: ["Email & social media", "SD video streaming", "Up to 3 devices"],
  },
  {
    speed: "12 Mbps",
    location: "Nyahururu, Ol Kalou & Ma4",
    price: "KSh 2,000",
    description: "Streaming, video calls and connected homes",
    features: ["HD video streaming", "Video calls", "Up to 5 devices", "Smart home ready"],
  },
  {
    speed: "20 Mbps",
    location: "Nyahururu, Ol Kalou & Ma4",
    price: "KSh 2,500",
    description: "Several devices online at once with room for streaming",
    features: ["Full HD streaming", "Gaming & video calls", "Up to 8 devices", "Work from home ready"],
    popular: true,
  },
  {
    speed: "25 Mbps",
    location: "Nyahururu, Ol Kalou & Ma4",
    price: "KSh 3,000",
    description: "Heavy streaming, gaming and busy households",
    features: ["4K streaming", "Online gaming", "Up to 12 devices", "Large household"],
  },
  {
    speed: "30 Mbps",
    location: "Nyahururu, Ol Kalou & Ma4",
    price: "KSh 3,500",
    description: "Larger homes and small teams working online",
    features: ["4K multi-stream", "Team collaboration", "Up to 15 devices", "Small business ready"],
  },
  {
    speed: "12 Mbps",
    location: "Maralal",
    price: "KSh 2,000",
    description: "Everyday browsing, messaging and video for a connected home",
    features: ["HD video streaming", "Video calls", "Up to 5 devices", "Smart home ready"],
  },
  {
    speed: "15 Mbps",
    location: "Maralal",
    price: "KSh 2,500",
    description: "Smooth streaming and video calls for small households",
    features: ["Full HD streaming", "Gaming & video calls", "Up to 7 devices", "Work from home ready"],
  },
  {
    speed: "20 Mbps",
    location: "Maralal",
    price: "KSh 3,000",
    description: "Several devices online at once with room for streaming",
    features: ["Full HD streaming", "Online gaming", "Up to 10 devices", "Small business ready"],
    popular: true,
  },
  {
    speed: "25 Mbps",
    location: "Maralal",
    price: "KSh 3,500",
    description: "Heavy streaming and gaming for busier homes",
    features: ["4K streaming", "Competitive gaming", "Up to 12 devices", "Large household"],
  },
  {
    speed: "35 Mbps",
    location: "Maralal",
    price: "KSh 4,000",
    description: "The fastest listed package for demanding homes and businesses",
    features: ["4K multi-stream", "Team collaboration", "Up to 20 devices", "Business grade"],
  },
];

export function RateTable() {
  const [tab, setTab] = useState<RateTab>("All");
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();
  const filtered = packages.filter(
    (p) => (tab === "All" || p.location === tab) && (!q || p.speed.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)),
  );

  return (
    <section className="bg-fx-bg">
      <div className={cn("page-container", fxPad)}>
        <div className="text-center max-w-2xl mx-auto">
          <h2 className={cn(fxH2, "text-fx-navy")}>WiFi packages for your area</h2>
          <p className={cn(fxBody, "mt-[10px] text-fx-navy/70")}>
            Choose a plan that fits your household or business. All prices are monthly.
          </p>
        </div>

        {/* Location Tabs */}
        <div className="mt-[34px] custom-scrollbar flex flex-wrap gap-2 justify-center bg-[#f1f1f3] p-2 rounded-xl">
          {RATE_TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              aria-pressed={tab === t}
              className={cn(
                "whitespace-nowrap px-6 py-3 fs-15 font-medium rounded-lg transition-all duration-200",
                tab === t
                  ? "bg-white text-fx-navy shadow-[0_2px_8px_rgb(13_38_51/0.15)]"
                  : "text-fx-navy/60 hover:text-fx-navy hover:bg-white/50",
              )}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="mt-6 max-w-md mx-auto">
          <label className="relative block w-full">
            <span className="sr-only">Search packages</span>
            <Search
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-fx-navy/40"
              aria-hidden
            />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by speed or feature…"
              className="h-12 w-full rounded-xl border border-fx-line pl-12 pr-4 fs-15 text-fx-navy outline-none placeholder:text-fx-navy/40 focus:border-fx-blue transition-colors bg-white"
            />
          </label>
        </div>

        {/* Package Cards Grid */}
        <div className="mt-8">
          {filtered.length === 0 ? (
            <div className="text-center py-12 text-fx-navy/60">
              <p className="fs-16">No packages match "{query}"</p>
              <p className="mt-2 fs-14">Try a different search or select another area</p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((pkg, index) => (
                <article
                  key={`${pkg.location}-${pkg.speed}`}
                  className={cn(
                    "relative overflow-hidden rounded-2xl bg-white p-6 transition-all duration-300 hover:shadow-[0_12px_40px_rgb(13_38_51/0.12)] hover:-translate-y-1",
                    pkg.popular && "ring-2 ring-fx-green",
                  )}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  {/* Popular Badge */}
                  {pkg.popular && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 fs-11 font-bold uppercase tracking-wide text-white bg-fx-green rounded-full shadow-sm">
                      Most Popular
                    </span>
                  )}

                  {/* Speed */}
                  <div className="mb-4">
                    <span className="numeric fs-42 font-bold text-fx-navy">{pkg.speed}</span>
                    <span className="fs-14 text-fx-navy/50 ml-1">download</span>
                  </div>

                  {/* Price */}
                  <div className="mb-4 flex items-baseline gap-1">
                    <span className="numeric fs-32 font-bold text-fx-navy">{pkg.price}</span>
                    <span className="fs-14 text-fx-navy/50">/month</span>
                  </div>

                  {/* Location Tag */}
                  <div className="mb-4 px-3 py-1.5 fs-12 font-medium text-fx-blue bg-fx-blue/10 rounded-full inline-block">
                    {pkg.location}
                  </div>

                  {/* Description */}
                  <p className="fs-15 lh-24 text-fx-navy/80 mb-5">{pkg.description}</p>

                  {/* Features */}
                  <ul className="space-y-3 mb-6" role="list">
                    {pkg.features.map((feature, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <span className="shrink-0 mt-0.5 size-2 rounded-full bg-fx-green" aria-hidden />
                        <span className="fs-14 text-fx-navy/75">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  {/* CTA */}
                  <button
                    className={cn(
                      "w-full py-3.5 rounded-xl fs-15 font-medium transition-all duration-200",
                      pkg.popular
                        ? "bg-fx-navy text-white hover:bg-fx-navy/90 shadow-[0_4px_14px_rgb(13_38_51/0.25)]"
                        : "bg-fx-navy/5 text-fx-navy hover:bg-fx-navy/10",
                    )}
                  >
                    Select {pkg.speed}
                  </button>
                </article>
              ))}
            </div>
          )}
        </div>

        <p className="mt-8 text-center fs-14 text-fx-navy/60">
          Prices are per month and depend on your service area.{" "}
          <FxLink to="/pricing">View all packages</FxLink>{" "}
          or contact ICOLINK to confirm coverage at your address.
        </p>
      </div>
    </section>
  );
}

/* ───────────────────────────────────────────── 9. tailored content picker */

type Audience = "new" | "growing" | "developer";

const AUDIENCES: { id: Audience; label: string }[] = [
  { id: "new", label: "a home user" },
  { id: "growing", label: "a business owner" },
  { id: "developer", label: "planning CCTV" },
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
      tab: "Packages",
      icon: Rocket,
      title: "Find a package for your home",
      body: (
        <>
          Monthly internet packages for browsing, streaming, learning and everyday use. Compare
          speeds and prices for your location.
        </>
      ),
      cta: { label: "View internet packages", to: "/pricing" },
      img: "https://images.pexels.com/photos/3987011/pexels-photo-3987011.jpeg?auto=compress&cs=tinysrgb&w=1200",
      alt: "A woman working on a laptop at home",
    },
    {
      tab: "Installation",
      icon: Link2,
      title: "Book your installation",
      body: (
        <>
          Tell us where you are and what you need. Our team will confirm service availability and
          arrange an installation visit. <FxLink to="/how-it-works">See how it works</FxLink>.
        </>
      ),
      cta: { label: "Ask about installation", to: "/contact" },
      img: "https://images.pexels.com/photos/442150/pexels-photo-442150.jpeg?auto=compress&cs=tinysrgb&w=1200",
      alt: "A technician configuring network cables in a server rack",
    },
    {
      tab: "Coverage",
      icon: CreditCard,
      title: "Check your area",
      body: (
        <>
          Internet service is available in Nyahururu, Maralal, Ol Kalou and Ma4. Contact ICOLINK to
          confirm coverage at your address.
        </>
      ),
      cta: { label: "Compare areas", to: "/pricing" },
      img: "https://images.pexels.com/photos/3781547/pexels-photo-3781547.jpeg?auto=compress&cs=tinysrgb&w=1200",
      alt: "A woman checking a map to confirm an area",
    },
    {
      tab: "Support",
      icon: ShieldCheck,
      title: "Help when you need it",
      body: (
        <>
          Questions about a package, your bill or your connection? Talk to our support team by phone
          or email.
        </>
      ),
      cta: { label: "Contact support", to: "/help" },
      img: "https://images.pexels.com/photos/7709109/pexels-photo-7709109.jpeg?auto=compress&cs=tinysrgb&w=1200",
      alt: "A support agent wearing a headset at work",
    },
  ],
  growing: [
    {
      tab: "Business internet",
      icon: FileSpreadsheet,
      title: "Connectivity for your business",
      body: (
        <>
          Internet options for businesses that depend on staying online. Contact ICOLINK to discuss
          availability and the right package for your team.
        </>
      ),
      cta: { label: "See how it works", to: "/how-it-works" },
      img: "https://images.pexels.com/photos/12903173/pexels-photo-12903173.jpeg?auto=compress&cs=tinysrgb&w=1200",
      alt: "A business team working on computers in a modern office",
    },
    {
      tab: "CCTV installation",
      icon: Send,
      title: "Secure your premises",
      body: (
        <>
          CCTV installation services for homes and businesses. Talk to our team about cameras and
          coverage for your space.
        </>
      ),
      cta: { label: "Ask about CCTV", to: "/contact" },
      img: "https://images.pexels.com/photos/9942069/pexels-photo-9942069.jpeg?auto=compress&cs=tinysrgb&w=1200",
      alt: "A close-up of a CCTV security camera",
    },
    {
      tab: "Reliability",
      icon: Globe2,
      title: "Stay online while you work",
      body: (
        <>
          Reliable connectivity with local support, so your team can get on with the day instead of
          chasing a connection.
        </>
      ),
      cta: { label: "Why ICOLINK", to: "/why" },
      img: "https://images.pexels.com/photos/7129688/pexels-photo-7129688.jpeg?auto=compress&cs=tinysrgb&w=1200",
      alt: "A person browsing the internet on a laptop at home",
    },
    {
      tab: "Support",
      icon: Lock,
      title: "A team you can reach",
      body: (
        <>
          Contact our team about packages, service availability, installation and after-sales
          support for your business.
        </>
      ),
      cta: { label: "Contact ICOLINK", to: "/contact" },
      img: "https://images.pexels.com/photos/7709115/pexels-photo-7709115.jpeg?auto=compress&cs=tinysrgb&w=1200",
      alt: "A team of customer support professionals wearing headsets",
    },
  ],
  developer: [
    {
      tab: "CCTV installation",
      icon: Rocket,
      title: "Monitor and secure your premises",
      body: (
        <>
          Professional CCTV installation for homes and businesses. Contact ICOLINK to discuss your
          requirements and arrange a visit.
        </>
      ),
      cta: { label: "Ask about CCTV", to: "/contact" },
      img: "https://images.pexels.com/photos/37591155/pexels-photo-37591155.jpeg?auto=compress&cs=tinysrgb&w=1200",
      alt: "A security camera mounted on the corner of a building",
    },
    {
      tab: "Site survey",
      icon: FileSpreadsheet,
      title: "Tell us about your space",
      body: (
        <>
          Share what you want to monitor and where. Our technicians will advise on camera positions
          and the setup that fits.
        </>
      ),
      cta: { label: "Contact our team", to: "/contact" },
      img: "https://images.pexels.com/photos/8961004/pexels-photo-8961004.jpeg?auto=compress&cs=tinysrgb&w=1200",
      alt: "An engineer in safety gear holding a clipboard during a site survey",
    },
    {
      tab: "Equipment",
      icon: Smartphone,
      title: "Cameras and setup that fit",
      body: (
        <>
          From a small home setup to a larger business installation, we help you choose the right
          equipment for your premises.
        </>
      ),
      cta: { label: "Talk to our team", to: "/contact" },
      img: "https://images.pexels.com/photos/14773064/pexels-photo-14773064.jpeg?auto=compress&cs=tinysrgb&w=1200",
      alt: "Security cameras mounted on a metal pole",
    },
    {
      tab: "Aftercare",
      icon: Send,
      title: "Support after installation",
      body: (
        <>
          Need help with your CCTV system or want to extend it later? Our team is here to support
          you after the installation.
        </>
      ),
      cta: { label: "Contact support", to: "/help" },
      img: "https://images.pexels.com/photos/442154/pexels-photo-442154.jpeg?auto=compress&cs=tinysrgb&w=1200",
      alt: "A technician maintaining equipment after installation",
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
        <h2 className={cn(fxH2, "text-fx-navy")}>Choose what fits your home or business</h2>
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
              className="h-[44px] appearance-none rounded-full border-2 border-fx-navy bg-white pl-[20px] pr-[44px] fs-17 text-fx-navy outline-none sm:fs-20"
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
          <ActionPill to="/contact" className="ml-auto">
            Talk to ICOLINK
          </ActionPill>
        </div>

        <div className="mt-[28px] overflow-hidden rounded-[8px] border border-fx-line bg-white shadow-[0_2px_18px_rgb(1_27_51/0.06)]">
          <div className="custom-scrollbar grid auto-cols-[minmax(170px,1fr)] grid-flow-col overflow-x-auto">
            {items.map((t, i) => (
              <button
                key={t.tab}
                onClick={() => setTab(i)}
                aria-pressed={i === tab}
                className={cn(
                  "flex min-w-0 flex-col items-center gap-[8px] px-[18px] py-[18px] fs-15 transition-colors",
                  i === tab
                    ? "bg-white text-fx-navy"
                    : "bg-[linear-gradient(90deg,var(--color-hero-deep)_0%,var(--color-hero)_100%)] text-white/90 hover:text-white",
                )}
              >
                <t.icon size={20} strokeWidth={1.5} aria-hidden />
                {t.tab}
              </button>
            ))}
          </div>

          <div className="grid min-h-[500px] items-center gap-[26px] p-[24px] sm:p-[34px] lg:min-h-[360px] lg:grid-cols-2">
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
    title: "How to choose the right internet speed for your home",
    category: "Internet tips",
    date: "Sep 12, 2026",
    img: "https://images.pexels.com/photos/32698507/pexels-photo-32698507.jpeg?auto=compress&cs=tinysrgb&w=900",
    alt: "A modern WiFi 6 router with antennas on a wooden desk",
  },
  {
    title: "Simple ways to keep your Wi-Fi strong at home",
    category: "Guides",
    date: "Aug 28, 2026",
    img: "https://images.pexels.com/photos/29711663/pexels-photo-29711663.jpeg?auto=compress&cs=tinysrgb&w=900",
    alt: "A white wireless router with four antennas",
  },
  {
    title: "What to expect on installation day",
    category: "Installation",
    date: "Aug 14, 2026",
    img: "https://images.pexels.com/photos/38171148/pexels-photo-38171148.jpeg?auto=compress&cs=tinysrgb&w=900",
    alt: "A technician installing cables during a home setup",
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
                  <h3 className="fs-24 font-bold lh-30 text-fx-navy group-hover:underline">
                    {a.title}
                  </h3>
                  <p className="mt-[16px] fs-14 lh-20 text-fx-navy/70">{a.date}</p>
                  <span className="mt-[12px] inline-flex rounded-[4px] border border-fx-navy/40 px-[8px] py-[3px] fs-12 uppercase tracking-[0.04em] text-fx-navy/80">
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
              <p className="fs-24 font-medium text-white">Stay one step ahead</p>
              <p className="mt-[6px] fs-16 text-white/85">
                Connectivity tips, installation guides and ICOLINK news as they land.
              </p>
            </div>
            <Link
              to="/blog"
              className="inline-flex h-[44px] shrink-0 items-center justify-center rounded-full bg-white px-[24px] fs-14 font-medium uppercase tracking-[0.03em] text-fx-navy transition-colors hover:bg-white/90"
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
    title: "Reliable connectivity",
    body: "Dependable internet for homes, businesses and communities, backed by local support when you need it.",
  },
  {
    icon: Lock,
    title: "Professional installation",
    body: "Our technicians handle internet and CCTV installation carefully and explain the setup before we leave.",
  },
  {
    icon: Check,
    title: "Local support",
    body: "A team that knows our service areas and can advise on packages, coverage and installation.",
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
          <h2 className={cn(fxH2, "max-w-[420px] text-fx-navy")}>Connections you can rely on</h2>
          <p className={cn(fxBody, "mt-[18px] text-fx-navy")}>
            ICOLINK builds dependable internet for homes, businesses and communities — with clear
            packages, professional installation and a local support team at every step.
          </p>
          <OutlinePill to="/about" className="mt-[26px]">
            About ICOLINK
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
    q: "How fast is ICOLINK internet?",
    a: "Available packages range from 8 Mbps to 35 Mbps depending on your area. Contact ICOLINK to confirm which speeds are available at your address.",
  },
  {
    q: "How much does internet cost?",
    a: "Monthly packages start from KSh 1,500 and vary by location and speed. See the packages page or contact our team for current prices in your area.",
  },
  {
    q: "Where is ICOLINK available?",
    a: "Internet service is available in Nyahururu, Maralal, Ol Kalou and Ma4. Contact our team to confirm coverage at your location.",
  },
  {
    q: "Do you install CCTV?",
    a: "Yes. ICOLINK offers CCTV installation for homes and businesses. Contact us to discuss your requirements and arrange a visit.",
  },
  {
    q: "How do I arrange an installation?",
    a: "Get in touch about internet or CCTV installation. Our team will confirm service availability at your address and guide you through the next steps.",
  },
  {
    q: "How do I get support?",
    a: "Reach our team by phone or email, or visit the contact page. We are happy to help with packages, coverage, billing and technical support.",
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
          or <FxLink to="/contact">contact our support team</FxLink>.
        </p>
        <Accordion type="single" collapsible className="mx-auto mt-[30px] max-w-[860px]">
          {faqs.map((f, i) => (
            <AccordionItem
              key={f.q}
              value={`faq-${i}`}
              className="mb-[14px] overflow-hidden rounded-[8px] border-0 bg-[#f1f1f3] shadow-[0_1px_2px_rgb(1_27_51/0.04)]"
            >
              <AccordionTrigger className="px-[24px] py-[22px] text-left fs-17 font-medium text-fx-navy hover:no-underline">
                {f.q}
              </AccordionTrigger>
              <AccordionContent className="px-[24px] pb-[22px] fs-16 lh-26 text-fx-navy/80">
                {f.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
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
          <p className="fs-24 lh-30 text-white">{text}</p>
          <Link
            to={to}
            className="inline-flex h-[44px] shrink-0 items-center justify-center rounded-full bg-white px-[24px] fs-14 font-medium uppercase tracking-[0.03em] text-fx-navy transition-colors hover:bg-white/90"
          >
            {label}
          </Link>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────── 15. what's included, in an icon grid */

const tools = [
  {
    icon: Wrench,
    title: "Professional installation",
    body: "ICOLINK technicians install your connection and make sure everything is working before they leave.",
  },
  {
    icon: MonitorSmartphone,
    title: "Router and Wi-Fi setup",
    body: "Help joining your network, placing the router and getting a strong signal around your home or business.",
  },
  {
    icon: Headset,
    title: "Local customer support",
    body: "Talk to a team that knows our service areas and can help with coverage, packages and technical questions.",
  },
  {
    icon: Building2,
    title: "Home and business packages",
    body: "Monthly internet packages from 8 Mbps to 35 Mbps, depending on what is available in your area.",
  },
  {
    icon: ShieldCheck,
    title: "CCTV installation",
    body: "Professional CCTV installation for homes and businesses, with advice on cameras and coverage.",
  },
  {
    icon: Globe2,
    title: "Coverage across four areas",
    body: "Service in Nyahururu, Maralal, Ol Kalou and Ma4. Contact us to confirm coverage at your address.",
  },
];

export function ToolsGrid() {
  return (
    <section className="bg-fx-bg">
      <div className={cn("page-container", fxPad)}>
        <h2 className={cn(fxH2, "text-center text-fx-navy")}>
          Everything included with ICOLINK internet
        </h2>
        <div className="mt-[40px] grid gap-x-[40px] gap-y-[36px] sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((t) => (
            <div key={t.title}>
              <t.icon size={30} strokeWidth={1.3} className="text-fx-blue" aria-hidden />
              <h3 className="mt-[14px] fs-20 lh-26 text-fx-navy">{t.title}</h3>
              <p className="mt-[8px] fs-16 lh-25 text-fx-navy">{t.body}</p>
            </div>
          ))}
        </div>
        <div className="mt-[40px] flex justify-center">
          <ActionPill to="/pricing">View internet packages</ActionPill>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────────────────────── 16. the three-figure stats panel */

const stats = [
  {
    figure: "8–35",
    sub: " Mbps",
    body: "Internet packages available across our service areas, from 8 Mbps to 35 Mbps.*",
  },
  { figure: "4", sub: "", body: "Locations served: Nyahururu, Maralal, Ol Kalou and Ma4." },
  { figure: "KSh 1,500", sub: "", body: "Starting monthly package price for homes and businesses." },
];

export function StatsPanel() {
  return (
    <section className="bg-fx-bg">
      <div className="page-container pb-[56px] lg:pb-[80px]">
        <div className="grid gap-[30px] rounded-[10px] bg-ink px-[30px] py-[40px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:px-[50px]">
          <div>
            <h2 className={cn(fxH2, "text-white")}>Internet that keeps you connected</h2>
            <p className={cn(fxBody, "mt-[16px] max-w-[360px] text-white/85")}>
              Reliable speeds, local support and packages that fit your home or business.
            </p>
          </div>
          <dl className="grid gap-[26px] sm:grid-cols-3">
            {stats.map((s) => (
              <div key={s.figure}>
                <dt className="numeric fs-44 font-semibold leading-none text-white">
                  {s.figure}
                  <span className="fs-26 font-light">{s.sub}</span>
                </dt>
                <dd className="mt-[12px] fs-16 lh-22 text-white/85">{s.body}</dd>
              </div>
            ))}
          </dl>
        </div>
        <p className="mt-[16px] fs-13 lh-20 text-fx-navy/70">
          *Speeds, prices and availability depend on your location.{" "}
          <FxLink to="/contact">Contact ICOLINK</FxLink> to confirm coverage at your address.
        </p>
      </div>
    </section>
  );
}

/* ─────────────────────────────────── 17. support and guidance, on navy */

const supportLinks = [
  {
    icon: Scale,
    title: "Internet pricing",
    body: "Clear monthly prices for every package, from KSh 1,500 to KSh 4,000 depending on your area.",
    label: "Our pricing",
    to: "/pricing",
  },
  {
    icon: Globe2,
    title: "Packages and coverage",
    body: "Check the speeds and prices listed for Nyahururu, Maralal, Ol Kalou and Ma4.",
    label: "Compare areas",
    to: "/pricing",
  },
  {
    icon: Wrench,
    title: "Installation help",
    body: "Ask about internet installation, router setup and CCTV installation for your home or business.",
    label: "How it works",
    to: "/how-it-works",
  },
  {
    icon: LifeBuoy,
    title: "Help when you need it",
    body: "Reach a local team by phone or email for support with your connection.",
    label: "Help desk",
    to: "/help",
  },
];

const resources = [
  {
    title: "Getting started guides",
    body: "Step-by-step help with choosing a package, booking installation and getting online.",
    label: "See the guides",
    to: "/guides",
    img: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1000&q=70",
    alt: "Colleagues working together at a laptop",
  },
  {
    title: "Video tutorials",
    body: "Short walkthroughs of router setup, Wi-Fi tips and what to expect on installation day.",
    label: "Watch the tutorials",
    to: "/video-tutorials",
    img: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1000&q=70",
    alt: "A team working together at a table",
  },
];

export function SupportGuidance() {
  return (
    <section className="bg-ink">
      <div className={cn("page-container", fxPad)}>
        <h2 className={cn(fxH2, "text-center text-white")}>Internet support and guidance</h2>
        <div className="mt-[40px] grid gap-[30px] sm:grid-cols-2 lg:grid-cols-4">
          {supportLinks.map((s) => (
            <div key={s.title} className="flex flex-col">
              <s.icon size={30} strokeWidth={1.2} className="text-white" aria-hidden />
              <h3 className="mt-[14px] fs-20 lh-26 text-white">{s.title}</h3>
              <p className="mt-[8px] flex-1 fs-16 lh-22 text-white/85">{s.body}</p>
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
              <p className="mt-[10px] fs-16 lh-25 text-white/85">{r.body}</p>
              <ActionPill to={r.to} className="mt-[18px]">
                {r.label}
              </ActionPill>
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
        Tell us where you are and what you need — home internet, business connectivity or CCTV
        installation — and our team will confirm availability and recommend a package.
      </>
    ),
    label: "Contact ICOLINK",
    to: "/contact",
  },
  {
    q: "Which service is right for me?",
    a: (
      <>
        Home internet covers everyday browsing, streaming and learning. Businesses can ask about
        connectivity and CCTV installation. Packages and prices vary by location.
      </>
    ),
    label: "See internet packages",
    to: "/pricing",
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
    title: "Connections you can rely on",
    body: "Dependable internet for homes, businesses and communities, backed by a local team that keeps you online.",
    label: "Why ICOLINK",
    to: "/why",
    img: "/icolinkimage.jpg.jpeg",
    alt: "ICOLINK team member assisting a customer",
  },
  {
    title: "Clear monthly packages",
    body: "Straightforward prices from KSh 1,500 to KSh 4,000 per month, with speeds from 8 Mbps to 35 Mbps.",
    label: "View internet packages",
    to: "/pricing",
    img: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1800&q=72",
    alt: "A tablet showing network information",
  },
  {
    title: "Internet and CCTV, together",
    body: "Home and business internet plus professional CCTV installation, all from one local team.",
    label: "How it works",
    to: "/how-it-works",
    img: "/project1.jpg.jpeg",
    alt: "ICOLINK technicians on a connectivity installation",
  },
  {
    title: "Support that answers",
    body: "A local team that knows our service areas and can help with coverage, packages and installation.",
    label: "Talk to support",
    to: "/help",
    img: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1800&q=72",
    alt: "The ICOLINK support team",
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
      aria-label="The ICOLINK advantage"
    >
      {/*
        The reference slides its track sideways over 1.5s while the copy lags
        behind it — Swiper's parallax, where each line trails the photo by a
        different distance and returns to 0 as its slide becomes active.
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
                    <ActionPill to="/contact">Check coverage</ActionPill>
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
                "numeric fs-15 transition-colors",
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
    title: "Fast internet speeds",
    body: "Internet packages for browsing, streaming, learning and business, with speeds from 8 Mbps to 35 Mbps depending on your area.",
  },
  {
    icon: ShieldCheck,
    title: "Professional installations",
    body: "ICOLINK technicians handle internet installation and CCTV setup for homes and businesses.",
  },
  {
    icon: Scale,
    title: "Support you can reach",
    body: "Talk to our team about coverage, packages, billing or technical help. We are here to keep you connected.",
  },
];

function Promises() {
  const [index, setIndex] = useState(0);
  const hold = useSlideshowHold();
  const swipe = useRef({ x: 0 });
  const count = promises.length;

  useEffect(() => {
    if (hold.paused) return;
    const id = setTimeout(() => setIndex((i) => (i + 1) % count), 5000);
    return () => clearTimeout(id);
  }, [index, hold.paused, count]);

  const go = (step: number) => setIndex((i) => (i + step + count) % count);

  return (
    <div aria-roledescription="carousel" aria-label="ICOLINK promises">
      <div
        {...hold.bind}
        className="touch-pan-y overflow-hidden"
        aria-live={hold.paused ? "polite" : "off"}
        onPointerDown={(e) => {
          swipe.current = { x: e.clientX };
        }}
        onPointerUp={(e) => {
          const dx = e.clientX - swipe.current.x;
          if (Math.abs(dx) < 40) return;
          go(dx < 0 ? 1 : -1);
        }}
      >
        <div
          className="flex transition-transform duration-[700ms] ease-in-out motion-reduce:transition-none"
          style={{ transform: `translate3d(-${index * 100}%,0,0)` }}
        >
          {promises.map((p, i) => {
            const active = i === index;
            return (
              <div
                key={p.title}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${count}: ${p.title}`}
                aria-hidden={active ? undefined : true}
                style={{ transform: active ? "scale(1)" : "scale(0.86)" }}
                className={cn(
                  "flex w-full shrink-0 flex-col items-center justify-center px-[10px] transition-[transform,opacity] duration-700 ease-in-out motion-reduce:transition-none",
                  active ? "opacity-100" : "opacity-0",
                )}
              >
                <p.icon size={56} strokeWidth={1.5} className="text-fx-green" aria-hidden />
                <h3 className={cn(fxH3, "mt-[24px] text-center text-fx-navy")}>{p.title}</h3>
                <p className={cn(fxBody, "mt-[14px] max-w-[360px] text-center text-fx-navy/80")}>
                  {p.body}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-[18px] flex items-center justify-center gap-[8px]">
        {promises.map((p, i) => (
          <button
            key={p.title}
            type="button"
            onClick={() => setIndex(i)}
            aria-label={`Show ${p.title}`}
            aria-current={i === index ? "true" : undefined}
            className={cn(
              "h-[8px] rounded-full transition-all duration-300",
              i === index ? "w-[22px] bg-fx-green" : "w-[8px] bg-fx-navy/25 hover:bg-fx-navy/45",
            )}
          />
        ))}
      </div>
    </div>
  );
}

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
      "Newsletter sign-up isn't connected yet — email icolinktechnologies@gmail.com and we'll add you.",
    );
    setEmail("");
  };

  return (
    <section className="bg-fx-bg">
      <div className="page-container pt-[48px] md:pt-[90px]">
        <div className="md:hidden">
          <Promises />
        </div>
        <div className="hidden gap-[40px] text-center md:grid md:grid-cols-3 md:gap-[30px]">
          {promises.map((p) => (
            <div key={p.title} className="flex flex-col items-center px-[10px]">
              <p.icon size={56} strokeWidth={1.5} className="text-fx-green" aria-hidden />
              <h3 className={cn(fxH3, "mt-[24px] text-fx-navy")}>{p.title}</h3>
              <p className={cn(fxBody, "mt-[14px] max-w-[360px] text-fx-navy/80")}>{p.body}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-[48px] bg-[#ececf4] md:mt-[95px]">
        <div className="page-container flex flex-col gap-[20px] py-[30px] lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-[24px]">
            <Mail size={56} strokeWidth={1.5} className="shrink-0 text-fx-green" aria-hidden />
            <div>
              <p className={cn(fxH3, "text-fx-navy")}>Newsletter</p>
              <p className={cn(fxBody, "mt-[4px] text-fx-navy/80")}>
                Sign up for connectivity news and service updates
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
                className="h-[38px] w-full bg-white px-[14px] fs-15 text-fx-navy ring-1 ring-inset ring-fx-line outline-none placeholder:text-[#8a8a8a]"
              />
            </label>
            <button
              type="submit"
              className="h-[38px] shrink-0 bg-fx-green px-[30px] fs-13 font-bold uppercase tracking-[0.04em] text-white transition-colors hover:bg-fx-green-hover"
            >
              Subscribe
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
