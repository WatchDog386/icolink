import { Link } from "@tanstack/react-router";
import { Eye, EyeOff } from "lucide-react";
import {
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import { LogoMark } from "@/components/app/Logo";
import { cn } from "@/lib/utils";

/**
 * Auth screen shell, laid out like dashboard.paystack.com/v2/login: the logo
 * alone at the top, a short two-line heading, a 400px form column, and
 * artwork along the bottom edge (ours: Nairobi at dusk).
 *
 * `tagline` is the heading's muted second line ("Welcome back!"); `subtitle`
 * is an optional smaller paragraph for screens that need to explain more.
 * `wide` widens the column to 760px for long forms that lay fields out in pairs.
 *
 * Sizes the layout is matched on are in px: the root font size is 14px, so
 * rem utilities would render at 87.5% of Paystack's measurements.
 */
export function AuthLayout({
  title,
  tagline,
  subtitle,
  children,
  footer,
  backdrop = true,
  wide = false,
}: {
  title: string;
  tagline?: string;
  subtitle?: ReactNode;
  children: ReactNode;
  footer: ReactNode;
  backdrop?: boolean | undefined;
  wide?: boolean;
}) {
  return (
    <div className="marketing-type relative flex min-h-screen flex-col overflow-hidden bg-ink">
      <header className="relative z-10 flex justify-center px-4 pt-8">
        <Link to="/" className="flex items-center gap-2.5" aria-label="TrioPay home">
          <LogoMark className="h-12" />
          <span className="text-3xl font-normal leading-none tracking-tight">
            <span className="text-white">Trio</span>
            <span className="text-brand">Pay</span>
          </span>
        </Link>
      </header>

      <main
        className={cn(
          "relative z-10 flex flex-1 justify-center px-4 pt-16 sm:pt-[104px]",
          backdrop ? "pb-48 sm:pb-72" : "pb-16 sm:pb-24",
        )}
      >
        <div className={cn("w-full", wide ? "max-w-[760px]" : "max-w-[400px]")}>
          {/* Kept small so the longest title ("Modern
              payments for Kenya.") stays on one line in the 400px column; the
              wide column has room for a larger one. */}
          <h1
            className={cn(
              "text-center font-light leading-[1.2] text-white",
              wide ? "text-[28px] sm:text-[34px]" : "text-[18px] sm:text-[20px]",
            )}
          >
            {title}
            {tagline ? (
              <>
                <br />
                <span className="text-white/60">{tagline}</span>
              </>
            ) : null}
          </h1>
          {subtitle ? (
            <p className="mt-4 text-pretty text-center text-[16px] leading-[26px] text-white/60">
              {subtitle}
            </p>
          ) : null}
          <div className="mt-8 space-y-5">{children}</div>
          {footer ? (
            <div className="mt-6 text-center text-[16px] text-white/60">{footer}</div>
          ) : null}
        </div>
      </main>

      <AuthBackdrop hidden={!backdrop} />
    </div>
  );
}

/**
 * Auth form field: label row (with an optional action on the right, such as
 * "Forgot password?"), then a transparent 40px input. Password fields get a
 * show/hide toggle. The toggle is a sibling of the input rather than inside a
 * <label>, since a label may only contain the one control it labels.
 */
export function TextField({
  label,
  labelAction,
  hint,
  error,
  className,
  id,
  type,
  ...rest
}: {
  label: string;
  labelAction?: ReactNode;
  hint?: string;
  error?: string;
  className?: string;
} & InputHTMLAttributes<HTMLInputElement>) {
  const inputId = id ?? `field-${label.toLowerCase().replace(/\s+/g, "-")}`;
  const isPassword = type === "password";
  const [reveal, setReveal] = useState(false);

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={inputId} className="text-[15px] font-medium text-white">
          {label}
        </label>
        {labelAction}
      </div>
      <div className="relative mt-2">
        <input
          id={inputId}
          type={isPassword && reveal ? "text" : type}
          className={cn(
            "h-[44px] w-full rounded-xl border bg-white px-[12px] text-[16px] text-gray-900 outline-none transition-colors",
            "placeholder:text-gray-400 focus:ring-2",
            error
              ? "border-red-400 focus:border-red-500 focus:ring-red-500/20"
              : "border-gray-300 focus:border-brand focus:ring-brand/20",
            // Edge draws its own reveal eye inside password fields; hide it so
            // only the toggle below shows.
            isPassword && "pr-11 [&::-ms-clear]:hidden [&::-ms-reveal]:hidden",
            className,
          )}
          {...rest}
        />
        {isPassword ? (
          <button
            type="button"
            onClick={() => setReveal((r) => !r)}
            aria-label={reveal ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-0 grid w-11 place-items-center text-gray-400 transition-colors hover:text-gray-900"
          >
            {reveal ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
          </button>
        ) : null}
      </div>
      {error ? (
        <span className="mt-1.5 block text-[13px] text-red-300">{error}</span>
      ) : hint ? (
        <span className="mt-1.5 block text-[13px] text-white/55">{hint}</span>
      ) : null}
    </div>
  );
}

/** Full-width submit matching the homepage hero CTA: 48px, fx-green. Always solid — never faded. */
export function AuthButton({
  children,
  className,
  ...rest
}: { children: ReactNode; className?: string } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={cn(
        "inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-fx-green px-8 text-center text-[13px] font-normal text-white transition-colors duration-200",
        "hover:bg-fx-green-hover disabled:cursor-not-allowed",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

/* ── Bottom artwork ────────────────────────────────────────────────────────
   Nairobi at dusk: a two-layer skyline led by a KICC-style tower, lit windows,
   a giraffe and acacias at the park's edge, and green payment arcs flowing
   between the towers. Everything sits in navy a step lighter than the page;
   window positions come from a seeded generator so server and client render
   the same picture. Motion is CSS (auth-flow / auth-twinkle in styles.css) so
   reduced-motion users get a still image. */

function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const GROUND = 252;
const far = "#0a2644";
const near = "#0f3155";
const edge = "rgb(255 255 255 / 0.14)";

/** Distant blocks behind the main skyline. */
const BACK: { x: number; w: number; h: number }[] = (() => {
  const rand = seeded(11);
  const out: { x: number; w: number; h: number }[] = [];
  for (let x = 180; x < 1170;) {
    const w = 28 + rand() * 40;
    out.push({ x, w, h: 50 + rand() * 70 });
    x += w + 4 + rand() * 10;
  }
  return out;
})();

/** Main skyline, left to right. `top` picks the roof shape. */
type Tower = { x: number; w: number; h: number; top?: "antenna" | "step" | "slant" };
const TOWERS: Tower[] = [
  { x: 226, w: 64, h: 112 },
  { x: 298, w: 50, h: 158, top: "antenna" },
  // 360–470 is the KICC tower and its rotunda, drawn separately.
  { x: 492, w: 76, h: 128 },
  { x: 578, w: 54, h: 196, top: "step" },
  { x: 642, w: 70, h: 96 },
  { x: 720, w: 88, h: 78 },
  { x: 816, w: 64, h: 104 },
  { x: 890, w: 66, h: 176, top: "slant" },
  { x: 964, w: 58, h: 124 },
  { x: 1030, w: 86, h: 150, top: "antenna" },
  { x: 1124, w: 48, h: 98 },
];

type LitWindow = { x: number; y: number; warm: boolean; twinkle: boolean; delay: number };
const WINDOWS: LitWindow[] = (() => {
  const rand = seeded(29);
  const out: LitWindow[] = [];
  const blocks = [...TOWERS.map((t) => ({ x: t.x, w: t.w, h: t.h })), { x: 396, w: 48, h: 150 }];
  for (const b of blocks) {
    for (let y = GROUND - b.h + 14; y < GROUND - 12; y += 13) {
      for (let x = b.x + 8; x < b.x + b.w - 10; x += 11) {
        if (rand() < 0.2) {
          out.push({ x, y, warm: rand() < 0.7, twinkle: rand() < 0.25, delay: rand() * 4 });
        }
      }
    }
  }
  return out;
})();

/** Payment arcs between rooftops: [start, control, end]. */
const ARCS: [number, number, number, number, number, number][] = [
  [420, 88, 660, -18, 923, 78],
  [323, 96, 450, 30, 605, 58],
  [605, 58, 840, 0, 1073, 104],
  [923, 78, 1010, 40, 1148, 156],
];

function Acacia({ x, s }: { x: number; s: number }) {
  return (
    <g transform={`translate(${x} ${GROUND}) scale(${s})`} fill={near}>
      <path d="M-3 0 L-1 -70 L-22 -104 L-17 -106 L0 -80 L14 -108 L19 -106 L3 -70 L4 0 Z" />
      <path
        d="M-78 -104 Q-60 -128 -10 -132 Q50 -134 80 -110 Q60 -98 0 -100 Q-50 -98 -78 -104 Z"
        stroke={edge}
        strokeWidth={1.5}
      />
    </g>
  );
}

function Giraffe({ x, s }: { x: number; s: number }) {
  // Drawn in a 110×160 box standing on its feet at y=160, facing right.
  return (
    <g transform={`translate(${x} ${GROUND - 160 * s}) scale(${s})`} fill={near}>
      <path
        d="M18 88 Q20 80 30 80 L72 78 Q82 80 82 92 L80 108 Q78 113 70 113 L27 113 Q18 111 18 101 Z"
        stroke={edge}
        strokeWidth={1.5}
      />
      <path d="M66 84 L84 16 L93 17 L81 92 Z" stroke={edge} strokeWidth={1.5} />
      <path d="M82 20 Q84 8 95 8 L106 13 Q108 18 101 20 L90 22 Z" stroke={edge} strokeWidth={1.5} />
      <path d="M88 9 L87 2 M93 9 L93 2" stroke={near} strokeWidth={2.5} strokeLinecap="round" />
      <rect x={24} y={108} width={4.5} height={52} rx={2} />
      <rect x={33} y={108} width={4.5} height={52} rx={2} />
      <rect x={66} y={108} width={4.5} height={52} rx={2} />
      <rect x={75} y={108} width={4.5} height={52} rx={2} />
      <path d="M19 88 L12 112" stroke={near} strokeWidth={2.5} strokeLinecap="round" />
    </g>
  );
}

function AuthBackdrop({ hidden = false }: { hidden?: boolean | undefined }) {
  if (hidden) return null;
  return (
    <svg
      aria-hidden
      viewBox="0 0 1440 260"
      preserveAspectRatio="xMidYMax slice"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-[140px] w-full sm:h-[230px]"
    >
      <defs>
        {/* Squashed to an ellipse (620 wide, ~220 tall) so it fades out
            before the top of the artwork instead of ending in a hard line. */}
        <radialGradient
          id="auth-glow"
          cx="720"
          cy="260"
          r="620"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(0 169) scale(1 0.35)"
        >
          <stop offset="0" stopColor="#1fc341" stopOpacity="0.16" />
          <stop offset="1" stopColor="#1fc341" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Horizon glow behind the city. */}
      <rect x="0" y="0" width="1440" height="260" fill="url(#auth-glow)" />

      {BACK.map((b, i) => (
        <rect key={i} x={b.x} y={GROUND - b.h} width={b.w} height={b.h} fill={far} />
      ))}

      {/* KICC-style tower: shaft, rotunda crown, spire, and the conference
          dome at its foot. */}
      <g fill={near} stroke={edge} strokeWidth={1.5}>
        <path
          d={`M430 ${GROUND} L430 ${GROUND - 40} Q470 ${GROUND - 78} 510 ${GROUND - 40} L510 ${GROUND} Z`}
        />
        <rect x={396} y={GROUND - 150} width={48} height={150} />
        <ellipse cx={420} cy={GROUND - 152} rx={36} ry={8} />
        <path d={`M404 ${GROUND - 158} L420 ${GROUND - 178} L436 ${GROUND - 158} Z`} />
      </g>
      <line x1={420} y1={GROUND - 178} x2={420} y2={GROUND - 196} stroke={edge} strokeWidth={2} />

      {TOWERS.map((t, i) => (
        <g key={i} fill={near} stroke={edge} strokeWidth={1.5}>
          {t.top === "slant" ? (
            <path
              d={`M${t.x} ${GROUND} L${t.x} ${GROUND - t.h + 22} L${t.x + t.w} ${GROUND - t.h} L${t.x + t.w} ${GROUND} Z`}
            />
          ) : (
            <rect x={t.x} y={GROUND - t.h} width={t.w} height={t.h} />
          )}
          {t.top === "step" ? (
            <rect x={t.x + 10} y={GROUND - t.h - 16} width={t.w - 20} height={16} />
          ) : null}
          {t.top === "antenna" ? (
            <line
              x1={t.x + t.w / 2}
              y1={GROUND - t.h}
              x2={t.x + t.w / 2}
              y2={GROUND - t.h - 26}
              strokeWidth={2}
            />
          ) : null}
        </g>
      ))}

      {WINDOWS.map((w, i) => (
        <rect
          key={i}
          x={w.x}
          y={w.y}
          width={5}
          height={7}
          rx={1}
          fill={w.warm ? "#ffd66b" : "#3ddba4"}
          opacity={0.55}
          className={w.twinkle ? "auth-twinkle" : undefined}
          style={w.twinkle ? { animationDelay: `${w.delay}s` } : undefined}
        />
      ))}

      {/* Payments crossing the city. */}
      {ARCS.map(([x1, y1, cx, cy, x2, y2], i) => (
        <g key={i}>
          <path
            d={`M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}`}
            fill="none"
            stroke="#1fc341"
            strokeOpacity={0.18}
            strokeWidth={1.5}
          />
          <path
            d={`M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}`}
            fill="none"
            stroke="#3ddba4"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeDasharray="2 22"
            className="auth-flow"
            style={{ animationDelay: `${i * -0.6}s` }}
          />
          <circle cx={x1} cy={y1} r={3.5} fill="#1fc341" />
          <circle cx={x2} cy={y2} r={3.5} fill="#1fc341" />
        </g>
      ))}

      <Acacia x={110} s={1} />
      {/* The giraffe browses just short of the acacia so its head stays
          clear of the canopy. */}
      <Giraffe x={1182} s={0.9} />
      <Acacia x={1372} s={1.15} />

      <rect x={0} y={GROUND} width={1440} height={260 - GROUND} fill={near} />
      <line x1={0} y1={GROUND} x2={1440} y2={GROUND} stroke={edge} strokeWidth={1.5} />
    </svg>
  );
}
