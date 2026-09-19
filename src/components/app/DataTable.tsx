import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface Column<T> {
  key: string;
  header: string;
  align?: "left" | "right";
  cell: (row: T) => ReactNode;
  className?: string;
}

export function DataTable<T extends { id: string }>({
  columns,
  rows,
  caption,
  rowAttrs,
  rowClassName,
}: {
  columns: Column<T>[];
  rows: T[];
  caption?: string;
  rowAttrs?: (row: T) => Record<string, string>;
  rowClassName?: string;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] border-collapse text-sm">
        {caption ? <caption className="sr-only">{caption}</caption> : null}
        <thead>
          <tr className="border-b border-[#eef2f7] bg-[#f8fafc]">
            {columns.map((c) => (
              <th
                key={c.key}
                scope="col"
                className={cn(
                  "px-5 py-3 text-[11px] font-bold uppercase tracking-[0.1em] text-[#8a9bb0]",
                  c.align === "right" ? "text-right" : "text-left",
                )}
              >
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={row.id}
              {...rowAttrs?.(row)}
              className={cn(
                "border-b border-[#eef2f7] text-[13.5px] text-[#011b33] last:border-0 transition-colors hover:bg-[#f8fafc]",
                rowAttrs && "cursor-pointer",
                rowClassName,
              )}
            >
              {columns.map((c) => (
                <td
                  key={c.key}
                  className={cn(
                    "px-5 py-3.5 align-middle",
                    c.align === "right" ? "text-right" : "text-left",
                    c.className,
                  )}
                >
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
