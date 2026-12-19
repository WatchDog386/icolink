import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, MapPin, Zap } from "lucide-react";
import { useState } from "react";
import { fxBody, fxH2, fxPad } from "@/components/app/marketing/fx";
import { cn } from "@/lib/utils";

const LOCATIONS = ["Nyahururu", "Maralal", "Ol Kalou", "Ma4"] as const;
type Location = (typeof LOCATIONS)[number];

type Plan = { speed: number; price: number; popular?: boolean };

const STANDARD_PLANS: Plan[] = [
  { speed: 8, price: 1500 },
  { speed: 12, price: 2000 },
  { speed: 20, price: 2500, popular: true },
  { speed: 25, price: 3000 },
  { speed: 30, price: 3500 },
];

const PACKAGES: Record<Location, Plan[]> = {
  Nyahururu: STANDARD_PLANS,
  Maralal: [
    { speed: 12, price: 2000 },
    { speed: 15, price: 2500 },
    { speed: 20, price: 3000, popular: true },
    { speed: 25, price: 3500 },
    { speed: 35, price: 4000 },
  ],
  "Ol Kalou": STANDARD_PLANS,
  Ma4: STANDARD_PLANS,
};

const PLAN_TIERS: Record<number, { label: string; idealFor: string }> = {
  8: { label: "Basic", idealFor: "Light browsing" },
  12: { label: "Essential", idealFor: "Everyday home" },
  15: { label: "Home Plus", idealFor: "Streaming & WFH" },
  20: { label: "Standard", idealFor: "Best value" },
  25: { label: "Family Pro", idealFor: "Heavy streaming" },
  30: { label: "Ultra", idealFor: "Small offices" },
  35: { label: "Premium", idealFor: "Power teams" },
};

const PLAN_FEATURES: Record<number, { included: string[]; excluded: string[] }> = {
  8: {
    included: ["Email & social media", "SD video streaming"],
    excluded: ["4K streaming", "Gaming", "Work from home"],
  },
  12: {
    included: ["HD video streaming", "Video calls", "Smart home ready"],
    excluded: ["4K streaming", "Competitive gaming"],
  },
  15: {
    included: ["Full HD streaming", "Gaming & video calls", "Work from home ready"],
    excluded: ["4K multi-stream", "Business grade"],
  },
  20: {
    included: ["Full HD streaming", "Online gaming", "Work from home ready", "Up to 8 devices"],
    excluded: ["4K multi-stream"],
  },
  25: {
    included: ["4K streaming", "Competitive gaming", "Large household", "Up to 12 devices"],
    excluded: ["Business grade"],
  },
  30: {
    included: ["4K multi-stream", "Team collaboration", "Small business ready", "Up to 15 devices"],
    excluded: [],
  },
  35: {
    included: ["4K multi-stream", "Team collaboration", "Business grade", "Up to 20 devices"],
    excluded: [],
  },
};

/* ─── Card palette (matches the reference design) ─── */
type Accent = "yellow" | "teal" | "orange";

const ACCENTS: Record<Accent, { header: string; button: string; ink: string }> = {
  yellow: { header: "#f5c451", button: "#f5c451", ink: "#4a4a4a" },
  teal: { header: "#46c8c2", button: "#46c8c2", ink: "#3f4a4a" },
  orange: { header: "#f08a4b", button: "#f08a4b", ink: "#4a4038" },
};

const ACCENT_ORDER: Accent[] = ["yellow", "teal", "orange", "teal", "yellow"];

/* ─── Single Pricing Card ─── */
function PricingCard({ plan, accent, index }: { plan: Plan; accent: Accent; index: number }) {
  const tier = PLAN_TIERS[plan.speed] ?? { label: "Fiber", idealFor: "High-speed" };
  const features = PLAN_FEATURES[plan.speed] ?? {
    included: ["Unlimited data", "Local support"],
    excluded: [],
  };
  const a = ACCENTS[accent];

  return (
    <article
      style={{ animationDelay: `${index * 80}ms` }}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-[0_10px_30px_rgba(7,20,38,0.10)] transition-transform duration-300 hover:-translate-y-1"
    >
      {/* Coloured header with diagonal cut and white slash accent */}
      <div className="relative min-h-[110px] sm:min-h-[188px]">
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            backgroundColor: a.header,
            clipPath: "polygon(0 0, 100% 0, 100% 64%, 0 100%)",
          }}
        >
          <div
            className="absolute bg-white/95"
            style={{
              top: 18,
              right: "-10%",
              width: "58%",
              height: 14,
              transform: "rotate(-16deg)",
            }}
          />
        </div>

        <div className="relative z-10 flex flex-col gap-0.5 px-3 pt-2.5 sm:flex-row sm:items-start sm:justify-between sm:gap-3 sm:px-5 sm:pt-5">
          <div>
            <p
              className="text-[11px] font-extrabold uppercase tracking-[0.06em] sm:fs-13 sm:tracking-[0.08em]"
              style={{ color: a.ink }}
            >
              {tier.label}
            </p>
            <div className="mt-1 flex items-baseline gap-0.5 whitespace-nowrap sm:mt-1.5 sm:gap-1">
              <span className="text-[11px] font-bold sm:fs-15" style={{ color: a.ink }}>
                KSh
              </span>
              <span
                className="text-[24px] font-black leading-none tracking-tight sm:text-[36px]"
                style={{ color: a.ink }}
              >
                {plan.price.toLocaleString("en-KE")}
              </span>
              <span className="text-[10px] font-semibold sm:fs-13" style={{ color: a.ink }}>
                /month
              </span>
            </div>
          </div>
          <p
            className="max-w-none text-[10px] leading-snug sm:mt-7 sm:max-w-[92px] sm:text-[11px]"
            style={{ color: a.ink }}
          >
            {plan.speed} Mbps &middot; {tier.idealFor}
          </p>
        </div>
      </div>

      {/* Card body */}
      <div className="flex flex-1 flex-col px-3 pb-3 pt-2 sm:px-5 sm:pb-5 sm:pt-4">
        <ul className="mb-3 flex-1 space-y-1.5 sm:mb-5 sm:space-y-2.5">
          {features.included.map((feature, i) => (
            <li key={`inc-${i}`} className="flex items-center gap-2 sm:gap-2.5">
              <span className="grid size-4 shrink-0 place-items-center rounded-full bg-[#5a5a5a] text-white sm:size-5">
                <Check size={10} strokeWidth={3} aria-hidden />
              </span>
              <span className="text-[11px] font-medium leading-snug text-[#4b4b4b] sm:fs-15">
                {feature}
              </span>
            </li>
          ))}
        </ul>

        <Link
          to="/contact"
          className="flex h-8 w-full items-center justify-center rounded-full text-[12px] font-semibold transition hover:brightness-95 sm:h-10 sm:fs-15"
          style={{ backgroundColor: a.button, color: a.ink }}
        >
          Buy now
        </Link>
      </div>
    </article>
  );
}

/* ─── Main Section ─── */
export function PackagesSection() {
  const [location, setLocation] = useState<Location>("Nyahururu");
  const plans = PACKAGES[location];

  return (
    <section id="internet-packages" className="relative overflow-hidden bg-[#f4f7fb]">
      {/* Subtle ambient background */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 left-1/2 h-[420px] w-[780px] -translate-x-1/2 rounded-full bg-gradient-to-r from-[#0b5fb0]/8 via-[#f97316]/6 to-[#0b5fb0]/8 blur-3xl"
      />

      <div className={cn("page-container relative z-10", fxPad)}>
        {/* Header */}
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#0b5fb0]/20 bg-white/80 px-3.5 py-1.5 fs-13 font-semibold uppercase tracking-[0.12em] text-[#0b5fb0] shadow-xs backdrop-blur-sm">
            <Zap size={14} className="fill-current" aria-hidden />
            Fiber Internet Packages
          </span>

          <h2 className={cn(fxH2, "mt-4 text-[#071426]")}>
            Fast, reliable Wi-Fi built for your area
          </h2>

          <p className={cn(fxBody, "mt-3 text-slate-600")}>
            Pick your town below to view unlimited monthly home and business plans with zero data
            caps.
          </p>
        </div>

        {/* Location Selector */}
        <div className="mt-8 flex flex-col items-center gap-3">
          <div className="inline-flex items-center gap-1.5 fs-13 font-medium text-slate-500">
            <MapPin size={15} className="text-[#0b5fb0]" aria-hidden />
            <span>Showing coverage for</span>
            <strong className="font-semibold text-[#071426]">{location}</strong>
          </div>

          <div
            role="group"
            aria-label="Select location"
            className="inline-flex flex-wrap justify-center gap-1.5 rounded-2xl border border-slate-200/90 bg-white/90 p-1.5 shadow-[0_6px_24px_rgba(7,20,38,0.06)] backdrop-blur-md sm:rounded-full"
          >
            {LOCATIONS.map((loc) => {
              const active = location === loc;
              return (
                <button
                  key={loc}
                  type="button"
                  onClick={() => setLocation(loc)}
                  aria-pressed={active}
                  className={cn(
                    "h-[38px] cursor-pointer rounded-full px-5 fs-13 font-semibold transition-all duration-200",
                    active
                      ? "bg-[#071426] text-white shadow-[0_4px_12px_rgba(7,20,38,0.22)]"
                      : "text-slate-600 hover:bg-slate-100 hover:text-[#071426]",
                  )}
                >
                  {loc}
                </button>
              );
            })}
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="mt-12 grid grid-cols-2 gap-3 sm:mt-14 sm:gap-5 md:grid-cols-3 lg:grid-cols-5">
          {plans.map((plan, index) => {
            const isLastOdd = index === plans.length - 1 && plans.length % 2 === 1;
            return (
              <div
                key={`${location}-${plan.speed}`}
                className={cn(
                  "h-full w-full",
                  isLastOdd &&
                    "col-span-2 mx-auto w-[calc(50%-0.375rem)] sm:w-[calc(50%-0.625rem)] md:col-span-1 md:w-full",
                )}
              >
                <PricingCard
                  plan={plan}
                  accent={ACCENT_ORDER[index % ACCENT_ORDER.length] ?? "yellow"}
                  index={index}
                />
              </div>
            );
          })}
        </div>

        {/* View All Plans Link */}
        <div className="mt-10 text-center">
          <Link
            to="/pricing"
            className="inline-flex items-center gap-2 fs-13 font-semibold text-[#0b5fb0] transition-colors hover:text-[#084a8a]"
          >
            View all {plans.length} available plans
            <ArrowRight size={14} aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}
