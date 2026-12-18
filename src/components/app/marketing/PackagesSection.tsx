import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Check,
  MapPin,
  ShieldCheck,
  Wifi,
  X,
  Zap,
} from "lucide-react";
import { useState, type ReactNode } from "react";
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

/* ─── Hexagonal Button ─── */
function HexButton({
  children,
  variant = "teal",
  className,
}: {
  children: ReactNode;
  variant?: "teal" | "orange" | "white";
  className?: string;
}) {
  const colorMap = {
    teal: "bg-[#0b5fb0] text-white hover:bg-[#084a8a]",
    orange: "bg-[#f97316] text-white hover:bg-[#ea580c]",
    white: "bg-white text-[#071426] hover:bg-slate-100",
  };

  return (
    <Link
      to="/contact"
      className={cn(
        "group relative inline-flex h-9 items-center justify-center gap-1.5 px-5 fs-11 font-bold uppercase tracking-wider transition-all duration-200",
        colorMap[variant],
        className,
      )}
      style={{
        clipPath: "polygon(10% 0%, 90% 0%, 100% 50%, 90% 100%, 10% 100%, 0% 50%)",
      }}
    >
      {children}
      <ArrowRight
        size={12}
        className="transition-transform duration-200 group-hover:translate-x-1"
        aria-hidden
      />
    </Link>
  );
}

/* ─── Diagonal Stripe Pattern ─── */
function StripePattern({ color }: { color: "teal" | "orange" }) {
  const bgColor = color === "teal" ? "#0b5fb0" : "#f97316";
  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full opacity-10"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <pattern
          id={`stripes-${color}`}
          width="8"
          height="8"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="8"
            stroke={bgColor}
            strokeWidth="2"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#stripes-${color})`} />
    </svg>
  );
}

/* ─── Single Pricing Card ─── */
function PricingCard({
  plan,
  location,
  variant,
  index,
  isRaised,
}: {
  plan: Plan;
  location: Location;
  variant: "teal" | "white" | "orange";
  index: number;
  isRaised?: boolean;
}) {
  const tier = PLAN_TIERS[plan.speed] ?? { label: "Fiber", idealFor: "High-speed" };
  const features = PLAN_FEATURES[plan.speed] ?? {
    included: ["Unlimited data", "Local support"],
    excluded: [],
  };

  const isDark = variant !== "white";
  const ribbonColor =
    variant === "teal"
      ? "bg-[#084a8a]"
      : variant === "orange"
        ? "bg-[#ea580c]"
        : "bg-[#f97316]";

  const cardBg =
    variant === "teal"
      ? "bg-[#0b5fb0]"
      : variant === "orange"
        ? "bg-[#f97316]"
        : "bg-white";

  const textColor = isDark ? "text-white" : "text-[#071426]";
  const mutedColor = isDark ? "text-white/70" : "text-slate-500";
  const subMuted = isDark ? "text-white/50" : "text-slate-400";
  const dividerColor = isDark ? "bg-white/20" : "bg-slate-200";

  const btnVariant =
    variant === "teal" ? "orange" : variant === "orange" ? "white" : "teal";

  return (
    <article
      style={{ animationDelay: `${index * 80}ms` }}
      className="group relative z-10 flex h-full flex-col"
    >
      {/* Ribbon fold top */}
      <div className="relative">
        <div
          className={cn(
            "relative mx-auto w-[85%] rounded-t-lg px-3 pt-3 pb-2.5 text-center",
            ribbonColor,
          )}
        >
          <p className="fs-10 font-bold uppercase tracking-[0.12em] text-white/80">
            {tier.idealFor}
          </p>
          <h3 className="mt-0.5 text-lg font-extrabold uppercase tracking-wide text-white">
            {tier.label}
          </h3>
        </div>
        {/* Fold shadow */}
        <div
          className="absolute -bottom-2 left-1/2 h-4 w-[85%] -translate-x-1/2"
          style={{
            background:
              "linear-gradient(to bottom, rgba(0,0,0,0.15), transparent)",
          }}
        />
      </div>

      {/* Main card body */}
      <div
        className={cn(
          "relative flex flex-1 flex-col overflow-hidden rounded-b-2xl px-4 pt-5 pb-6 shadow-lg",
          cardBg,
          isRaised && "shadow-2xl",
          variant === "teal" && "shadow-[0_12px_40px_rgba(11,95,176,0.3)]",
          variant === "orange" && "shadow-[0_12px_40px_rgba(249,115,22,0.3)]",
          variant === "white" && "shadow-[0_12px_40px_rgba(7,20,38,0.12)]",
        )}
      >
        {/* Diagonal stripe overlay for dark cards */}
        {isDark && <StripePattern color={variant === "teal" ? "teal" : "orange"} />}

        {/* Speed Display */}
        <div className="relative z-10 mt-1 text-center">
          <div className="flex items-baseline justify-center gap-1">
            <span
              className={cn(
                "text-3xl font-black leading-none tracking-tight",
                textColor,
              )}
            >
              {plan.speed}
            </span>
            <span
              className={cn("fs-11 font-bold uppercase tracking-wide", mutedColor)}
            >
              Mbps
            </span>
          </div>
        </div>

        {/* Divider */}
        <div className={cn("relative z-10 my-4 h-px", dividerColor)} />

        {/* Features List */}
        <ul className="relative z-10 mb-5 flex-1 space-y-2">
          {features.included.map((feature, i) => (
            <li key={`inc-${i}`} className="flex items-center gap-2">
              <span
                className={cn(
                  "grid size-5 shrink-0 place-items-center rounded-full",
                  variant === "teal"
                    ? "bg-white text-[#0b5fb0]"
                    : variant === "orange"
                      ? "bg-white text-[#f97316]"
                      : "bg-[#0b5fb0] text-white",
                )}
              >
                <Check size={12} strokeWidth={3} aria-hidden />
              </span>
              <span
                className={cn("fs-12 font-medium leading-snug", textColor)}
              >
                {feature}
              </span>
            </li>
          ))}
          {features.excluded.map((feature, i) => (
            <li key={`exc-${i}`} className="flex items-center gap-2">
              <span
                className={cn(
                  "grid size-5 shrink-0 place-items-center rounded-full",
                  variant === "teal"
                    ? "bg-white/25 text-white"
                    : variant === "orange"
                      ? "bg-white/25 text-white"
                      : "bg-slate-200 text-slate-500",
                )}
              >
                <X size={11} strokeWidth={3} aria-hidden />
              </span>
              <span
                className={cn("fs-12 leading-snug line-through", subMuted)}
              >
                {feature}
              </span>
            </li>
          ))}
        </ul>

        {/* Price */}
        <div className="relative z-10 mb-5 text-center">
          <div className="flex items-baseline justify-center gap-0.5">
            <span className={cn("fs-12 font-bold", mutedColor)}>KSh</span>
            <span
              className={cn(
                "text-2xl font-black leading-none tracking-tight",
                textColor,
              )}
            >
              {plan.price.toLocaleString("en-KE")}
            </span>
          </div>
          <p className={cn("mt-1 fs-11 font-medium", subMuted)}>per month</p>
        </div>

        {/* CTA Button */}
        <div className="relative z-10 flex justify-center">
          <HexButton variant={btnVariant}>
            Buy Now
          </HexButton>
        </div>
      </div>
    </article>
  );
}

/* ─── Main Section ─── */
export function PackagesSection() {
  const [location, setLocation] = useState<Location>("Nyahururu");
  const plans = PACKAGES[location];

  return (
    <section
      id="internet-packages"
      className="relative overflow-hidden bg-[#f4f7fb]"
    >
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
            Pick your town below to view unlimited monthly home and business plans with zero data caps.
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

        {/* Ribbon Pricing Cards */}
        <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
          {plans.map((plan, index) => {
            const variantOrder: Array<"teal" | "white" | "orange"> = [
              "teal",
              "white",
              "orange",
              "white",
              "teal",
            ];
            const variant = variantOrder[index % variantOrder.length] ?? "white";
            const isRaised = Boolean(plan.popular);

            return (
              <div key={`${location}-${plan.speed}`} className="h-full w-full">
                <PricingCard
                  plan={plan}
                  location={location}
                  variant={variant}
                  index={index}
                  isRaised={isRaised}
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

        {/* Bottom Trust Strip */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs font-medium text-slate-500">
          <span className="inline-flex items-center gap-2">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#0b5fb0] text-white">
              <ShieldCheck size={16} aria-hidden />
            </span>
            No hidden charges
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#0b5fb0] text-white">
              <Wifi size={16} aria-hidden />
            </span>
            Truly unlimited data
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#0b5fb0] text-white">
              <Zap size={16} aria-hidden />
            </span>
            Fast local installation & 24/7 support
          </span>
        </div>
      </div>
    </section>
  );
}
