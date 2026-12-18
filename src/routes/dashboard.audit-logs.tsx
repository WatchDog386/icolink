import { createFileRoute } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/app/Button";
import { Avatar, DetailRow, Page, RailPrompt } from "@/components/app/PageHeader";
import { FilterMenu, SearchField, ToolbarDivider } from "@/components/app/Toolbar";
import { useAuditLogs, type AuditEntry } from "@/lib/classic-data";
import { clockTime, dateTime, shortDate } from "@/lib/format";
import { downloadCsv } from "@/lib/actions";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dashboard/audit-logs")({
  head: () => ({
    meta: [
      { title: "Audit Logs — ICOLINK" },
      {
        name: "description",
        content: "Every action your team takes on the dashboard: who did what, and when.",
      },
      { property: "og:title", content: "Audit Logs — ICOLINK" },
      { property: "og:description", content: "A record of every change on your account." },
    ],
  }),
  component: AuditLogs,
});

type Log = AuditEntry;

/** Event-name prefixes the API records, grouped for the filter. */
const AREAS: Record<string, string> = {
  payment: "Payments",
  refund: "Refunds",
  dispute: "Disputes",
  payout: "Payouts",
  api_key: "API keys",
  webhook: "Webhooks",
  settings: "Settings",
  compliance: "Compliance",
  business: "Businesses",
};

function AuditLogs() {
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({ actor: "", area: "" });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { rows: auditLogs, loading, error } = useAuditLogs();

  const actors = [...new Set(auditLogs.map((l) => l.actor))];

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return auditLogs.filter(
      (l) =>
        (!filters["actor"] || l.actor === filters["actor"]) &&
        (!filters["area"] || l.action.startsWith(filters["area"])) &&
        (!q || `${l.actor} ${l.activity} ${l.ip}`.toLowerCase().includes(q)),
    );
  }, [auditLogs, query, filters]);

  const selected: Log | undefined = auditLogs.find((l) => l.id === selectedId);

  return (
    <Page
      title="Audit Logs"
      count={rows.length}
      help="Every action taken on this business appears here, so you can see who did what and when."
      surface="white"
      padded={false}
      filters={
        <>
          <FilterMenu
            fields={[
              {
                id: "actor",
                label: "Team member",
                options: [
                  { value: "", label: "Everyone" },
                  ...actors.map((a) => ({ value: a, label: a })),
                ],
              },
              {
                id: "area",
                label: "Activity",
                options: [
                  { value: "", label: "All activity" },
                  ...Object.entries(AREAS).map(([value, label]) => ({ value, label })),
                ],
              },
            ]}
            values={filters}
            onApply={setFilters}
          />
          <ToolbarDivider />
          <SearchField
            value={query}
            onChange={setQuery}
            placeholder="Search activity or IP address"
          />
        </>
      }
      actions={
        <Button
          variant="secondary"
          onClick={() =>
            downloadCsv(
              "audit-logs.csv",
              ["Time", "Team member", "Email", "Activity", "Action", "IP address", "Device"],
              rows.map((l) => [l.at, l.actor, l.email, l.activity, l.action, l.ip, l.userAgent]),
            )
          }
        >
          Export
        </Button>
      }
      railWidth="half"
      rail={
        selected ? (
          <div className="px-[16px] pb-[40px] pt-[26px] sm:px-[30px]">
            <div className="flex items-center gap-[14px]">
              <Avatar name={selected.actor} size={44} />
              <div className="min-w-0">
                <p className="truncate text-[16px] font-medium text-dash-text">{selected.actor}</p>
                <p className="truncate text-[14px] text-dash-muted">{selected.email}</p>
              </div>
            </div>
            <p className="mt-[20px] text-[16px] text-dash-text">
              {selected.actor} {selected.activity}
            </p>
            <div className="mt-[16px] border-t border-dash-line">
              <DetailRow label="Time" value={dateTime(selected.at)} />
              <DetailRow
                label="Action"
                value={<span className="font-mono text-[13px]">{selected.action}</span>}
              />
              <DetailRow label="IP address" value={selected.ip} copy={selected.ip} />
              <DetailRow label="Device" value={selected.userAgent} />
            </div>
          </div>
        ) : (
          <RailPrompt>Select a log to view details</RailPrompt>
        )
      }
    >
      <table className="w-full text-[15px] text-dash-text">
        <caption className="sr-only">Audit logs</caption>
        <thead>
          <tr className="border-b border-dash-row text-left text-[14px]">
            <th scope="col" className="h-[56px] w-[170px] pl-[16px] font-medium sm:pl-[30px]">
              Time
            </th>
            <th scope="col" className="font-medium">
              Activity
            </th>
            <th scope="col" className="w-[40px]">
              <span className="sr-only">Open</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((l) => (
            <tr
              key={l.id}
              tabIndex={0}
              role="button"
              aria-current={selectedId === l.id ? "true" : undefined}
              onClick={() => setSelectedId(l.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setSelectedId(l.id);
                }
              }}
              className={cn(
                "cursor-pointer border-b border-dash-row transition-colors hover:bg-[#fafafa] focus:outline-none focus-visible:bg-[#fafafa]",
                selectedId === l.id && "bg-dash-rail hover:bg-dash-rail",
              )}
            >
              <td className="h-[60px] pl-[16px] align-middle text-[14px] sm:pl-[30px]">
                <span className="block">{shortDate(l.at)}</span>
                <span className="block text-dash-muted">{clockTime(l.at)}</span>
              </td>
              <td className="py-[12px] pr-[12px]">
                <span className="font-medium">{l.actor}</span> {l.activity}
              </td>
              <td>
                <ChevronRight size={17} className="text-dash-muted" aria-hidden />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 ? (
        <p className="py-[60px] text-center text-[15px] text-dash-muted">
          {loading
            ? "Loading activity…"
            : error
              ? "Couldn't load activity. Check your connection and try again."
              : auditLogs.length === 0
                ? "No activity yet. Changes made by you and your team are logged here."
                : "No activity matches your filters"}
        </p>
      ) : null}
    </Page>
  );
}
