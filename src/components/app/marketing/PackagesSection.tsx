import { Link } from "@tanstack/react-router";
import { ArrowRight, Sparkles, Wifi } from "lucide-react";
import { useState } from "react";
import { fxBody, fxCardTitle, fxH2, fxPad } from "@/components/app/marketing/fx";
import { cn } from "@/lib/utils";

const LOCATIONS = ["Nyahururu", "Maralal", "Ol Kalou", "Ma4"] as const;
type Location = (typeof LOCATIONS)[number];

type Plan = { speed: number; price: number };

const STANDARD_PLANS: Plan[] = [
  { speed: 8, price: 1500 },
  { speed: 12, price: 2000 },
  { speed: 20, price: 2500 },
  { speed: 25, price: 3000 },
  { speed: 30, price: 3500 },
];

const PACKAGES: Record<Location, Plan[]> = {
  Nyahururu: STANDARD_PLANS,
  Maralal: [
    { speed: 12, price: 2000 },
    { speed: 15, price: 2500 },
    { speed: 20, price: 3000 },
    { speed: 25, price: 3500 },
    { speed: 35, price: 4000 },
  ],
  "Ol Kalou": STANDARD_PLANS,
  Ma4: STANDARD_PLANS,
};

export function PackagesSection() {
  const [location, setLocation] = useState<Location>("Nyahururu");
  const plans = PACKAGES[location];

  return (
    <section id="internet-packages" className="bg-white">
      <div className={cn("page-container", fxPad)}>
        <div className="text-center">
          <p className="fs-13 font-medium uppercase tracking-[0.12em] text-cta">
            Internet packages
          </p>
          <h2 className={cn(fxH2, "mt-[12px] text-fx-navy")}>Choose your perfect plan</h2>
          <p className={cn(fxBody, "mt-[12px] text-fx-navy/70")}>
            Explore the available internet packages for your area.
          </p>
        </div>

        <div className="mt-[30px] flex flex-col items-center gap-[10px]">
          <span className="inline-flex items-center gap-[6px] fs-13 font-medium uppercase tracking-[0.12em] text-fx-navy/65">
            <Sparkles size={14} aria-hidden />
            Select location
          </span>
          <div
            role="group"
            aria-label="Select location"
            className="inline-flex flex-wrap justify-center gap-[4px] rounded-2xl border border-fx-line bg-mist p-[4px] sm:rounded-full"
          >
            {LOCATIONS.map((loc) => (
              <button
                key={loc}
                type="button"
                onClick={() => setLocation(loc)}
                aria-pressed={location === loc}
                className={cn(
                  "h-[36px] rounded-full px-[18px] fs-13 font-medium transition-colors",
                  location === loc
                    ? "bg-[#0b5fb0] text-white shadow-sm"
                    : "text-fx-navy/65 hover:bg-white hover:text-fx-navy",
                )}
              >
                {loc}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-[38px] grid gap-[18px] sm:grid-cols-2 lg:grid-cols-5">
          {plans.map((plan) => (
            <article
              key={plan.speed}
              className="group relative flex flex-col rounded-[16px] border border-[#dbe5f2] bg-white p-[20px] pt-[24px] transition-all duration-300 hover:-translate-y-1 hover:border-[#0b5fb0]/35 hover:shadow-[0_18px_40px_rgba(8,43,87,0.12)]"
            >
              <span className="mx-auto grid size-[44px] place-items-center rounded-full bg-[#edf4fd] text-[#0b5fb0] transition-colors duration-300 group-hover:bg-[#0b5fb0] group-hover:text-white">
                <Wifi size={20} strokeWidth={1.8} aria-hidden />
              </span>

              <h3 className="mt-[16px] text-center text-fx-navy">
                <span className="numeric fs-24 font-medium leading-none">{plan.speed}</span>{" "}
                <span className="fs-13 font-medium text-fx-navy/65">Mbps</span>
              </h3>

              <div className="my-[18px] h-px bg-fx-line" />

              <p className="text-center text-fx-navy">
                <span className="fs-13 font-medium text-fx-navy/65">KSh</span>{" "}
                <span className="numeric fs-30 font-semibold leading-none tracking-tight">
                  {plan.price.toLocaleString("en-KE")}
                </span>
              </p>
              <p className="mt-[8px] text-center fs-13 text-fx-navy/60">per month · {location}</p>

              <div className="mt-auto pt-[22px]">
                <Link
                  to="/contact"
                  className="inline-flex h-[42px] w-full items-center justify-center gap-[6px] rounded-full bg-cta fs-13 font-medium uppercase tracking-[0.03em] text-white transition-colors hover:bg-cta-hover"
                >
                  Get started
                  <ArrowRight
                    size={15}
                    className="transition-transform group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
