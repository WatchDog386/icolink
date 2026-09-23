/**
 * The two charts on Paystack's Home: a daily revenue bar chart with pale
 * green bars, and the success-rate ring. Plain SVG, no chart library; the
 * bar chart scales with its container through its viewBox.
 */

function niceMax(max: number) {
  if (max <= 0) return 1;
  const magnitude = 10 ** Math.floor(Math.log10(max));
  const step = [1, 2, 2.5, 5, 10].find((s) => s * magnitude >= max / 5) ?? 10;
  return Math.ceil(max / (step * magnitude)) * step * magnitude;
}

function compact(v: number) {
  if (v >= 1_000_000) return `${+(v / 1_000_000).toFixed(1)}M`;
  if (v >= 1_000) return `${+(v / 1_000).toFixed(1)}K`;
  return String(v);
}

export function BarChart({
  data,
  format = (v) => v.toLocaleString("en-KE"),
  label,
}: {
  data: { label: string; value: number }[];
  /** Formats a value for the hover title. */
  format?: (value: number) => string;
  /** Accessible summary of what the chart shows. */
  label: string;
}) {
  const W = 900;
  const H = 250;
  const left = 44;
  const bottom = 56;
  const top = 10;
  const plotW = W - left - 8;
  const plotH = H - top - bottom;
  const max = niceMax(Math.max(...data.map((d) => d.value)));
  const ticks = [0, 1, 2, 3, 4, 5].map((i) => (max / 5) * i);
  const slot = plotW / Math.max(data.length, 1);
  const barW = Math.min(slot * 0.62, 34);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={label}>
      {ticks.map((t) => {
        const y = top + plotH - (t / max) * plotH;
        return (
          <g key={t}>
            <line x1={left} x2={W - 8} y1={y} y2={y} stroke="#efefef" strokeWidth="1" />
            <text
              x={left - 10}
              y={y + 4}
              textAnchor="end"
              className="fill-dash-muted"
              style={{ fontSize: 12 }}
            >
              {compact(t)}
            </text>
          </g>
        );
      })}
      {data.map((d, i) => {
        const h = Math.max((d.value / max) * plotH, d.value > 0 ? 1 : 0);
        const x = left + i * slot + (slot - barW) / 2;
        const y = top + plotH - h;
        const cx = left + i * slot + slot / 2;
        return (
          <g key={d.label}>
            <rect
              x={x}
              y={y}
              width={barW}
              height={Math.max(h, 1)}
              fill="#eaf6ee"
              stroke="#a9d9b6"
              strokeWidth="1"
            >
              <title>{`${d.label}: ${format(d.value)}`}</title>
            </rect>
            <text
              x={cx}
              y={top + plotH + 14}
              textAnchor="end"
              transform={`rotate(-45 ${cx} ${top + plotH + 14})`}
              className="fill-dash-muted"
              style={{ fontSize: 11 }}
            >
              {d.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/** Green arc on a grey ring with the percentage in the middle. */
export function Donut({ percent, size = 128 }: { percent: number; size?: number }) {
  const stroke = 5;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      role="img"
      aria-label={`${clamped}%`}
    >
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#ececec" strokeWidth={stroke} />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="#3bb75e"
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={`${(clamped / 100) * c} ${c}`}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
      <text
        x="50%"
        y="50%"
        dominantBaseline="central"
        textAnchor="middle"
        className="fill-dash-text"
        style={{ fontSize: size * 0.2 }}
      >
        {clamped}%
      </text>
    </svg>
  );
}
