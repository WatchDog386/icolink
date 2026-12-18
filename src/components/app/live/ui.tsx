import { keepPreviousData, useQuery, type QueryKey } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import {
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FolderX,
  Search,
  X,
} from "lucide-react";
import { useCallback, useEffect, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ApiError } from "@/lib/api";
import type { Paginated } from "@/lib/live-api";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

/*
 * The live dashboard's page kit, after dashboard.paystack.com/v2:
 *
 *   ┌ rail ────────┐ ┌ panel ───────────────────────────────┐
 *   │ Business ⇅   │ │ Title                      [action]  │
 *   │ ◇ Command…   │ ├──────────────────────────────────────┤
 *   │ ▭ Transac…   │ │ [Filter by date] [Date is …  ×]  ⌄  │
 *   │ …            │ │ table / empty note                   │
 *   └──────────────┘ └──────────────────────────────────────┘
 *
 * Pixel sizes throughout, because the root font size is 14px.
 */

/* --------------------------------------------------------------- format */

export function money(minor: number | null | undefined, currency = "KES") {
  const value = (minor ?? 0) / 100;
  return `${currency} ${value.toLocaleString("en-KE", {
    minimumFractionDigits: value % 1 === 0 && value === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

const CHANNELS: Record<string, string> = {
  mpesa: "M-Pesa",
  airtel: "Airtel Money",
  card: "Card",
  pesalink: "PesaLink",
  bank: "Bank transfer",
};

export const channelName = (provider: string) => CHANNELS[provider.toLowerCase()] ?? provider;

export const humanize = (value: string) => {
  const text = value.replace(/[_-]+/g, " ").toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
};

/* ---------------------------------------------------------------- data */

/** A live-dashboard query. Keeps the previous page on screen while the next loads. */
export function useLiveQuery<T>(key: QueryKey, fn: () => Promise<T>) {
  return useQuery({
    queryKey: ["live", ...key],
    queryFn: fn,
    placeholderData: keepPreviousData,
    retry: (count, error) => !(error instanceof ApiError && error.status < 500) && count < 2,
  });
}

/** API errors carry a message written for people; anything else gets the fallback. */
export const errorText = (error: unknown, fallback = "Something went wrong") =>
  error instanceof ApiError || (error instanceof Error && error.name === "Error")
    ? error.message
    : fallback;

/**
 * Settings the API has no column for yet, kept in this browser and scoped to
 * the business, so switching businesses never shows another one's values.
 */
export function usePersisted<T>(section: string, initial: T) {
  const { user } = useAuth();
  const key = `pf-live:${user?.merchant?.id ?? "none"}:${section}`;

  const read = useCallback((): T => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw) as T;
        return typeof initial === "object" && initial !== null && !Array.isArray(initial)
          ? { ...initial, ...parsed }
          : parsed;
      }
    } catch {
      /* storage unavailable or corrupt */
    }
    return initial;
    // `initial` is a literal at every call site; the key is what changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const [value, setValue] = useState<T>(read);
  useEffect(() => setValue(read()), [read]);

  const save = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const resolved = typeof next === "function" ? (next as (p: T) => T)(prev) : next;
        try {
          localStorage.setItem(key, JSON.stringify(resolved));
        } catch {
          /* private mode */
        }
        return resolved;
      });
    },
    [key],
  );

  return [value, save] as const;
}

/* -------------------------------------------------------------- buttons */

type Variant = "primary" | "secondary" | "ghost" | "danger";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-fx-green text-white hover:bg-fx-green-hover",
  secondary: "border border-lv-line bg-white text-lv-text hover:bg-lv-soft",
  ghost: "text-lv-body hover:bg-lv-soft",
  danger: "bg-lv-red text-white hover:bg-lv-red/90",
};

export function liveButtonClass(variant: Variant = "secondary", size: "sm" | "md" = "md") {
  return cn(
    "inline-flex shrink-0 items-center justify-center gap-[6px] whitespace-nowrap rounded-[8px] font-medium transition-colors",
    "focus:outline-none focus-visible:ring-2 focus-visible:ring-lv-blue/40 disabled:pointer-events-none disabled:opacity-50",
    size === "sm" ? "h-[30px] px-[10px] text-[13px]" : "h-[36px] px-[14px] text-[14px]",
    VARIANTS[variant],
  );
}

export function LiveButton({
  variant = "secondary",
  size = "md",
  icon: Icon,
  busy = false,
  className,
  children,
  ...props
}: {
  variant?: Variant;
  size?: "sm" | "md";
  icon?: LucideIcon | undefined;
  busy?: boolean;
  className?: string | undefined;
  children?: ReactNode;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children">) {
  return (
    <button
      type="button"
      {...props}
      disabled={props.disabled || busy}
      className={cn(liveButtonClass(variant, size), className)}
    >
      {busy ? (
        <span
          aria-hidden
          className="size-[14px] animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      ) : Icon ? (
        <Icon size={size === "sm" ? 14 : 16} strokeWidth={1.8} aria-hidden />
      ) : null}
      {children}
    </button>
  );
}

/* ---------------------------------------------------------------- panel */

/**
 * Headings in the type of the homepage platform blade: Roboto at 32px (28px
 * on phones) for a page title, as its "Get the most out of ICOLINK", and 20px
 * for a section title, as its "Customer stories"; one weight heavier than
 * the blade's light 300, so they hold up on white.
 */
export const pageTitleCls =
  "edb-type text-[28px] font-normal leading-[1.2] tracking-normal text-lv-text sm:text-[32px]";
export const sectionTitleCls =
  "edb-type text-[20px] font-normal leading-[28px] tracking-normal text-lv-text";

/** The white rounded panel every live page sits in. */
export function LivePage({
  title,
  description,
  actions,
  toolbar,
  children,
  footer,
}: {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  /** Filters under the title: date chips, search, selects. */
  toolbar?: ReactNode;
  children: ReactNode;
  /** Pinned under the scrolling body, e.g. a pager. */
  footer?: ReactNode;
}) {
  return (
    <section className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-white">
      <header className="flex min-h-[72px] shrink-0 flex-wrap items-center gap-x-[12px] gap-y-[8px] border-b border-lv-line px-[16px] py-[12px] sm:px-[20px]">
        <div className="min-w-0 flex-1">
          <h1 className={cn(pageTitleCls, "truncate")}>{title}</h1>
          {description ? (
            <p className="mt-[1px] text-[13px] leading-[18px] text-lv-muted">{description}</p>
          ) : null}
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-[8px]">{actions}</div> : null}
      </header>
      {toolbar ? (
        <div className="flex shrink-0 flex-wrap items-center gap-[8px] border-b border-lv-line px-[16px] py-[12px] sm:px-[20px]">
          {toolbar}
        </div>
      ) : null}
      <div className="custom-scrollbar flex min-h-0 flex-1 flex-col overflow-y-auto">
        {children}
      </div>
      {footer}
    </section>
  );
}

/** Rounded card inside a page, e.g. a stat tile or a settings block. */
export function Tile({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-[10px] border border-lv-line bg-white", className)}>{children}</div>
  );
}

/**
 * The empty state from the onboarding dashboard: a green outlined folder with
 * a cross, a short title ("No refunds") and one line on why. A full-page list
 * sets it on the grey canvas under its filters; inside a card, `compact` drops
 * the canvas and shrinks it.
 */
export function EmptyNote({
  title,
  children,
  action,
  compact = false,
  className,
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  compact?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-1 flex-col items-center text-center",
        compact
          ? "justify-center px-[16px] py-[28px]"
          : "bg-dash-canvas px-[20px] pb-[60px] pt-[70px]",
        className,
      )}
    >
      <FolderX
        aria-hidden
        size={compact ? 44 : 60}
        strokeWidth={1.2}
        className="shrink-0 text-dash-green"
      />
      <p
        className={cn(
          "mt-[10px] text-dash-text",
          compact ? "text-[18px] leading-[24px]" : "text-[22px] leading-[28px]",
        )}
      >
        {title}
      </p>
      {children ? (
        <p className="mt-[6px] max-w-[440px] text-[14px] leading-[20px] text-dash-text">
          {children}
        </p>
      ) : null}
      {action ? <div className="mt-[14px]">{action}</div> : null}
    </div>
  );
}

/** The line under a filtered list that came back empty. */
export const noResults = (things: string) =>
  `There are no ${things} for this query. Please try another query or clear your filters.`;

/* --------------------------------------------------------------- status */

const TONES = {
  green: "bg-lv-green-soft text-lv-green",
  amber: "bg-lv-amber-soft text-lv-amber",
  red: "bg-lv-red-soft text-lv-red",
  blue: "bg-lv-blue-soft text-lv-blue",
  grey: "bg-lv-soft text-lv-muted",
} as const;

const TONE_OF: Record<string, keyof typeof TONES> = {
  success: "green",
  successful: "green",
  active: "green",
  settled: "green",
  paid: "green",
  won: "green",
  completed: "green",
  delivered: "green",
  enabled: "green",
  pending: "amber",
  processing: "amber",
  queued: "amber",
  requested: "amber",
  under_review: "amber",
  needs_response: "amber",
  invited: "amber",
  failed: "red",
  reversed: "red",
  lost: "red",
  revoked: "red",
  cancelled: "red",
  canceled: "red",
  rejected: "red",
  abandoned: "grey",
  inactive: "grey",
  disabled: "grey",
  expired: "grey",
};

export function StatusBadge({ status, label }: { status: string; label?: string }) {
  const tone = TONE_OF[status.toLowerCase()] ?? "grey";
  return (
    <span
      className={cn(
        "inline-flex h-[22px] items-center rounded-[6px] px-[8px] text-[12px] font-medium",
        TONES[tone],
      )}
    >
      {label ?? humanize(status)}
    </span>
  );
}

/* -------------------------------------------------------------- filters */

export interface Period {
  value: string;
  label: string;
  /** Days back from today; null for all time. */
  days: number | null;
}

export const PERIODS: Period[] = [
  { value: "today", label: "Today", days: 1 },
  { value: "week", label: "Last 7 days", days: 7 },
  { value: "month", label: "Last 30 days", days: 30 },
  { value: "quarter", label: "Last 90 days", days: 90 },
  { value: "year", label: "Last 12 months", days: 365 },
  { value: "all", label: "All time", days: null },
];

export const periodOf = (value: string | undefined) =>
  PERIODS.find((p) => p.value === value) ?? PERIODS[2]!;

/** ISO date for the start of a period, for the API's `from` filter. */
export function periodStart(period: Period) {
  if (period.days === null) return undefined;
  const d = new Date();
  d.setDate(d.getDate() - (period.days - 1));
  return d.toISOString().slice(0, 10);
}

const chipCls =
  "inline-flex h-[30px] items-center gap-[6px] rounded-[8px] border border-lv-line bg-white px-[10px] text-[13px] text-lv-body transition-colors hover:bg-lv-soft";

/** "Filter by date" plus the active "Date is Last 30 days ×" chip. */
export function PeriodFilter({
  value,
  onChange,
  periods = PERIODS,
  fallback = "month",
}: {
  value: string;
  onChange: (value: string) => void;
  periods?: Period[];
  /** What × resets to. */
  fallback?: string;
}) {
  const active = periods.find((p) => p.value === value) ?? periods[0]!;
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger className={chipCls}>
          <CalendarDays size={14} strokeWidth={1.7} aria-hidden />
          Filter by date
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="min-w-[190px]">
          {periods.map((p) => (
            <DropdownMenuItem
              key={p.value}
              onSelect={() => onChange(p.value)}
              className="justify-between text-[13px]"
            >
              {p.label}
              {p.value === active.value ? <Check size={14} className="text-lv-blue" /> : null}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <span className={cn(chipCls, "cursor-default gap-[4px] hover:bg-white")}>
        <span className="text-lv-muted">Date is</span>
        <span className="text-lv-text">{active.label}</span>
        {active.value !== fallback ? (
          <button
            type="button"
            onClick={() => onChange(fallback)}
            aria-label="Clear date filter"
            className="-mr-[4px] ml-[4px] grid size-[18px] place-items-center rounded text-lv-muted hover:bg-lv-soft hover:text-lv-text"
          >
            <X size={13} />
          </button>
        ) : null}
      </span>
    </>
  );
}

/** A small dropdown chip, e.g. "Status: All ⌄". */
export function ChipSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  const current = options.find((o) => o.value === value) ?? options[0];
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={chipCls}>
        <span className="text-lv-muted">{label}</span>
        <span className="text-lv-text">{current?.label}</span>
        <ChevronDown size={13} className="text-lv-muted" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-[170px]">
        {options.map((o) => (
          <DropdownMenuItem
            key={o.value}
            onSelect={() => onChange(o.value)}
            className="justify-between text-[13px]"
          >
            {o.label}
            {o.value === value ? <Check size={14} className="text-lv-blue" /> : null}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Search box that reports after the user pauses typing. */
export function SearchBox({
  value,
  onChange,
  placeholder = "Search",
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  useEffect(() => {
    if (draft === value) return;
    const t = window.setTimeout(() => onChange(draft), 300);
    return () => window.clearTimeout(t);
  }, [draft, value, onChange]);

  return (
    <label className="relative ml-auto flex h-[30px] w-full items-center sm:w-[240px]">
      <Search
        size={14}
        className="pointer-events-none absolute left-[10px] text-lv-muted"
        aria-hidden
      />
      <input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-full w-full rounded-[8px] border border-lv-line bg-white pl-[30px] pr-[10px] text-[13px] text-lv-text outline-none placeholder:text-lv-faint focus:border-lv-blue"
      />
    </label>
  );
}

/* ---------------------------------------------------------------- table */

export interface LiveColumn<T> {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  align?: "left" | "right";
  /** Hide on narrow screens. */
  wide?: boolean;
}

export function LiveTable<T>({
  columns,
  rows,
  rowKey,
  loading,
  error,
  onRetry,
  empty,
  onRowClick,
}: {
  columns: LiveColumn<T>[];
  rows: T[] | undefined;
  rowKey: (row: T) => string;
  loading?: boolean;
  error?: unknown;
  onRetry?: () => void;
  /** Shown when there are no rows. */
  empty: ReactNode;
  onRowClick?: (row: T) => void;
}) {
  if (error && !rows?.length) {
    return (
      <EmptyNote
        title="Couldn't load this list"
        action={
          onRetry ? (
            <LiveButton size="sm" onClick={onRetry}>
              Try again
            </LiveButton>
          ) : undefined
        }
      >
        {errorText(error)}
      </EmptyNote>
    );
  }
  if (!loading && rows && rows.length === 0) return <>{empty}</>;

  const cellCls = (c: LiveColumn<T>) =>
    cn(
      "px-[16px] py-[12px] first:pl-[20px] last:pr-[20px]",
      c.align === "right" && "text-right",
      c.wide && "hidden md:table-cell",
    );

  return (
    <div className="min-w-0 overflow-x-auto">
      <table className="w-full border-collapse text-left text-[13px]">
        <thead>
          <tr className="border-b border-lv-line">
            {columns.map((c) => (
              <th
                key={c.key}
                scope="col"
                className={cn(cellCls(c), "whitespace-nowrap py-[10px] font-medium text-lv-muted")}
              >
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading && !rows
            ? Array.from({ length: 6 }, (_, i) => (
                <tr key={i} className="border-b border-lv-line last:border-0">
                  {columns.map((c) => (
                    <td key={c.key} className={cellCls(c)}>
                      <span className="block h-[12px] w-[70%] animate-pulse rounded bg-lv-soft" />
                    </td>
                  ))}
                </tr>
              ))
            : rows?.map((row) => (
                <tr
                  key={rowKey(row)}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={cn(
                    "border-b border-lv-line text-lv-body last:border-0",
                    onRowClick && "cursor-pointer transition-colors hover:bg-[#fafafb]",
                  )}
                >
                  {columns.map((c) => (
                    <td key={c.key} className={cellCls(c)}>
                      {c.cell(row)}
                    </td>
                  ))}
                </tr>
              ))}
        </tbody>
      </table>
    </div>
  );
}

export function Pager({
  meta,
  onPage,
}: {
  meta: Paginated<unknown>["meta"] | undefined;
  onPage: (page: number) => void;
}) {
  if (!meta || meta.total === 0) return null;
  const from = (meta.current_page - 1) * meta.per_page + 1;
  const to = Math.min(meta.current_page * meta.per_page, meta.total);
  return (
    <div className="flex shrink-0 items-center justify-between gap-3 border-t border-lv-line px-[20px] py-[10px] text-[13px] text-lv-muted">
      <span className="numeric">
        {from}–{to} of {meta.total.toLocaleString("en-KE")}
      </span>
      <span className="flex items-center gap-[6px]">
        <LiveButton
          size="sm"
          icon={ChevronLeft}
          aria-label="Previous page"
          disabled={meta.current_page <= 1}
          onClick={() => onPage(meta.current_page - 1)}
        />
        <LiveButton
          size="sm"
          icon={ChevronRight}
          aria-label="Next page"
          disabled={meta.current_page >= meta.last_page}
          onClick={() => onPage(meta.current_page + 1)}
        />
      </span>
    </div>
  );
}

/* --------------------------------------------------------------- dialogs */

export interface FormField {
  id: string;
  label: string;
  type?:
    "text" | "email" | "url" | "number" | "money" | "date" | "select" | "textarea" | "password";
  placeholder?: string;
  options?: { value: string; label: string }[];
  optional?: boolean;
  hint?: string;
}

export const inputCls =
  "w-full rounded-[8px] border border-lv-line bg-white px-[12px] text-[14px] text-lv-text outline-none transition-colors placeholder:text-lv-faint focus:border-lv-blue disabled:bg-lv-soft disabled:text-lv-muted";

/**
 * Create/edit dialog for the live pages. `onSubmit` may throw; its message is
 * shown under the form and the dialog stays open.
 */
export function FormDialog({
  open,
  onOpenChange,
  title,
  description,
  fields,
  initial,
  submitLabel,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string | undefined;
  fields: FormField[];
  initial?: Record<string, string> | undefined;
  submitLabel: string;
  onSubmit: (values: Record<string, string>) => Promise<void> | void;
}) {
  const [values, setValues] = useState<Record<string, string>>(initial ?? {});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setValues(initial ?? {});
      setError(null);
    }
    // Reset on each opening only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const submit = async () => {
    const missing = fields.find((f) => !f.optional && !values[f.id]?.trim());
    if (missing) {
      setError(`${missing.label} is required.`);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await onSubmit(values);
      onOpenChange(false);
    } catch (err) {
      setError(errorText(err, "That didn't save. Try again."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => (busy ? undefined : onOpenChange(o))}>
      <DialogContent className="gap-[18px] rounded-[12px] border-lv-line p-[24px] sm:max-w-[460px]">
        <DialogHeader className="text-left">
          <DialogTitle className="text-[17px] font-semibold text-lv-text">{title}</DialogTitle>
          <DialogDescription className={cn("text-[13px] text-lv-muted", !description && "sr-only")}>
            {description ?? title}
          </DialogDescription>
        </DialogHeader>
        <form
          className="grid gap-[14px]"
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          {fields.map((f) => {
            const set = (v: string) => setValues((prev) => ({ ...prev, [f.id]: v }));
            const v = values[f.id] ?? "";
            return (
              <label key={f.id} className="block">
                <span className="text-[13px] font-medium text-lv-body">
                  {f.label}
                  {f.optional ? (
                    <span className="font-normal text-lv-faint"> (optional)</span>
                  ) : null}
                </span>
                <span className="mt-[6px] block">
                  {f.type === "select" ? (
                    <select
                      value={v}
                      onChange={(e) => set(e.target.value)}
                      className={cn(inputCls, "h-[38px]")}
                    >
                      <option value="">{f.placeholder ?? "Select…"}</option>
                      {f.options?.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  ) : f.type === "textarea" ? (
                    <textarea
                      value={v}
                      onChange={(e) => set(e.target.value)}
                      placeholder={f.placeholder}
                      rows={3}
                      className={cn(inputCls, "py-[9px] leading-[20px]")}
                    />
                  ) : (
                    <input
                      type={f.type === "money" ? "number" : (f.type ?? "text")}
                      {...(f.type === "money"
                        ? { min: "1", step: "0.01", inputMode: "decimal" as const }
                        : {})}
                      value={v}
                      onChange={(e) => set(e.target.value)}
                      placeholder={f.placeholder}
                      className={cn(inputCls, "h-[38px]")}
                    />
                  )}
                </span>
                {f.hint ? (
                  <span className="mt-[5px] block text-[12px] text-lv-muted">{f.hint}</span>
                ) : null}
              </label>
            );
          })}
          {error ? (
            <p
              role="alert"
              className="rounded-[8px] bg-lv-red-soft px-[12px] py-[8px] text-[13px] text-lv-red"
            >
              {error}
            </p>
          ) : null}
          <div className="flex justify-end gap-[8px] pt-[4px]">
            <LiveButton onClick={() => onOpenChange(false)} disabled={busy}>
              Cancel
            </LiveButton>
            <LiveButton type="submit" variant="primary" busy={busy}>
              {submitLabel}
            </LiveButton>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/** Major-unit input ("1,250.50") to the API's minor units. */
export const toMinor = (value: string | undefined) =>
  Math.round(Number((value ?? "").replace(/,/g, "")) * 100);

/** Right-hand detail sheet for a clicked row. */
export function DetailSheet({
  open,
  onOpenChange,
  title,
  subtitle,
  rows,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  subtitle?: ReactNode;
  rows: [string, ReactNode][];
  children?: ReactNode;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto border-lv-line p-0 sm:max-w-[440px]">
        <SheetHeader className="border-b border-lv-line px-[20px] py-[18px] text-left">
          <SheetTitle className="pr-[24px] text-[17px] font-semibold text-lv-text">
            {title}
          </SheetTitle>
          <SheetDescription className={cn("text-[13px] text-lv-muted", !subtitle && "sr-only")}>
            {subtitle ?? "Details"}
          </SheetDescription>
        </SheetHeader>
        <dl className="px-[20px] py-[6px]">
          {rows.map(([label, value]) => (
            <div
              key={label}
              className="flex items-start justify-between gap-[16px] border-b border-lv-line py-[12px] text-[13px] last:border-0"
            >
              <dt className="shrink-0 text-lv-muted">{label}</dt>
              <dd className="min-w-0 break-words text-right text-lv-text">{value ?? "—"}</dd>
            </div>
          ))}
        </dl>
        {children ? <div className="px-[20px] pb-[20px]">{children}</div> : null}
      </SheetContent>
    </Sheet>
  );
}

/* ------------------------------------------------------------- settings */

/** A titled block on a settings page. */
export function SettingsBlock({
  title,
  description,
  actions,
  children,
  footer,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <Tile>
      <div className="flex flex-wrap items-start justify-between gap-[12px] border-b border-lv-line px-[20px] py-[16px]">
        <div className="min-w-0">
          <h2 className={sectionTitleCls}>{title}</h2>
          {description ? (
            <p className="mt-[2px] max-w-[560px] text-[13px] leading-[19px] text-lv-muted">
              {description}
            </p>
          ) : null}
        </div>
        {actions}
      </div>
      <div className="px-[20px] py-[6px]">{children}</div>
      {footer ? (
        <div className="flex justify-end gap-[8px] border-t border-lv-line px-[20px] py-[12px]">
          {footer}
        </div>
      ) : null}
    </Tile>
  );
}

/** Label on the left, control on the right; stacks on phones. */
export function FieldRow({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-x-[24px] gap-y-[6px] border-b border-lv-line py-[14px] last:border-0 md:grid-cols-[220px_1fr]">
      <div>
        <p className="text-[14px] font-medium text-lv-text">{label}</p>
        {hint ? <p className="mt-[2px] text-[12px] leading-[17px] text-lv-muted">{hint}</p> : null}
      </div>
      <div className="flex min-w-0 flex-wrap items-center gap-[8px]">{children}</div>
    </div>
  );
}

/** Blue switch, as on the live-mode toggle. */
export function Switch({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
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
        "relative h-[22px] w-[38px] shrink-0 rounded-full transition-colors disabled:opacity-50",
        checked ? "bg-fx-green" : "bg-[#d5d7dc]",
      )}
    >
      <span
        className={cn(
          "absolute top-[3px] size-[16px] rounded-full bg-white shadow-sm transition-all",
          checked ? "left-[19px]" : "left-[3px]",
        )}
      />
    </button>
  );
}

/** A switch with its label and description, one per line. */
export function ToggleRow({
  label,
  description,
  checked,
  onChange,
  disabled,
}: {
  label: string;
  description?: ReactNode;
  checked: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-[16px] border-b border-lv-line py-[14px] last:border-0">
      <div className="min-w-0">
        <p className="text-[14px] font-medium text-lv-text">{label}</p>
        {description ? (
          <p className="mt-[2px] text-[13px] leading-[19px] text-lv-muted">{description}</p>
        ) : null}
      </div>
      <Switch
        checked={checked}
        onChange={onChange}
        label={label}
        {...(disabled ? { disabled } : {})}
      />
    </div>
  );
}

/** An in-app link styled like the rest of the live dashboard. */
export function TextLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="font-medium text-lv-blue hover:underline">
      {children}
    </Link>
  );
}
