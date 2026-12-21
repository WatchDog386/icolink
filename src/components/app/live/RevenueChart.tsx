import { useEffect, useMemo, useRef, useState } from "react";
import type { Insights } from "@/lib/live-api";
import { money } from "@/components/app/live/ui";

/*
 * Revenue breakdown: successful revenue per day (or week, or month, for long
 * windows), stacked by channel. Channel colours are fixed per channel, never
 * by rank, so M-Pesa is always blue whatever the filter. The palette is the
 * first three validated categorical slots; the legend under the chart names
 * every colour and prints its total, so no series is identified by colour
 * alone.
 */

const SERIES = [
  { key: "mpesa", label: "M-Pesa", color: "#1b4f95" },
  { key: "airtel", label: "Airtel Money", color: "#eb6834" },
  { key: "card", label: "Card", color: "#16437e" },
  { key: "other", label: "Other", color: "#8b9099" },
] as const;

type SeriesKey = (typeof SERIES)[number]["key"];

interface Bucket {
  label: string;
  /** Long form for the tooltip. */
  title: string;
  values: Record<SeriesKey, number>;
  total: number;
}

const seriesOf = (provider: string): SeriesKey =>
  provider === "mpesa" || provider === "airtel" || provider === "card" ? provider : "other";

const dayFmt = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});
const longFmt = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});
const monthFmt = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });
const monthLongFmt = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const empty = (): Record<SeriesKey, number> => ({ mpesa: 0, airtel: 0, card: 0, other: 0 });

/** Daily up to a month, weekly up to a quarter, monthly beyond. */
function bucketize(series: Insights["revenue_series"], days: number): Bucket[] {
  const today = new Date();
  const end = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  const DAY = 86_400_000;
  const start = end - (days - 1) * DAY;
  const unit = days <= 31 ? "day" : days <= 120 ? "week" : "month";

  const keyOf = (t: number) => {
    const d = new Date(t);
    if (unit === "day") return t;
    if (unit === "week") return start + Math.floor((t - start) / (7 * DAY)) * 7 * DAY;
    return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1);
  };

  const buckets = new Map<number, Bucket>();
  for (let t = start; t <= end; t += DAY) {
    const k = keyOf(t);
    if (buckets.has(k)) continue;
    const d = new Date(Math.max(k, start));
    buckets.set(k, {
      label: unit === "month" ? monthFmt.format(d) : dayFmt.format(d),
      title:
        unit === "day"
          ? longFmt.format(d)
          : unit === "week"
            ? `Week of ${dayFmt.format(d)}`
            : monthLongFmt.format(d),
      values: empty(),
      total: 0,
    });
  }

  for (const row of series) {
    const t = Date.parse(`${row.day}T00:00:00Z`);
    if (Number.isNaN(t) || t < start || t > end) continue;
    const bucket = buckets.get(keyOf(t));
    if (!bucket) continue;
    bucket.values[seriesOf(row.provider)] += row.amount;
    bucket.total += row.amount;
  }

  return [...buckets.values()];
}

function niceMax(max: number) {
  if (max <= 0) return 1;
  const magnitude = 10 ** Math.floor(Math.log10(max));
  const step = [1, 2, 2.5, 5, 10].find((s) => s * magnitude >= max / 4) ?? 10;
  return Math.ceil(max / (step * magnitude)) * step * magnitude;
}

function compact(v: number) {
  if (v >= 1_000_000) return `${+(v / 1_000_000).toFixed(1)}M`;
  if (v >= 1_000) return `${+(v / 1_000).toFixed(1)}K`;
  return String(Math.round(v));
}

/** A bar segment with 4px rounded top corners, for the top of each stack. */
function roundedTop(x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, h, w / 2);
  return `M${x},${y + h}V${y + rr}Q${x},${y} ${x + rr},${y}H${x + w - rr}Q${x + w},${y} ${x + w},${y + rr}V${y + h}Z`;
}

const HEIGHT = 240;
const PAD = { top: 12, right: 8, bottom: 26, left: 44 };
const GAP = 2;

export function RevenueChart({
  series,
  days,
  currency,
}: {
  series: Insights["revenue_series"];
  days: number;
  currency: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      if (entry) setWidth(Math.max(280, Math.floor(entry.contentRect.width)));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const buckets = useMemo(() => bucketize(series, days), [series, days]);
  const totals = useMemo(() => {
    const t = empty();
    for (const b of buckets) for (const s of SERIES) t[s.key] += b.values[s.key];
    return t;
  }, [buckets]);
  const shown = SERIES.filter((s) => s.key !== "other" || totals.other > 0);

  const innerW = width - PAD.left - PAD.right;
  const innerH = HEIGHT - PAD.top - PAD.bottom;
  const top = niceMax(Math.max(...buckets.map((b) => b.total), 0) / 100);
  const slot = innerW / Math.max(buckets.length, 1);
  const barW = Math.max(3, Math.min(28, slot * 0.62));
  const y = (major: number) => PAD.top + innerH - (major / top) * innerH;
  const labelEvery = Math.ceil(buckets.length / Math.max(2, Math.floor(innerW / 64)));

  const active = hover !== null ? buckets[hover] : undefined;

  return (
    <div>
      <div ref={wrap} className="relative" onMouseLeave={() => setHover(null)}>
        <svg
          width={width}
          height={HEIGHT}
          role="img"
          aria-label={`Bill collections by channel: ${shown
            .map((s) => `${s.label} ${money(totals[s.key], currency)}`)
            .join(", ")}`}
          className="block"
        >
          {[0, 0.25, 0.5, 0.75, 1].map((f) => {
            const v = top * f;
            return (
              <g key={f}>
                <line
                  x1={PAD.left}
                  x2={width - PAD.right}
                  y1={y(v)}
                  y2={y(v)}
                  stroke={f === 0 ? "#d9dbe0" : "#eff0f2"}
                  strokeWidth={1}
                />
                <text
                  x={PAD.left - 8}
                  y={y(v)}
                  textAnchor="end"
                  dominantBaseline="middle"
                  className="fill-lv-muted text-[11px]"
                >
                  {compact(v)}
                </text>
              </g>
            );
          })}

          {buckets.map((b, i) => {
            const cx = PAD.left + slot * i + slot / 2;
            const x = cx - barW / 2;
            const nonZero = SERIES.filter((s) => b.values[s.key] > 0);
            let base = y(0);
            return (
              <g key={i}>
                {hover === i ? (
                  <rect
                    x={PAD.left + slot * i}
                    y={PAD.top}
                    width={slot}
                    height={innerH}
                    fill="#f4f5f7"
                  />
                ) : null}
                {nonZero.map((s, si) => {
                  const h = (b.values[s.key] / 100 / top) * innerH;
                  const isTop = si === nonZero.length - 1;
                  // 2px surface gap above every segment that has one on top of it.
                  const drawn = Math.max(1, isTop ? h : h - GAP);
                  const segTop = base - h;
                  base = segTop;
                  return isTop ? (
                    <path key={s.key} d={roundedTop(x, segTop, barW, drawn, 4)} fill={s.color} />
                  ) : (
                    <rect
                      key={s.key}
                      x={x}
                      y={segTop + (h - drawn)}
                      width={barW}
                      height={drawn}
                      fill={s.color}
                    />
                  );
                })}
                {i % labelEvery === 0 ? (
                  <text
                    x={cx}
                    y={HEIGHT - 8}
                    textAnchor="middle"
                    className="fill-lv-muted text-[11px]"
                  >
                    {b.label}
                  </text>
                ) : null}
                {/* Hit target: the whole column, much bigger than the bar. */}
                <rect
                  x={PAD.left + slot * i}
                  y={PAD.top}
                  width={slot}
                  height={innerH}
                  fill="transparent"
                  onMouseEnter={() => setHover(i)}
                />
              </g>
            );
          })}
        </svg>

        {active && hover !== null ? (
          <div
            role="tooltip"
            className="pointer-events-none absolute top-[8px] z-10 w-[200px] rounded-[10px] border border-lv-line bg-white px-[12px] py-[10px] text-[12px] shadow-[0_8px_24px_rgb(0_0_0/0.08)]"
            style={{
              left: Math.min(Math.max(PAD.left + slot * hover + slot / 2 - 100, 0), width - 200),
            }}
          >
            <p className="font-medium text-lv-text">{active.title}</p>
            <ul className="mt-[6px] space-y-[3px]">
              {shown.map((s) => (
                <li key={s.key} className="flex items-center justify-between gap-[8px]">
                  <span className="flex items-center gap-[6px] text-lv-muted">
                    <span className="size-[8px] rounded-[2px]" style={{ background: s.color }} />
                    {s.label}
                  </span>
                  <span className="numeric text-lv-text">
                    {money(active.values[s.key], currency)}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-[6px] flex justify-between border-t border-lv-line pt-[6px] font-medium text-lv-text">
              Total <span className="numeric">{money(active.total, currency)}</span>
            </p>
          </div>
        ) : null}
      </div>

      <ul className="mt-[10px] flex flex-wrap gap-x-[20px] gap-y-[6px] text-[12px]">
        {shown.map((s) => (
          <li key={s.key} className="flex items-center gap-[6px]">
            <span
              className="size-[9px] rounded-[2px]"
              style={{ background: s.color }}
              aria-hidden
            />
            <span className="text-lv-muted">{s.label}</span>
            <span className="numeric font-medium text-lv-text">
              {money(totals[s.key], currency)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
