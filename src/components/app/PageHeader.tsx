import { Link } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import { Copy, FolderX } from "lucide-react";
import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useState,
  type ReactNode,
} from "react";
import { copyText } from "@/lib/actions";
import { cn } from "@/lib/utils";

/*
 * The dashboard page kit, modelled on dashboard.paystack.com:
 *
 *   ┌ top bar ─ "Transactions - 24 (?)" ──────────── Test ◯  🔔  👤 ┐  ← Shell
 *   ├ tabs (optional) ────────────────────────────────────────────┤
 *   ├ toolbar ─ All Time ⌄  Filters | [search]        [Export CSV] ┤  ← Page
 *   │ grey canvas, 30px gutter, white cards              │ rail   │
 *   └────────────────────────────────────────────────────┴────────┘
 *
 * The page title lives in the Shell's top bar, as on Paystack, but it is still
 * owned by the page: <Page> publishes it through PageMetaContext. Sizes are in
 * px because the root font size is 14px, so rem utilities would render every
 * measurement at 87.5% of the reference.
 */

/* ------------------------------------------------------------ page meta */

export interface Crumb {
  label: string;
  onClick?: () => void;
}

export interface PageMeta {
  title: string;
  count?: number;
  /** Shown in the (?) tooltip next to the title. */
  help?: string;
  /** Replaces the title with "Parent › Child" while a detail view is open. */
  crumbs?: Crumb[];
}

const PageMetaContext = createContext<{
  meta: PageMeta | null;
  setMeta: (meta: PageMeta) => void;
}>({ meta: null, setMeta: () => {} });

export function PageMetaProvider({ children }: { children: ReactNode }) {
  const [meta, setMeta] = useState<PageMeta | null>(null);
  return <PageMetaContext.Provider value={{ meta, setMeta }}>{children}</PageMetaContext.Provider>;
}

export const usePageMeta = () => useContext(PageMetaContext).meta;

/** Publish a title (and optional extras) to the surrounding top bar. */
export const useSetPageMeta = () => useContext(PageMetaContext).setMeta;

// Layout effect so the top bar never paints the previous page's title.
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/* ----------------------------------------------------------------- page */

export function Page({
  title,
  count,
  help,
  crumbs,
  tabs,
  filters,
  actions,
  rail,
  railTitle,
  railWidth = "stats",
  surface = "canvas",
  padded = true,
  className,
  children,
}: {
  title: string;
  count?: number;
  help?: string;
  crumbs?: Crumb[];
  /** Tab strip under the top bar (Settings, Terminals). */
  tabs?: ReactNode;
  /** Left side of the toolbar: dropdowns, filters, search. */
  filters?: ReactNode;
  /** Right side of the toolbar: the green action, exports. */
  actions?: ReactNode;
  /** Right-hand column: statistics (300px) or a detail panel (half width). */
  rail?: ReactNode;
  /** Rail header, aligned with the toolbar ("Statistics", "KES"). */
  railTitle?: ReactNode;
  railWidth?: "stats" | "half";
  /** Paystack lists sit on a grey canvas; empty states and forms on white. */
  surface?: "canvas" | "white";
  padded?: boolean;
  className?: string;
  children?: ReactNode;
}) {
  const { setMeta } = useContext(PageMetaContext);
  const crumbKey = crumbs?.map((c) => c.label).join("›") ?? "";

  useIsoLayoutEffect(() => {
    setMeta({
      title,
      ...(count !== undefined ? { count } : {}),
      ...(help ? { help } : {}),
      ...(crumbs ? { crumbs } : {}),
    });
    // Crumb handlers are state setters; the labels are what change.
  }, [title, count, help, crumbKey, setMeta]);

  const toolbar = filters || actions;

  return (
    <div className="flex min-h-full flex-1 flex-col">
      {tabs}
      <div className="flex flex-1 flex-col lg:flex-row">
        <div className={cn("flex min-w-0 flex-1 flex-col", surface === "white" && "bg-white")}>
          {toolbar ? (
            // No bottom rule: the toolbar reads as part of the content
            // below it rather than a band cut off from it.
            <div className="flex min-h-[70px] flex-wrap items-center gap-x-[20px] gap-y-[10px] bg-white px-[16px] py-[12px] sm:px-[30px]">
              <div className="flex min-w-0 flex-wrap items-center gap-x-[20px] gap-y-[10px]">
                {filters}
              </div>
              {actions ? (
                <div className="ml-auto flex flex-wrap items-center gap-[10px]">{actions}</div>
              ) : null}
            </div>
          ) : null}
          <div
            className={cn(
              "flex flex-1 flex-col",
              padded && "gap-[20px] p-[16px] sm:gap-[30px] sm:p-[30px]",
              className,
            )}
          >
            {children}
          </div>
        </div>
        {rail ? (
          <aside
            className={cn(
              "flex shrink-0 flex-col border-t border-dash-line bg-dash-rail lg:border-l lg:border-t-0",
              railWidth === "half" ? "lg:w-[46%]" : "lg:w-[300px]",
            )}
          >
            {railTitle ? (
              <div className="flex min-h-[70px] items-center justify-center border-b border-dash-line px-[20px] text-[15px] text-dash-text">
                {railTitle}
              </div>
            ) : null}
            {rail}
          </aside>
        ) : null}
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------- tabs */

export interface TabItem<T extends string> {
  id: T;
  label: string;
  /** Navigate instead of switching local state. */
  to?: string;
  /** Search params for `to`, e.g. { tab: "team" }. */
  search?: Record<string, string>;
  /** Small red dot, as on Paystack's "Delivery" tab. */
  dot?: boolean;
}

/**
 * Blue text with a 2px underline for the active tab, grey for the rest.
 * `strip` is the full-width white band under the top bar (Settings);
 * without it the tabs sit inside a panel (Analytics | Refunds).
 */
export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  strip = false,
  className,
}: {
  tabs: TabItem<T>[];
  value: T;
  onChange?: (id: T) => void;
  strip?: boolean;
  className?: string;
}) {
  const item = (t: TabItem<T>) => {
    const active = t.id === value;
    const cls = cn(
      "relative inline-flex h-full shrink-0 items-center gap-1.5 whitespace-nowrap text-[15px] transition-colors",
      active ? "text-dash-blue" : "text-dash-muted hover:text-dash-text",
    );
    const inner = (
      <>
        {t.label}
        {t.dot ? <span className="size-[6px] rounded-full bg-dash-red" aria-hidden /> : null}
        {active ? (
          <span className="absolute inset-x-0 bottom-0 h-[2px] bg-dash-blue" aria-hidden />
        ) : null}
      </>
    );
    return t.to ? (
      <Link
        key={t.id}
        to={t.to}
        {...(t.search ? { search: t.search } : {})}
        className={cls}
        aria-current={active ? "page" : undefined}
      >
        {inner}
      </Link>
    ) : (
      <button
        key={t.id}
        type="button"
        role="tab"
        aria-selected={active}
        onClick={() => onChange?.(t.id)}
        className={cls}
      >
        {inner}
      </button>
    );
  };

  return (
    <div
      role="tablist"
      className={cn(
        "custom-scrollbar flex items-stretch gap-[30px] overflow-x-auto border-b border-dash-line",
        strip ? "h-[60px] shrink-0 bg-white px-[16px] sm:px-[30px]" : "h-[52px]",
        className,
      )}
    >
      {tabs.map(item)}
    </div>
  );
}

/* ---------------------------------------------------------------- cards */

/** The white card every Paystack list and form sits in. */
export function Card({
  children,
  className,
  padded = true,
}: {
  children: ReactNode;
  className?: string | undefined;
  padded?: boolean;
}) {
  return (
    <section
      className={cn(
        "min-w-0 rounded-[4px] border border-dash-line bg-white shadow-[0_1px_2px_rgb(0_0_0/0.03)]",
        padded && "p-[20px] sm:p-[30px]",
        className,
      )}
    >
      {children}
    </section>
  );
}

/** A titled card, for the settings-style pages that group several blocks. */
export function SectionCard({
  title,
  description,
  actions,
  children,
  padded = true,
  className,
}: {
  title?: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  padded?: boolean;
  className?: string;
}) {
  return (
    <Card padded={false} className={className}>
      {title ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dash-line px-[20px] py-[16px] sm:px-[30px]">
          <div className="min-w-0">
            <h2 className="text-[15px] font-medium text-dash-text">{title}</h2>
            {description ? (
              <p className="mt-[2px] text-[13px] text-dash-muted">{description}</p>
            ) : null}
          </div>
          {actions}
        </div>
      ) : null}
      {padded ? <div className="p-[20px] sm:px-[30px]">{children}</div> : children}
    </Card>
  );
}

/* ---------------------------------------------------------- empty state */

/**
 * Paystack's empty state: a green outlined folder, a light 22px heading, one
 * line of explanation and the page's green action repeated underneath.
 */
export function EmptyState({
  title,
  description,
  icon: Icon = FolderX,
  action,
  compact = false,
}: {
  title: string;
  description?: string;
  icon?: LucideIcon;
  action?: ReactNode;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center",
        compact ? "px-6 py-[48px]" : "flex-1 px-6 py-[60px]",
      )}
    >
      <Icon className="text-dash-green" size={compact ? 44 : 60} strokeWidth={1.2} aria-hidden />
      <p
        className={cn(
          "mt-[10px] text-dash-text",
          compact ? "text-[18px] leading-[24px]" : "text-[22px] leading-[28px]",
        )}
      >
        {title}
      </p>
      {description ? (
        <p className="mt-[6px] max-w-[320px] text-[14px] leading-[20px] text-dash-text">
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-[14px]">{action}</div> : null}
    </div>
  );
}

/* --------------------------------------------------------- detail pieces */

/** Label on the left, bold value on the right, hairline between rows. */
export function DetailRow({
  label,
  value,
  copy,
  muted = false,
}: {
  label: ReactNode;
  value: ReactNode;
  /** Adds a copy button after the value. */
  copy?: string;
  muted?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-dash-line py-[18px] text-[15px] last:border-0">
      <span className="shrink-0 text-dash-text">{label}</span>
      <span className="flex min-w-0 items-center gap-[10px]">
        <span
          className={cn(
            "min-w-0 break-words text-right",
            muted ? "text-dash-muted" : "font-medium text-dash-text",
          )}
        >
          {value}
        </span>
        {copy ? (
          <button
            type="button"
            onClick={() => void copyText(copy, "Copied")}
            title="Copy"
            aria-label={`Copy ${typeof label === "string" ? label.toLowerCase() : "value"}`}
            className="shrink-0 text-dash-faint transition-colors hover:text-dash-text"
          >
            <Copy size={16} strokeWidth={1.8} />
          </button>
        ) : null}
      </span>
    </div>
  );
}

/** Big headline figure for a rail ("RECEIVED / KES 0.00"). */
export function RailStat({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  icon?: LucideIcon;
}) {
  return (
    <div className="border-b border-dash-line px-[20px] py-[30px] text-center">
      <p className="inline-flex items-center gap-[8px] text-[13px] uppercase tracking-[0.06em] text-dash-text">
        {Icon ? <Icon size={15} strokeWidth={1.6} className="text-dash-muted" aria-hidden /> : null}
        {label}
      </p>
      <p className="numeric mt-[8px] text-[24px] font-semibold text-dash-text">{value}</p>
      {hint ? <p className="mt-[6px] text-[14px] text-dash-muted">{hint}</p> : null}
    </div>
  );
}

/** A label/value line in a rail ("Pending … KES 0.00"). */
export function RailRow({ label, value }: { label: ReactNode; value: ReactNode }) {
  return (
    <div className="mx-[10px] flex items-center justify-between gap-3 border-b border-dash-line px-[14px] py-[20px] text-[14px] text-dash-text">
      <span>{label}</span>
      <span className="numeric font-semibold">{value}</span>
    </div>
  );
}

/** Centred prompt for an empty detail rail ("Click any device to view details"). */
export function RailPrompt({ children }: { children: ReactNode }) {
  return <p className="px-[20px] py-[40px] text-center text-[14px] text-dash-muted">{children}</p>;
}

const AVATAR_TINTS = ["#16437e", "#082b57", "#e8a33d", "#8e6cc9", "#e0645c", "#1b4f95"];

/** Initials in a tinted circle; the tint is stable per name. */
export function Avatar({ name, size = 44 }: { name: string; size?: number }) {
  const initials = name
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
  const hash = [...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  return (
    <span
      aria-hidden
      className="grid shrink-0 place-items-center rounded-full font-medium text-white"
      style={{
        width: size,
        height: size,
        fontSize: Math.round(size * 0.36),
        background: AVATAR_TINTS[hash % AVATAR_TINTS.length],
      }}
    >
      {initials || "?"}
    </span>
  );
}

/** Paystack's switch: grey off, green on, white knob. */
export function Toggle({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Accessible name. */
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative h-[22px] w-[40px] shrink-0 rounded-full transition-colors disabled:opacity-50",
        checked ? "bg-dash-green" : "bg-[#e3e3e3]",
      )}
    >
      <span
        className={cn(
          "absolute top-[3px] size-[16px] rounded-full bg-white shadow-sm transition-all",
          checked ? "left-[21px]" : "left-[3px]",
        )}
      />
    </button>
  );
}
