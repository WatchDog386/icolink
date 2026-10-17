import { CreditCard, Smartphone, Wifi } from "lucide-react";
import { LogoMark } from "@/components/app/Logo";
import { cn } from "@/lib/utils";

/*
 * The homepage hero's illustration: TrioPay's three payment rails (M-Pesa,
 * Airtel Money, cards) flowing into one hub and out as a single settlement.
 * Drawn in code rather than traced from any reference, so it scales cleanly
 * and every figure in it is plainly a demo.
 *
 * Geometry: the rails, curves and hub share one 560×330 box. The SVG uses
 * that box as its viewBox and the HTML pieces are placed by percentage of
 * it, so the two stay aligned at every width. The curves start under the
 * rail cards, which paint over them, so a card that wraps taller on a
 * narrow screen never leaves a gap above its line.
 */

const W = 560;
const H = 330;
/** Hub centre, in viewBox units. */
const HUB = { x: 280, y: 228 };

type Rail = {
  name: string;
  amount: string;
  icon: typeof Smartphone;
  /** Tailwind colour classes: icon tile and the dot that rides the line. */
  tile: string;
  stroke: string;
  /** Centre of the card along x, in viewBox units. */
  x: number;
  delay: string;
};

const rails: Rail[] = [
  {
    name: "M-Pesa",
    amount: "+ KES 2,450",
    icon: Smartphone,
    tile: "bg-rail-mpesa/12 text-rail-mpesa",
    stroke: "var(--color-rail-mpesa)",
    x: 88,
    delay: "0s",
  },
  {
    name: "Airtel Money",
    amount: "+ KES 870",
    icon: Wifi,
    tile: "bg-rail-airtel/12 text-rail-airtel",
    stroke: "var(--color-rail-airtel)",
    x: 280,
    delay: "0.9s",
  },
  {
    name: "Cards",
    amount: "+ KES 12,300",
    icon: CreditCard,
    tile: "bg-rail-card/12 text-rail-card",
    stroke: "var(--color-rail-card)",
    x: 472,
    delay: "1.7s",
  },
];

/** A curve from under a rail card down into the top of the hub. */
function railPath(x: number) {
  const top = 40;
  const end = HUB.y - 38;
  if (x === HUB.x) return `M${x} ${top} L${x} ${end}`;
  return `M${x} ${top} C${x} ${top + 110} ${HUB.x} ${end - 70} ${HUB.x} ${end}`;
}

const pct = (v: number, of: number) => `${(v / of) * 100}%`;

/** Share of today's volume per rail, for the split bar on the settlement card. */
const split = [
  { name: "M-Pesa", share: 62, color: "bg-rail-mpesa" },
  { name: "Airtel", share: 23, color: "bg-rail-airtel" },
  { name: "Cards", share: 15, color: "bg-rail-card" },
];

export function HeroFlow({ className }: { className?: string }) {
  const outPath = `M${HUB.x} ${HUB.y + 38} L${HUB.x} ${H}`;

  return (
    <div className={cn("relative mx-auto w-full max-w-[560px] select-none", className)} aria-hidden>
      <div className="relative" style={{ aspectRatio: `${W} / ${H}` }}>
        <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 size-full overflow-visible">
          {rails.map((r) => (
            <g key={r.name}>
              <path
                d={railPath(r.x)}
                fill="none"
                stroke={r.stroke}
                strokeOpacity={0.35}
                strokeWidth={2}
                strokeDasharray="2 6"
                strokeLinecap="round"
              />
              <circle r={4.5} fill={r.stroke} className="hero-flow-dot">
                <animateMotion
                  dur="2.6s"
                  begin={r.delay}
                  repeatCount="indefinite"
                  path={railPath(r.x)}
                  keyPoints="0;1"
                  keyTimes="0;1"
                  calcMode="spline"
                  keySplines="0.4 0 0.2 1"
                />
              </circle>
            </g>
          ))}
          <path d={outPath} stroke="var(--color-ink)" strokeOpacity={0.25} strokeWidth={2} />
          <circle
            cx={HUB.x}
            cy={HUB.y}
            r={38}
            fill="none"
            stroke="var(--color-brand)"
            strokeWidth={2}
            className="hero-pulse"
          />
          <circle r={4.5} fill="var(--color-ink)" className="hero-flow-dot">
            <animateMotion dur="1.3s" repeatCount="indefinite" path={outPath} />
          </circle>
        </svg>

        {rails.map((r, i) => (
          <div
            key={r.name}
            className="hero-bob absolute top-0 w-[30%]"
            style={{ left: pct(r.x - 84, W), animationDelay: `${i * -1.6}s` }}
          >
            <div className="flex flex-col items-center gap-1.5 rounded-xl bg-white px-2 py-2.5 text-center shadow-[0_1px_2px_rgb(16_24_40/0.06),0_10px_24px_-8px_rgb(16_24_40/0.14)] ring-1 ring-gray-900/[0.06] sm:flex-row sm:gap-3 sm:rounded-2xl sm:px-3.5 sm:py-3 sm:text-left lg:flex-col lg:gap-1.5 lg:text-center xl:flex-row xl:gap-3 xl:text-left">
              <span
                className={cn(
                  "grid size-7 shrink-0 place-items-center rounded-lg sm:size-9 sm:rounded-xl",
                  r.tile,
                )}
              >
                <r.icon className="size-4 sm:size-[18px]" strokeWidth={2} />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-[11px] font-semibold leading-4 text-gray-900 sm:text-[13px] sm:leading-5">
                  {r.name}
                </span>
                <span className="block truncate text-[10px] leading-4 tabular-nums text-gray-500 sm:text-[12px]">
                  {r.amount}
                </span>
              </span>
            </div>
          </div>
        ))}

        {/* The hub: TrioPay itself, where the rails meet. */}
        <div
          className="absolute grid aspect-square w-[13.6%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white shadow-[0_8px_24px_-6px_rgb(1_27_51/0.25)] ring-4 ring-paper"
          style={{ left: pct(HUB.x, W), top: pct(HUB.y, H) }}
        >
          <LogoMark className="h-[58%]" />
        </div>
        <div
          className="absolute hidden -translate-y-1/2 items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[12px] font-medium text-gray-700 shadow-sm ring-1 ring-gray-900/[0.06] sm:flex"
          style={{ left: pct(HUB.x + 56, W), top: pct(HUB.y, H) }}
        >
          <span className="size-1.5 rounded-full bg-brand" />
          Reconciled automatically
        </div>
      </div>

      {/* One settlement out, whichever way the customer paid. */}
      <div className="relative rounded-2xl bg-ink p-5 text-white shadow-[0_24px_48px_-16px_rgb(1_27_51/0.45)] sm:rounded-3xl sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[12px] font-medium uppercase tracking-[0.12em] text-white/55">
            Today&apos;s settlement
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-brand-soft">
            <span className="relative flex size-1.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand-soft opacity-60 motion-reduce:animate-none" />
              <span className="relative inline-flex size-1.5 rounded-full bg-brand-soft" />
            </span>
            Live
          </span>
        </div>
        <p className="mt-3 font-display text-[28px] font-bold leading-none tracking-tight tabular-nums sm:text-[34px]">
          KES 1,284,650<span className="text-white/40">.00</span>
        </p>
        <p className="mt-2 text-[13px] text-white/55">
          1,932 payments, paid out to your bank ··· 4821 on T+1
        </p>

        <div className="mt-5 flex h-2 gap-1 overflow-hidden rounded-full">
          {split.map((s) => (
            <span
              key={s.name}
              className={cn("rounded-full", s.color)}
              style={{ width: `${s.share}%` }}
            />
          ))}
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 text-[12px]">
          {split.map((s) => (
            <span key={s.name} className="flex items-center gap-1.5 text-white/70">
              <span className={cn("size-2 rounded-full", s.color)} />
              {s.name}
              <span className="font-semibold tabular-nums text-white">{s.share}%</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
