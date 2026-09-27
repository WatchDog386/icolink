import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { ChevronRight, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/app/Button";
import { NewItemDialog } from "@/components/app/NewItemDialog";
import { DetailRow, EmptyState, Page, RailPrompt } from "@/components/app/PageHeader";
import { StatusDot, StatusPill } from "@/components/app/StatusPill";
import { FilterMenu, SearchField } from "@/components/app/Toolbar";
import { ApiError } from "@/lib/api";
import { useTerminals, type Terminal } from "@/lib/classic-data";
import { liveApi } from "@/lib/live-api";
import { toast } from "@/lib/actions";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dashboard/terminals")({
  head: () => ({
    meta: [
      { title: "Terminals — TrioPay" },
      {
        name: "description",
        content: "The terminals your business takes in-person payments on.",
      },
      { property: "og:title", content: "Terminals — TrioPay" },
      {
        property: "og:description",
        content: "Take in-person payments with virtual or physical terminals.",
      },
    ],
  }),
  component: Terminals,
});

function TerminalDetail({ terminal: t }: { terminal: Terminal }) {
  return (
    <div className="px-[16px] pb-[40px] pt-[24px] sm:px-[30px]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[18px] font-medium text-dash-text">{t.label}</p>
          <p className="text-[14px] text-dash-muted">
            {t.lastSeen ? `Last seen ${t.lastSeen}` : "Not seen yet"}
          </p>
        </div>
        <StatusPill status={t.status} />
      </div>
      <div className="mt-[16px]">
        <DetailRow label="Terminal ID" value={t.id} copy={t.id} />
        <DetailRow label="Location" value={t.location} />
        <DetailRow label="Last seen" value={t.lastSeen ?? "—"} />
      </div>
    </div>
  );
}

function Terminals() {
  const queryClient = useQueryClient();
  const { rows, loading, error } = useTerminals();
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({ status: "" });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter(
      (t) =>
        (!filters["status"] ||
          (filters["status"] === "on" ? t.status === "ONLINE" : t.status !== "ONLINE")) &&
        (!q || `${t.label} ${t.id} ${t.location}`.toLowerCase().includes(q)),
    );
  }, [rows, query, filters]);

  const selected = rows.find((t) => t.id === selectedId);

  const create = (v: Record<string, string>) => {
    const label = (v["label"] ?? "").trim();
    const location = (v["location"] ?? "").trim();
    void liveApi.createTerminal({ label, location }).then(
      (res) => {
        void queryClient.invalidateQueries({ queryKey: ["live", "terminals"] });
        setCreating(false);
        setSelectedId(res.data.id);
        toast.success(`Terminal "${label}" added`);
      },
      (err: unknown) =>
        toast.error(err instanceof ApiError ? err.message : "Couldn't add the terminal"),
    );
    // Closes once the API accepts it.
    return false;
  };

  const newButton = (
    <Button icon={Plus} onClick={() => setCreating(true)}>
      New Terminal
    </Button>
  );

  return (
    <Page
      title="Terminals"
      count={list.length}
      help="The terminals your business takes in-person payments on."
      surface="white"
      padded={false}
      railWidth="half"
      rail={
        selected ? (
          <TerminalDetail key={selected.id} terminal={selected} />
        ) : (
          <RailPrompt>Click any terminal to view its details</RailPrompt>
        )
      }
    >
      <div className="flex flex-col gap-[10px] px-[16px] py-[24px] sm:px-[30px]">
        <div className="flex flex-wrap items-center gap-[12px]">
          <FilterMenu
            variant="box"
            fields={[
              {
                id: "status",
                label: "Status",
                options: [
                  { value: "", label: "All terminals" },
                  { value: "on", label: "Online" },
                  { value: "off", label: "Offline" },
                ],
              },
            ]}
            values={filters}
            onApply={setFilters}
          />
          <SearchField
            value={query}
            onChange={setQuery}
            placeholder="Search"
            className="sm:w-[200px]"
          />
          <div className="ml-auto">{newButton}</div>
        </div>

        {loading ? (
          <p className="py-[40px] text-center text-[14px] text-dash-muted">Loading terminals…</p>
        ) : list.length === 0 ? (
          <EmptyState
            compact
            title={
              error
                ? "Couldn't load terminals"
                : rows.length
                  ? "No terminals match"
                  : "No terminals yet"
            }
            description={
              rows.length
                ? "Try clearing your filters."
                : "Add a terminal for each till or counter that takes payments."
            }
            {...(rows.length || error ? {} : { action: newButton })}
          />
        ) : (
          <>
            <table className="mt-[6px] w-full text-[15px] text-dash-text">
              <caption className="sr-only">Terminals</caption>
              <thead>
                <tr className="border-b border-dash-row text-left text-[14px]">
                  <th scope="col" className="h-[50px] w-[36px] font-medium">
                    <span aria-hidden className="block size-[8px] rounded-full bg-dash-text" />
                    <span className="sr-only">Status</span>
                  </th>
                  <th scope="col" className="font-medium">
                    Name
                  </th>
                  <th scope="col" className="hidden font-medium sm:table-cell">
                    Location
                  </th>
                  <th scope="col" className="font-medium">
                    Terminal ID
                  </th>
                  <th scope="col" className="w-[24px]">
                    <span className="sr-only">Open</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {list.map((t) => (
                  <tr
                    key={t.id}
                    tabIndex={0}
                    role="button"
                    aria-current={selectedId === t.id ? "true" : undefined}
                    onClick={() => setSelectedId(t.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedId(t.id);
                      }
                    }}
                    className={cn(
                      "cursor-pointer border-b border-dash-row transition-colors hover:bg-[#fafafa] focus:outline-none focus-visible:bg-[#fafafa]",
                      selectedId === t.id && "bg-dash-rail hover:bg-dash-rail",
                    )}
                  >
                    <td className="h-[56px]">
                      <StatusDot status={t.status} className="block" />
                    </td>
                    <td className="font-medium">{t.label}</td>
                    <td className="hidden text-dash-muted sm:table-cell">{t.location}</td>
                    <td className="numeric">{t.id}</td>
                    <td>
                      <ChevronRight size={17} className="text-dash-muted" aria-hidden />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="flex justify-between py-[8px] text-[14px] text-dash-muted">
              <span className="numeric">{`1 - ${list.length}`}</span>
              <span className="numeric">
                {list.length} record{list.length === 1 ? "" : "s"}
              </span>
            </p>
          </>
        )}
      </div>

      <NewItemDialog
        open={creating}
        onOpenChange={setCreating}
        title="New Terminal"
        description="Name the till or counter this terminal sits at."
        fields={[
          { id: "label", label: "Terminal name", placeholder: "Front counter" },
          { id: "location", label: "Location", placeholder: "Westlands shop" },
        ]}
        submitLabel="Add Terminal"
        onSubmit={create}
      />
    </Page>
  );
}
