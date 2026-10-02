import type { ReactNode } from "react";
import { useEffect, useLayoutEffect, useState } from "react";
import { Button } from "@/components/app/Button";
import { useSetPageMeta } from "@/components/app/PageHeader";
import { downloadCsv, toast } from "@/lib/actions";
import { ApiError, type AdminPage } from "@/lib/api";
import { cn } from "@/lib/utils";

// Layout effect so the top bar never paints the previous page's title.
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** The API's largest page, so an export takes as few requests as it can. */
const EXPORT_PAGE_SIZE = 100;
/** Stop here, so one click can't turn into hundreds of requests on a busy gateway. */
const EXPORT_LIMIT = 5_000;

/**
 * "Export CSV" for a paged console list. Walks every page behind the current
 * filters, not just the one on screen, up to EXPORT_LIMIT rows.
 */
export function ExportCsvButton<T>({
  filename,
  headers,
  fetchPage,
  toRow,
}: {
  filename: string;
  headers: string[];
  fetchPage: (page: number, perPage: number) => Promise<AdminPage<T>>;
  toRow: (row: T) => (string | number)[];
}) {
  const [busy, setBusy] = useState(false);

  const run = async () => {
    setBusy(true);
    try {
      const rows: T[] = [];
      let total = 0;
      for (let page = 1; ; page++) {
        const res = await fetchPage(page, EXPORT_PAGE_SIZE);
        rows.push(...res.data);
        total = res.meta.total;
        if (page >= res.meta.last_page || rows.length >= EXPORT_LIMIT) break;
      }
      downloadCsv(filename, headers, rows.slice(0, EXPORT_LIMIT).map(toRow));
      if (total > EXPORT_LIMIT) {
        toast.info(
          `Exported the first ${EXPORT_LIMIT.toLocaleString("en-KE")} of ${total.toLocaleString("en-KE")} rows. Narrow the filters to export the rest.`,
        );
      }
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not export. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Button variant="primary" disabled={busy} onClick={() => void run()}>
      {busy ? "Exporting…" : "Export CSV"}
    </Button>
  );
}

/** Previous / Next under a console list, once there is more than a page. */
export function Pager({
  meta,
  page,
  onPage,
}: {
  meta: { current_page: number; last_page: number } | undefined;
  page: number;
  onPage: (next: number) => void;
}) {
  if (!meta || meta.last_page <= 1) return null;
  return (
    <div className="flex items-center justify-between px-[16px] py-[16px] text-[14px] text-dash-muted sm:px-[30px]">
      <span>
        Page {meta.current_page} of {meta.last_page}
      </span>
      <div className="flex gap-[8px]">
        <Button variant="outline" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          Previous
        </Button>
        <Button
          variant="outline"
          disabled={page >= meta.last_page}
          onClick={() => onPage(page + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}

/** Minor units to a readable KES figure. */
export function kes(minor: number): string {
  return (minor / 100).toLocaleString("en-KE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function when(iso: string): string {
  return new Date(iso).toLocaleString("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Page heading shared by every console page. */
export function AdminPageHeader({ title, lead }: { title: string; lead?: ReactNode }) {
  return (
    <div>
      <h1 className="text-[22px] font-semibold text-dash-text">{title}</h1>
      {lead ? <p className="mt-[6px] text-[14px] text-dash-muted">{lead}</p> : null}
    </div>
  );
}

export const TONE: Record<string, string> = {
  active: "bg-dash-green/12 text-dash-green",
  success: "bg-dash-green/12 text-dash-green",
  delivered: "bg-dash-green/12 text-dash-green",
  pending: "bg-dash-amber/15 text-dash-amber",
  queued: "bg-dash-amber/15 text-dash-amber",
  processing: "bg-dash-amber/15 text-dash-amber",
  suspended: "bg-dash-red/12 text-dash-red",
  failed: "bg-dash-red/12 text-dash-red",
};

export function Pill({ value }: { value: string }) {
  return (
    <span
      className={cn(
        "rounded-full px-[10px] py-[3px] text-[12px] font-semibold capitalize",
        TONE[value] ?? "bg-dash-row text-dash-muted",
      )}
    >
      {value}
    </span>
  );
}

/** Text input with a leading icon slot. */
export function SearchBox({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (next: string) => void;
  placeholder: string;
}) {
  return (
    <label className="relative">
      <span className="sr-only">{placeholder}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-[36px] w-[260px] rounded-[5px] border border-[#dedede] bg-white px-[12px] text-[14px] text-dash-text outline-none focus:border-dash-blue"
      />
    </label>
  );
}

export function FilterChips({
  options,
  value,
  onChange,
}: {
  options: { value: string; label: string }[];
  value: string;
  onChange: (next: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-[4px]">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "rounded-[5px] px-[12px] py-[7px] text-[13px] font-medium transition-colors",
            value === o.value
              ? "bg-dash-nav text-white"
              : "bg-white text-dash-text ring-1 ring-[#dedede] hover:bg-[#fafafa]",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export const thCls =
  "border-b border-dash-line px-[12px] py-[12px] text-left font-medium text-dash-muted";
export const tdCls = "border-b border-dash-line px-[12px] py-[14px]";

/**
 * Table card with the four states every console list needs: loading, failed,
 * empty and loaded. Pagination sits underneath when there is more than a page.
 */
export function TableCard({
  isLoading,
  error,
  isEmpty,
  emptyText,
  meta,
  page,
  onPage,
  children,
}: {
  isLoading: boolean;
  error: unknown;
  isEmpty: boolean;
  emptyText: string;
  meta?: { current_page: number; last_page: number } | undefined;
  page: number;
  onPage: (next: number) => void;
  children: ReactNode;
}) {
  return (
    <div className="mt-[16px] overflow-hidden rounded-[8px] border border-dash-line bg-white">
      {isLoading ? (
        <p className="px-[20px] py-[30px] text-[14px] text-dash-muted">Loading…</p>
      ) : error ? (
        <p className="px-[20px] py-[30px] text-[14px] text-dash-red">
          Could not load this. Check the API is reachable.
        </p>
      ) : isEmpty ? (
        <p className="px-[20px] py-[30px] text-[14px] text-dash-muted">{emptyText}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-[14px]">{children}</table>
        </div>
      )}

      {meta && meta.last_page > 1 ? (
        <div className="flex items-center justify-between px-[20px] py-[14px] text-[14px] text-dash-muted">
          <span>
            Page {meta.current_page} of {meta.last_page}
          </span>
          <div className="flex gap-[8px]">
            <button
              disabled={page <= 1}
              onClick={() => onPage(page - 1)}
              className="rounded-[5px] px-[12px] py-[6px] ring-1 ring-[#dedede] transition-colors hover:bg-[#fafafa] disabled:opacity-40"
            >
              Previous
            </button>
            <button
              disabled={page >= meta.last_page}
              onClick={() => onPage(page + 1)}
              className="rounded-[5px] px-[12px] py-[6px] ring-1 ring-[#dedede] transition-colors hover:bg-[#fafafa] disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

/**
 * Page frame with the grey rail down the right, as the merchant dashboard
 * has. The rail carries the summary and, on the review screen, the decision —
 * the things you want in view while reading the rest.
 */
export function AdminPageFrame({
  title,
  lead,
  toolbar,
  rail,
  children,
}: {
  title: string;
  lead?: ReactNode;
  toolbar?: ReactNode;
  rail?: ReactNode;
  children: ReactNode;
}) {
  // The console top bar reads this, like it does for merchant pages — so it
  // shows the page's title instead of falling back to the nav label.
  const setMeta = useSetPageMeta();
  useIsoLayoutEffect(() => {
    setMeta({ title });
  }, [setMeta, title]);

  return (
    <div className="flex min-h-full flex-col xl:flex-row">
      <div className="min-w-0 flex-1 px-[16px] py-[26px] sm:px-[26px]">
        <AdminPageHeader title={title} lead={lead} />
        {toolbar ? (
          <div className="mt-[20px] flex flex-wrap items-center gap-[10px]">{toolbar}</div>
        ) : null}
        {children}
      </div>

      {rail ? (
        <aside className="shrink-0 border-t border-dash-line bg-dash-rail xl:w-[300px] xl:border-l xl:border-t-0">
          {rail}
        </aside>
      ) : null}
    </div>
  );
}

/** One block in the rail, matching the merchant dashboard's stacked cells. */
export function RailSection({ label, children }: { label?: string; children: ReactNode }) {
  return (
    <div className="border-b border-dash-line px-[20px] py-[24px] text-center last:border-b-0">
      {label ? <p className="text-[15px] text-dash-text">{label}</p> : null}
      {children}
    </div>
  );
}

export function RailFigure({ value, hint }: { value: string; hint?: string }) {
  return (
    <>
      <p className="numeric mt-[12px] text-[20px] font-semibold text-dash-text">{value}</p>
      {hint ? <p className="mt-[6px] text-[14px] text-dash-muted">{hint}</p> : null}
    </>
  );
}
