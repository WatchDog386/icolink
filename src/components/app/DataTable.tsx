import type { LucideIcon } from "lucide-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Card, EmptyState } from "@/components/app/PageHeader";
import { StatusDot } from "@/components/app/StatusPill";

export interface Column<T> {
  key: string;
  header: string;
  align?: "left" | "right";
  cell: (row: T) => ReactNode;
  className?: string;
}

/**
 * Paystack's list table: a white card, a status-dot first column, 14px warm
 * grey type, tall rows with a hairline between them and nothing else — no
 * zebra striping, no uppercase headers.
 */
export function DataTable<T extends { id: string }>({
  columns,
  rows,
  caption,
  rowAttrs,
  rowClassName,
  onRowClick,
  selectedId,
  status,
  pageSize,
  noun = "records",
  card = true,
  minWidth = 640,
  loading = false,
  emptyTitle = "Nothing here yet",
  emptyDescription,
  emptyAction,
  emptyIcon,
}: {
  columns: Column<T>[];
  rows: T[];
  caption?: string;
  rowAttrs?: (row: T) => Record<string, string>;
  rowClassName?: string;
  /** Typed row-click handler; rows become keyboard-focusable buttons. */
  onRowClick?: (row: T) => void;
  /** Highlights the row whose detail is open beside the list. */
  selectedId?: string | null;
  /** Adds the leading status-dot column. */
  status?: (row: T) => string;
  /** Paginate client-side with a "1 - 10 of 24" footer. */
  pageSize?: number;
  noun?: string;
  /** Wrap in the white card. Off when the table sits in a panel. */
  card?: boolean;
  minWidth?: number;
  loading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
  emptyIcon?: LucideIcon;
}) {
  const [page, setPage] = useState(1);
  const interactive = Boolean(onRowClick);
  const pages = pageSize ? Math.max(1, Math.ceil(rows.length / pageSize)) : 1;
  const current = Math.min(page, pages);
  const visible = pageSize ? rows.slice((current - 1) * pageSize, current * pageSize) : rows;
  const span = columns.length + (status ? 1 : 0);

  const th =
    "h-[56px] whitespace-nowrap border-b border-dash-row px-[12px] text-[14px] font-medium";

  const table = (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-dash-text" style={{ minWidth }}>
        {caption ? <caption className="sr-only">{caption}</caption> : null}
        <thead>
          <tr>
            {status ? (
              <th scope="col" className={cn(th, "w-[48px] pl-[16px]")}>
                <span className="sr-only">Status</span>
                <span aria-hidden className="block size-[8px] rounded-full bg-dash-text" />
              </th>
            ) : null}
            {columns.map((c) => (
              <th
                key={c.key}
                scope="col"
                className={cn(th, c.align === "right" ? "text-right" : "text-left")}
              >
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <tr key={`sk-${i}`}>
                {Array.from({ length: span }).map((__, j) => (
                  <td key={j} className="h-[58px] border-b border-dash-row px-[12px]">
                    <span className="block h-3 w-24 animate-pulse rounded bg-[#f0f0f0]" />
                  </td>
                ))}
              </tr>
            ))
          ) : rows.length === 0 ? (
            <tr>
              <td colSpan={span} className="p-0">
                <EmptyState
                  compact
                  title={emptyTitle}
                  {...(emptyIcon ? { icon: emptyIcon } : {})}
                  {...(emptyDescription ? { description: emptyDescription } : {})}
                  {...(emptyAction ? { action: emptyAction } : {})}
                />
              </td>
            </tr>
          ) : (
            visible.map((row) => (
              <tr
                key={row.id}
                {...rowAttrs?.(row)}
                {...(onRowClick
                  ? {
                      onClick: () => onRowClick(row),
                      tabIndex: 0,
                      role: "button" as const,
                      onKeyDown: (e: React.KeyboardEvent<HTMLTableRowElement>) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          onRowClick(row);
                        }
                      },
                    }
                  : {})}
                aria-current={selectedId === row.id ? "true" : undefined}
                className={cn(
                  "transition-colors [&:last-child>td]:border-b-0",
                  interactive &&
                    "cursor-pointer hover:bg-[#fafafa] focus:outline-none focus-visible:bg-[#fafafa] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-dash-blue/40",
                  selectedId === row.id && "bg-dash-rail hover:bg-dash-rail",
                  rowClassName,
                )}
              >
                {status ? (
                  <td className="h-[58px] border-b border-dash-row pl-[16px] pr-[12px]">
                    <StatusDot status={status(row)} className="block" />
                  </td>
                ) : null}
                {columns.map((c) => (
                  <td
                    key={c.key}
                    className={cn(
                      "h-[58px] whitespace-nowrap border-b border-dash-row px-[12px] text-[14px]",
                      c.align === "right" ? "text-right" : "text-left",
                      c.className,
                    )}
                  >
                    {c.cell(row)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );

  const footer =
    pageSize && rows.length > 0 ? (
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-dash-row px-[12px] py-[14px] text-[14px] text-dash-muted">
        <span className="numeric">
          {(current - 1) * pageSize + 1} - {Math.min(current * pageSize, rows.length)} of{" "}
          {rows.length} {noun}
        </span>
        {pages > 1 ? (
          <nav className="flex items-center gap-[6px]" aria-label="Pagination">
            <button
              type="button"
              onClick={() => setPage(current - 1)}
              disabled={current === 1}
              aria-label="Previous page"
              className="grid size-[30px] place-items-center rounded-[3px] text-dash-muted transition-colors hover:bg-[#f3f3f3] disabled:opacity-40"
            >
              <ChevronLeft size={16} />
            </button>
            {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPage(p)}
                aria-current={p === current ? "page" : undefined}
                className={cn(
                  "numeric grid size-[30px] place-items-center rounded-[3px] text-[13px] transition-colors",
                  p === current
                    ? "bg-dash-blue font-medium text-white"
                    : "text-dash-text hover:bg-[#f3f3f3]",
                )}
              >
                {p}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setPage(current + 1)}
              disabled={current === pages}
              aria-label="Next page"
              className="grid size-[30px] place-items-center rounded-[3px] text-dash-muted transition-colors hover:bg-[#f3f3f3] disabled:opacity-40"
            >
              <ChevronRight size={16} />
            </button>
          </nav>
        ) : null}
      </div>
    ) : null;

  if (!card) {
    return (
      <div>
        {table}
        {footer}
      </div>
    );
  }
  return (
    // Paystack insets the row hairlines ~29px from the card edge.
    <Card padded={false} className="px-[6px] pb-[4px] pt-[12px] sm:px-[28px]">
      {table}
      {footer}
    </Card>
  );
}
