import { Link } from "@tanstack/react-router";
import {
  Activity,
  ArrowRight,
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
  Plus,
  Search,
  Send,
  ShieldCheck,
  Smartphone,
  Users,
  Wallet,
  Webhook,
} from "lucide-react";
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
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
} from "@/components/app/marketing/fx";

/*
 * Everything on the homepage below the hero, laid out section by section after
 * forex.com: "Why TrioPay?" beside a 2×2 card grid, a navy split with one huge figure, an icon list
 * beside a wordmark, story cards, a device shot, the API panel, a tabbed rate
 * table, a tailored-content picker, article cards under a gradient banner,
 * trust copy, FAQs and the numbered account strip.
 */

/* ──────────────────────────────────────────────────────── 2. why TrioPay? */

/** The dark pill with a circular arrow on its end, from the reference shot. */
function ArrowPill({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link
      to={to}
      className="group inline-flex h-[62px] items-center gap-[18px] rounded-full bg-fx-navy py-[6px] pl-[28px] pr-[6px] text-[17px] font-medium text-white transition-colors hover:bg-[#0c1a48]"
    >
      {children}
      <span className="grid size-[50px] shrink-0 place-items-center rounded-full bg-white text-fx-navy transition-transform group-hover:translate-x-[2px]">
        <ArrowRight size={20} strokeWidth={2} aria-hidden />
      </span>
    </Link>
  );
}

/** Narrow card with its label set vertically, as in the reference. */
function TallCard({
  label,
  body,
  to,
  tint,
}: {
  label: string;
  body: string;
  to: string;
  tint: string;
}) {
  return (
    <Link
      to={to}
      title={body}
      className="group relative flex min-h-[220px] overflow-hidden rounded-[24px] lg:min-h-[420px]"
      style={{ background: tint }}
    >
      <span
        className="absolute inset-0 opacity-70"
        style={{
          background:
            "radial-gradient(120% 90% at 20% 10%, rgb(255 255 255 / 0.35), transparent 60%)",
        }}
        aria-hidden
      />
      {/* Vertical on desktop, horizontal on phones where the card is short. */}
      <span className="relative z-10 flex flex-1 items-end justify-between p-[20px] lg:hidden">
        <span className="text-[22px] font-medium text-white">{label}</span>
        <span className="grid size-[40px] shrink-0 place-items-center rounded-full bg-black/25 text-white">
          <ArrowRight size={18} strokeWidth={2} aria-hidden />
        </span>
      </span>
      <span className="relative z-10 hidden flex-1 flex-col items-center justify-end gap-[18px] py-[24px] lg:flex">
        <span
          className="whitespace-nowrap text-[26px] font-medium text-white"
          style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
        >
          {label}
        </span>
        <span className="grid size-[40px] shrink-0 place-items-center rounded-full bg-black/25 text-white transition-transform group-hover:-translate-y-[2px]">
          <ArrowRight size={18} strokeWidth={2} aria-hidden />
        </span>
      </span>
    </Link>
  );
}

const tallCards = [
  {
    label: "Success rates",
    body: "Smart retries and provider routing mean fewer failed M-Pesa prompts.",
    to: "/why",
    tint: "linear-gradient(160deg, #f0a23c 0%, #e2711d 55%, #c2560f 100%)",
  },
  {
    label: "Fraud checks",
    body: "Velocity, device and blocklist checks score every payment before money moves.",
    to: "/compliance",
    tint: "linear-gradient(160deg, #5aa469 0%, #2f7d4f 55%, #1d5c39 100%)",
  },
  {
    label: "Reconciliation",
    body: "Every shilling posts as a balanced double-entry in an immutable ledger.",
    to: "/how-it-works",
    tint: "linear-gradient(160deg, #3d6bb5 0%, #1f3f86 55%, #142a60 100%)",
  },
];

export function WhyTrioPay() {
  return (
    <section className="bg-fx-bg">
      <div className={cn("page-container", fxPad)}>
        <p className="text-[14px] font-semibold uppercase tracking-[0.12em] text-fx-green">
          Why TrioPay
        </p>

        <div className="mt-[16px] grid items-end gap-[26px] lg:grid-cols-[1.35fr_1fr] lg:gap-[60px]">
          <h2 className={cn(fxH2, "text-fx-navy")}>
            Payments that work the way{" "}
            <span className="relative whitespace-nowrap">
              Kenya pays
              <svg
                className="absolute -bottom-[6px] left-0 w-full"
                viewBox="0 0 220 10"
                preserveAspectRatio="none"
                aria-hidden
              >
                <path
                  d="M3 7 C 60 2, 160 2, 217 6"
                  fill="none"
                  stroke="#14964f"
                  strokeWidth="4"
                  strokeLinecap="round"
                  opacity="0.85"
                />
              </svg>
            </span>
          </h2>
          <div>
            <p className={cn(fxBody, "text-fx-navy")}>
              M-Pesa, Airtel Money and cards behind one checkout — with the payouts, fraud checks
              and reporting your finance team needs afterwards.
            </p>
            <ArrowPill to="/register">Create a free account</ArrowPill>
          </div>
        </div>

        <div className="mt-[30px] grid gap-[16px] lg:grid-cols-[1.9fr_repeat(3,0.5fr)]">
          {/* The wide card: photo, copy over it, and a floating widget. */}
          <div className="relative min-h-[420px] overflow-hidden rounded-[24px] bg-fx-navy">
            <img
              src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1400&q=70"
              alt="A customer paying at a shop counter"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <span
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(100deg, rgb(8 20 48 / 0.92) 0%, rgb(8 20 48 / 0.72) 42%, rgb(8 20 48 / 0.15) 100%)",
              }}
              aria-hidden
            />
            <div className="relative z-10 flex h-full flex-col p-[26px] sm:p-[32px]">
              {/* Room on the right for the arrow, which sits top-right until lg. */}
              <p className="pr-[70px] text-[28px] font-medium text-white sm:text-[32px] lg:pr-0">
                Seamless checkout
              </p>
              <p className="mt-[12px] max-w-[330px] text-[16px] leading-[25px] text-white/85">
                One checkout your customers already know how to use. They pay with M-Pesa, Airtel
                Money or a card — on any phone, with no app to install.
              </p>

              {/* The floating widget from the reference, built from our own UI. */}
              <div className="mt-auto w-[262px] rounded-[20px] bg-white p-[14px] shadow-[0_18px_40px_rgb(1_27_51/0.25)]">
                <div className="flex items-center gap-[10px]">
                  <span className="grid size-[54px] place-items-center rounded-full bg-fx-green text-white">
                    <Plus size={24} strokeWidth={2.4} aria-hidden />
                  </span>
                  <span className="grid size-[54px] place-items-center rounded-full bg-[#f2f3f6]">
                    <span className="numeric text-[15px] font-semibold text-fx-navy">1.5%</span>
                  </span>
                  <span className="grid size-[54px] place-items-center rounded-full bg-[#f2f3f6] text-fx-navy">
                    <CreditCard size={22} strokeWidth={1.6} aria-hidden />
                  </span>
                </div>
                <div className="mt-[10px] flex items-center gap-[10px]">
                  <span className="flex h-[54px] items-center rounded-full bg-[#f2f3f6] px-[14px]">
                    {["GW", "BO", "FA"].map((i, n) => (
                      <span
                        key={i}
                        className={cn(
                          "grid size-[34px] place-items-center rounded-full border-2 border-white text-[11px] font-semibold text-white",
                          n === 0 ? "bg-fx-blue" : n === 1 ? "bg-fx-green" : "bg-[#e2711d]",
                          n > 0 && "-ml-[9px]",
                        )}
                      >
                        {i}
                      </span>
                    ))}
                  </span>
                  <span className="grid size-[54px] place-items-center rounded-full bg-[#f2f3f6] text-fx-navy">
                    <Smartphone size={22} strokeWidth={1.6} aria-hidden />
                  </span>
                </div>
              </div>
            </div>

            <Link
              to="/how-it-works"
              aria-label="See how checkout works"
              className="absolute right-[20px] top-[20px] z-10 grid size-[56px] place-items-center rounded-full bg-fx-navy text-white transition-transform hover:scale-105 lg:bottom-[26px] lg:right-[26px] lg:top-auto"
            >
              <ArrowRight size={22} strokeWidth={2} aria-hidden />
            </Link>
          </div>

          {tallCards.map((c) => (
            <TallCard key={c.label} {...c} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────────────────────────── 3. navy split: pricing figure */

export function PricingFeature() {
  return (
    <section className="relative overflow-hidden bg-fx-navy">
      {/* The photo bleeds off the right edge, as forex.com's does. */}
      <div className="absolute inset-y-0 right-0 hidden w-[46%] lg:block" aria-hidden>
        <img
          src="https://images.unsplash.com/photo-1556742502-ec7c0e9f34b1?auto=format&fit=crop&w=1200&q=70"
          alt=""
          loading="lazy"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-fx-navy via-fx-navy/90 to-fx-navy/65" />
        <div className="absolute inset-0 grid place-items-center">
          <p className="text-center text-white">
            <span className="block text-[26px] font-light">Fees as low as</span>
            <span className="numeric -mt-[10px] block text-[150px] font-semibold leading-none">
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
          <span className="numeric block text-[86px] font-semibold leading-none">1.5%</span>
        </p>
      </div>
    </section>
  );
}

/* ─────────────────────────────── 4. who TrioPay is built for, as a card slider */

const segmentCards = [
  {
    label: "Entrepreneurs",
    body: "From your first sale to your thousandth, with no setup fees.",
    to: "/customers",
    img: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=72",
    alt: "A market stall of fresh produce",
  },
  {
    label: "Startups",
    body: "Typed SDKs, replayable webhooks and a sandbox that behaves.",
    to: "/developers",
    img: "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&w=900&q=72",
    alt: "A laptop on a workbench",
  },
  {
    label: "Corporates",
    body: "Segregated funds, an immutable ledger and T+1 settlement.",
    to: "/customers",
    img: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=72",
    alt: "A dashboard of figures on a laptop",
  },
  {
    label: "Global brands",
    body: "Collect in Nairobi, hold dollars and pay suppliers abroad.",
    to: "/customers",
    img: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=900&q=72",
    alt: "A map, camera and notebook",
  },
];

export function Segments() {
  const count = segmentCards.length;
  const [index, setIndex] = useState(0);
  const [instant, setInstant] = useState(false);
  const [paused, setPaused] = useState(false);
  const [perView, setPerView] = useState(1);
  const [visible, setVisible] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);

  /* Slides per view, mirroring tradexsolutionsltd.com's SECURITY OF FUNDS
     slider breakpoints (1 / 2 / 3 with no gap between slides). */
  useEffect(() => {
    const mqWide = window.matchMedia("(min-width: 1200px)");
    const mqMid = window.matchMedia("(min-width: 591px)");
    const update = () => setPerView(mqWide.matches ? 3 : mqMid.matches ? 2 : 1);
    update();
    mqWide.addEventListener("change", update);
    mqMid.addEventListener("change", update);
    return () => {
      mqWide.removeEventListener("change", update);
      mqMid.removeEventListener("change", update);
    };
  }, []);

  /* Scroll-in reveal like the reference's AOS fade-right / fade-left
     (800ms duration, 500ms delay). */
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setVisible(true);
      return;
    }
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* Autoplay with an infinite loop, like the reference's swiper-portfolio-1:
     3000ms delay, manual arrows keep working alongside it. */
  useEffect(() => {
    if (paused) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      setInstant(false);
      setIndex((i) => i + 1);
    }, 3000);
    return () => clearInterval(id);
  }, [paused]);

  /* Seamless loop: the row ends with clones of the first slides, so once the
     1500ms slide (the reference's speed) lands on them we snap back to 0. */
  useEffect(() => {
    if (index !== count || instant) return;
    const id = setTimeout(() => {
      setInstant(true);
      setIndex(0);
    }, 1500);
    return () => clearTimeout(id);
  }, [index, count, instant]);

  /* Re-enable the slide animation after an instant snap. */
  useEffect(() => {
    if (!instant || index !== 0) return;
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setInstant(false)));
    return () => cancelAnimationFrame(id);
  }, [instant, index]);

  const goNext = () => {
    setInstant(false);
    setIndex((i) => (i >= count ? count : i + 1));
  };
  const goPrev = () => {
    if (index <= 0) {
      // jump silently to the trailing clones, then slide back one card
      setInstant(true);
      setIndex(count);
      setTimeout(() => {
        setInstant(false);
        setIndex(count - 1);
      }, 30);
    } else {
      setInstant(false);
      setIndex(index - 1);
    }
  };

  const extended = [...segmentCards, ...segmentCards.slice(0, perView)];

  return (
    <section ref={sectionRef} className="overflow-hidden bg-white py-[56px] lg:py-[80px]">
      <div className="mx-auto flex max-w-[1680px] flex-col gap-[34px] px-[16px] lg:flex-row lg:items-center lg:gap-[44px] lg:pl-[40px] lg:pr-0">
        <div
          className={cn(
            "shrink-0 transition-all delay-[500ms] duration-[800ms] lg:w-[540px]",
            visible ? "translate-x-0 opacity-100" : "-translate-x-10 opacity-0",
          )}
        >
          <h2 className={cn(fxH2, "text-fx-navy")}>Built for every stage of your business</h2>
          <p className={cn(fxBody, "mt-[18px] text-fx-navy")}>
            Whether you are making your first sale or reconciling millions a month, the same API,
            dashboard and ledger grow with you.
          </p>
          <p className={cn(fxBody, "mt-[14px] text-fx-navy")}>
            Custom pricing, dedicated support and same-day settlement are there when you need them.
          </p>
          <SquareArrows onPrev={goPrev} onNext={goNext} label="segment" className="mt-[28px]" />
        </div>

        {/* The row runs off the right edge, as the reference does. */}
        <div
          className={cn(
            "min-w-0 flex-1 overflow-hidden transition-all delay-[500ms] duration-[800ms]",
            visible ? "translate-x-0 opacity-100" : "translate-x-10 opacity-0",
          )}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          <ul
            className={cn(
              "flex",
              instant ? "transition-none" : "transition-transform duration-[1500ms] ease-out",
            )}
            style={{ transform: `translate3d(-${index * (100 / perView)}%,0,0)` }}
          >
            {extended.map((c, i) => (
              <li
                key={`${c.label}-${i}`}
                aria-hidden={i >= count}
                className="shrink-0 grow-0 basis-full min-[591px]:basis-1/2 min-[1200px]:basis-1/3"
              >
                <Link
                  to={c.to}
                  tabIndex={i >= count ? -1 : undefined}
                  className="group relative block h-[440px] overflow-hidden lg:h-[500px]"
                >
                  <img
                    src={c.img}
                    alt={c.alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                  <span
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(180deg, rgb(1 27 51 / 0.15) 0%, rgb(1 27 51 / 0.05) 45%, rgb(1 27 51 / 0.85) 100%)",
                    }}
                    aria-hidden
                  />
                  <span className="absolute inset-x-0 bottom-0 p-[24px]">
                    <span className="block text-[24px] font-semibold text-white">{c.label}</span>
                    <span className="mt-[6px] block text-[15px] leading-[22px] text-white/85">
                      {c.body}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────────────────── 5. customer stories */

const stories = [
  {
    company: "Duka Fresh · Retail",
    headline: "M-Pesa failures dropped from 11% to under 3%",
    quote:
      "The retry logic and status polling just work. We stopped losing sales to prompts that never arrived.",
    person: "Grace Wanjiru, Founder",
    img: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=70",
    alt: "Fresh produce on a grocery shelf",
  },
  {
    company: "Safiri Travel · Travel",
    headline: "Reconciliation went from a full day to minutes",
    quote:
      "It used to take two analysts a full day. Now finance exports the settlement file and they are done.",
    person: "Brian Otieno, CFO",
    img: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=900&q=70",
    alt: "A travel map, camera and backpack",
  },
  {
    company: "Nuru Health · Healthcare",
    headline: "Integrated in an afternoon, live the same week",
    quote:
      "The sandbox STK simulator meant we never touched a real phone until go-live, and nothing surprised us.",
    person: "Faith Achieng, CTO",
    img: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=900&q=70",
    alt: "A clinician using a phone",
  },
];

export function CustomerStories() {
  return (
    <section className="bg-white">
      <div className={cn("page-container", fxPad)}>
        <h2 className={cn(fxH2, "text-center text-fx-navy")}>Businesses growing with TrioPay</h2>
        <div className="mt-[34px] grid gap-[24px] md:grid-cols-3">
          {stories.map((s) => (
            <article key={s.company} className="overflow-hidden rounded-none bg-[#f1f1f3]">
              <img
                src={s.img}
                alt={s.alt}
                loading="lazy"
                className="h-[190px] w-full object-cover"
              />
              <div className="px-[22px] py-[22px]">
                <p className="text-[14px] uppercase tracking-[0.04em] text-fx-navy/70">
                  {s.company}
                </p>
                <h3 className="mt-[10px] text-[17px] font-bold leading-[24px] text-fx-navy">
                  {s.headline}
                </h3>
                <p className="mt-[10px] text-[15px] leading-[23px] text-fx-navy">“{s.quote}”</p>
                <p className="mt-[12px] text-[14px] text-fx-navy/70">{s.person}</p>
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
      <div className={cn("page-container", fxPad)}>
        <h2 className={cn(fxH2, "text-center text-fx-navy")}>Get paid without compromise</h2>
        <p className={cn(fxBody, "mt-[10px] text-center text-fx-navy")}>
          Our checkout, dashboard and API give you every possible edge.
        </p>
        <div className="mt-[40px] grid items-center gap-[40px] lg:grid-cols-2 lg:gap-[60px]">
          <div>
            <ul className="space-y-[26px]">
              {platforms.map((p) => (
                <li key={p.title}>
                  <p className="flex items-center gap-[12px]">
                    <p.icon
                      size={22}
                      strokeWidth={1.4}
                      className="shrink-0 text-fx-blue"
                      aria-hidden
                    />
                    <span className={cn(fxH3, "text-fx-blue")}>{p.title}</span>
                  </p>
                  <p className={cn(fxBody, "mt-[8px] pl-[34px] text-fx-navy")}>{p.body}</p>
                </li>
              ))}
            </ul>
            <OutlinePill to="/integration" className="mt-[30px]">
              Choose how to integrate
            </OutlinePill>
          </div>
          <DeviceShot />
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

        let colorClass = "text-gray-100";
        if (isComment) colorClass = "text-gray-500 italic";
        else if (isString) colorClass = "text-green-300";
        else if (isNumber) colorClass = "text-yellow-300";
        else if (isKeyword) colorClass = "text-pink-300";
        else if (isFunction) colorClass = "text-blue-300";
        else if (isOperator) colorClass = "text-gray-300";
        else if (isPunctuation) colorClass = "text-gray-400";
        else if (isVariable) colorClass = "text-cyan-300";

        if (lang === "curl") {
          if (/^-H|^-d|^curl/.test(token)) colorClass = "text-pink-300";
          else if (/^https?:\/\//.test(token)) colorClass = "text-green-300";
          else if (/^\$/.test(token)) colorClass = "text-cyan-300";
          else if (/^"[^"]*":/.test(token)) colorClass = "text-blue-300";
          else if (/^"[^"]*"$/.test(token)) colorClass = "text-green-300";
        }

        if (lang === "php" && /^\$[\w_]+/.test(token)) colorClass = "text-cyan-300";

        if (lang === "python" && /^def|^class|^import|^from|^as|^with|^lambda/.test(token)) {
          colorClass = "text-pink-300";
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

/** Copy-to-clipboard control for the dark code panel. */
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
      className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-white/60 transition-colors hover:border-white/20 hover:bg-white/5 hover:text-white"
    >
      {copied ? <Check className="size-3.5 text-fx-green" /> : <Copy className="size-3.5" />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

/** Tabbed SDK samples with a copy button. */
function CodePanel() {
  const [tab, setTab] = useState<(typeof CODE_TABS)[number]>("node");
  return (
    <div className="overflow-hidden rounded-[10px] bg-ink-code shadow-ink ring-1 ring-white/10">
      <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-3">
        {CODE_TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              "rounded-lg px-3 py-1.5 font-mono text-xs font-medium transition-colors",
              tab === t
                ? "bg-white/10 text-white"
                : "text-white/50 hover:bg-white/5 hover:text-white/80",
            )}
          >
            {t}
          </button>
        ))}
        <CopyButton text={CODE_SNIPPETS[tab]} />
      </div>
      <pre className="font-mono max-h-[420px] overflow-auto p-6 text-[13px] leading-relaxed text-gray-100">
        {highlightCode(CODE_SNIPPETS[tab], tab)}
      </pre>
    </div>
  );
}

export function DeveloperSection() {
  return (
    <section className="relative overflow-hidden bg-fx-navy">
      <div
        className="pointer-events-none absolute -right-[10%] top-[-30%] h-[520px] w-[520px] rounded-full bg-fx-sky/25 blur-[120px]"
        aria-hidden
      />
      <div
        className={cn(
          "page-container relative grid items-center gap-[40px] lg:grid-cols-2 lg:gap-[60px]",
          fxPad,
        )}
      >
        <CodePanel />
        <div>
          <h2 className={cn(fxH2, "text-white")}>Build it your way with the TrioPay API</h2>
          <p className={cn(fxBody, "mt-[20px] text-white/85")}>
            Developers love our clear, predictable APIs. Build anything from a weekend project to a
            product serving hundreds of thousands of customers.
          </p>
          <p className={cn(fxBody, "mt-[14px] text-white/85")}>
            Collect one-time and recurring payments, send instant payouts to M-Pesa and banks, and
            test everything in a sandbox that never moves real money.
          </p>
          <OutlinePill to="/developers" tone="white" className="mt-[28px]">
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
                          className="pb-[16px] text-[15px] leading-[23px] text-fx-navy/80"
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
      <section className="bg-fx-navy">
        <div className="page-container pb-[40px] pt-[56px] lg:pt-[80px]">
          <h2 className={cn(fxH2, "text-white")}>Latest articles</h2>
          <div className="mt-[30px] grid gap-[24px] md:grid-cols-3">
            {articles.map((a) => (
              <Link
                key={a.title}
                to="/blog"
                className="group overflow-hidden rounded-[6px] bg-white transition-transform hover:-translate-y-[3px]"
              >
                <img
                  src={a.img}
                  alt={a.alt}
                  loading="lazy"
                  className="h-[190px] w-full object-cover"
                />
                <div className="px-[20px] py-[22px]">
                  <h3 className="text-[22px] font-bold leading-[28px] text-fx-navy group-hover:underline">
                    {a.title}
                  </h3>
                  <p className="mt-[16px] text-[15px] text-fx-navy/70">{a.date}</p>
                  <span className="mt-[12px] inline-flex rounded-[4px] border border-fx-navy/40 px-[8px] py-[3px] text-[12px] uppercase tracking-[0.04em] text-fx-navy/80">
                    {a.category}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Half on the navy, half on the white below it — forex.com's banner. */}
      <div className="bg-[linear-gradient(to_bottom,#12225c_50%,#ffffff_50%)]">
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
              className="inline-flex h-[44px] shrink-0 items-center justify-center rounded-full bg-white px-[24px] text-[13px] font-semibold uppercase tracking-[0.03em] text-fx-navy transition-colors hover:bg-white/90"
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
    <section className="bg-fx-bg">
      <div className={cn("page-container", fxPad)}>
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
              className="mb-[14px] overflow-hidden rounded-[8px] border-0 bg-white shadow-[0_1px_3px_rgb(1_27_51/0.06)]"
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

export function StepsBand() {
  return (
    <section className="relative overflow-hidden bg-[linear-gradient(90deg,#0045a4_0%,#015cbd_100%)]">
      <div
        className="pointer-events-none absolute -right-[6%] top-[-60%] h-[420px] w-[420px] rounded-full bg-white/10 blur-[90px]"
        aria-hidden
      />
      <div className="page-container relative grid gap-[34px] py-[44px] lg:grid-cols-2 lg:items-center">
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
          <p className="text-[22px] font-medium text-white">Open your account today</p>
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
          <p className="text-[22px] font-light text-white sm:text-[26px]">{text}</p>
          <Link
            to={to}
            className="inline-flex h-[44px] shrink-0 items-center justify-center rounded-full bg-white px-[24px] text-[13px] font-semibold uppercase tracking-[0.03em] text-fx-navy transition-colors hover:bg-white/90"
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
              <h3 className="mt-[14px] text-[19px] leading-[26px] text-fx-navy">{t.title}</h3>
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
                <dd className="mt-[12px] text-[15px] leading-[23px] text-white/85">{s.body}</dd>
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
    <section className="bg-fx-navy">
      <div className={cn("page-container", fxPad)}>
        <h2 className={cn(fxH2, "text-center text-white")}>Get paid with support and guidance</h2>
        <div className="mt-[40px] grid gap-[30px] sm:grid-cols-2 lg:grid-cols-4">
          {supportLinks.map((s) => (
            <div key={s.title} className="flex flex-col">
              <s.icon size={30} strokeWidth={1.2} className="text-white" aria-hidden />
              <h3 className="mt-[14px] text-[19px] leading-[26px] text-white">{s.title}</h3>
              <p className="mt-[8px] flex-1 text-[15px] leading-[23px] text-white/85">{s.body}</p>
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
            <h2 className={cn(fxH3, "text-[24px] text-fx-navy sm:text-[30px]")}>{q.q}</h2>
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
    img: "https://images.unsplash.com/photo-1616077168079-7e09a677fb2c?auto=format&fit=crop&w=1800&q=72",
    alt: "Two people paying each other by phone",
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
                className="absolute inset-0 h-full w-full object-cover"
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
                  <p
                    style={lag(300)}
                    className="text-[14px] font-semibold uppercase tracking-[0.12em] text-fx-green"
                  >
                    The TrioPay advantage
                  </p>
                  <h2
                    style={lag(500)}
                    className="mt-[14px] text-[34px] font-semibold leading-[1.1] text-white sm:text-[46px] lg:text-[56px]"
                  >
                    {s.title}
                  </h2>
                  <p
                    style={lag(900)}
                    className="mt-[18px] max-w-[540px] text-[17px] leading-[27px] text-white/85"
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
    <section className="bg-[#23375e]">
      <div className="page-container pt-[90px]">
        <div className="grid gap-[40px] text-center md:grid-cols-3 md:gap-[30px]">
          {promises.map((p) => (
            <div key={p.title} className="flex flex-col items-center px-[10px]">
              <p.icon size={56} strokeWidth={1.5} className="text-[#1fc341]" aria-hidden />
              <h3 className="mt-[24px] text-[19px] font-bold text-white">{p.title}</h3>
              <p className="mt-[14px] max-w-[360px] text-[15px] leading-[21px] text-white/90">
                {p.body}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-[95px] bg-[#22355b]">
        <div className="page-container flex flex-col gap-[20px] py-[30px] lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-[24px]">
            <Mail size={56} strokeWidth={1.5} className="shrink-0 text-[#1fc341]" aria-hidden />
            <div>
              <p className="text-[24px] font-bold leading-[28px] text-white">Newsletter</p>
              <p className="mt-[4px] text-[15px] text-white/90">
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
                className="h-[38px] w-full bg-white px-[14px] text-[15px] text-fx-navy outline-none placeholder:text-[#8a8a8a]"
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
