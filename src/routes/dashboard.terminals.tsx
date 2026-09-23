import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ChevronRight, Download, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/app/Button";
import { NewItemDialog } from "@/components/app/NewItemDialog";
import { DetailRow, Page, RailPrompt, Tabs, Toggle } from "@/components/app/PageHeader";
import { QrCode } from "@/components/app/QrCode";
import { StatusDot, StatusPill } from "@/components/app/StatusPill";
import { FilterMenu, SearchField } from "@/components/app/Toolbar";
import {
  channelLabel,
  customerName,
  formatMoney,
  payments,
  terminals as physicalSeed,
  transactionSplits,
  virtualTerminals as virtualSeed,
} from "@/lib/mock";
import { longDateTime, shortDate } from "@/lib/format";
import { toast } from "@/lib/actions";
import { cn } from "@/lib/utils";

type Kind = "virtual" | "physical";

export const Route = createFileRoute("/dashboard/terminals")({
  validateSearch: (search: Record<string, unknown>): { type?: Kind } =>
    search["type"] === "physical" ? { type: "physical" } : {},
  head: () => ({
    meta: [
      { title: "Terminals — TrioPay" },
      {
        name: "description",
        content:
          "Virtual terminals with printable M-Pesa QR posters, and your physical card terminals.",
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

type Virtual = (typeof virtualSeed)[number];
type Physical = (typeof physicalSeed)[number];

/** Paystack's printable "We accept" poster, in the dark and light variants. */
function Poster({ terminal, dark }: { terminal: Virtual; dark: boolean }) {
  return (
    <div
      className={cn(
        "flex w-[220px] flex-col items-center rounded-[6px] px-[16px] pb-[18px] pt-[16px] text-center",
        dark ? "bg-dash-nav text-white" : "border border-dash-line bg-white text-dash-text",
      )}
    >
      <p className="text-[11px] uppercase tracking-[0.12em] opacity-70">We accept</p>
      <div className="mt-[8px] flex flex-wrap justify-center gap-[6px]">
        {["M-Pesa", "Airtel Money", "Cards"].map((m) => (
          <span
            key={m}
            className={cn(
              "rounded-[3px] px-[8px] py-[3px] text-[11px] font-semibold",
              dark ? "bg-white text-dash-nav" : "bg-dash-nav text-white",
            )}
          >
            {m}
          </span>
        ))}
      </div>
      <p className="mt-[14px] text-[12px] font-semibold uppercase tracking-[0.08em]">Duka Fresh</p>
      <p className="numeric mt-[2px] text-[24px] font-semibold tracking-[0.04em]">
        {terminal.code}
      </p>
      <p className="text-[11px] opacity-70">{terminal.name}</p>
      <div className="mt-[12px] rounded-[4px] bg-white p-[6px]">
        <QrCode value={`https://pay.triopay.io/vt/${terminal.code}`} size={112} />
      </div>
      <p className="mt-[10px] text-[10px] opacity-70">
        Scan to pay, or pay terminal {terminal.code}
      </p>
    </div>
  );
}

function VirtualDetail({ terminal: t }: { terminal: Virtual }) {
  const [tab, setTab] = useState<"poster" | "transactions" | "notifications">("poster");
  const [alerts, setAlerts] = useState({ sms: true, whatsapp: false });
  const txns = payments.filter((p) => p.provider !== "card").slice(0, 6);

  return (
    <div className="px-[16px] pb-[40px] pt-[24px] sm:px-[30px]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[18px] font-medium text-dash-text">{t.name}</p>
          <p className="text-[14px] text-dash-muted">Created {shortDate(t.created)}</p>
        </div>
        <StatusPill status={t.status} />
      </div>
      <div className="mt-[16px]">
        <DetailRow label="Terminal ID" value={t.code} copy={t.code} />
        <DetailRow label="Pays into" value={t.destination} />
        <DetailRow
          label="Staff with access"
          value={`${t.staff} ${t.staff === 1 ? "person" : "people"}`}
        />
      </div>

      <Tabs
        tabs={[
          { id: "poster", label: "Virtual Terminal Poster" },
          { id: "transactions", label: "Transactions" },
          { id: "notifications", label: "Notifications" },
        ]}
        value={tab}
        onChange={setTab}
        className="mt-[10px]"
      />

      {tab === "poster" ? (
        <>
          <p className="mt-[16px] rounded-[4px] bg-[#eef4fb] px-[14px] py-[10px] text-[14px] text-dash-blue">
            Download and print your poster, then start receiving payments from customers.
          </p>
          <div className="mt-[18px] flex flex-wrap gap-[16px]">
            <Poster terminal={t} dark />
            <Poster terminal={t} dark={false} />
          </div>
          <Button
            variant="secondary"
            icon={Download}
            className="mt-[18px]"
            onClick={() => toast.success(`Poster for ${t.name} downloaded as a PDF`)}
          >
            Download poster
          </Button>
        </>
      ) : tab === "transactions" ? (
        <ul className="mt-[10px]">
          {txns.map((p) => (
            <li
              key={p.id}
              className="flex items-center gap-[14px] border-b border-dash-row py-[14px] text-[14px] last:border-0"
            >
              <StatusDot status={p.status} />
              <span className="numeric w-[110px] font-semibold">{formatMoney(p.amount)}</span>
              <span className="min-w-0 flex-1 truncate">{customerName(p.customer)}</span>
              <span className="hidden text-dash-muted xl:inline">{longDateTime(p.created_at)}</span>
              <span className="text-dash-muted xl:hidden">{channelLabel(p.provider)}</span>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-[10px]">
          {(
            [
              ["sms", "SMS alerts", "Staff get an SMS for every payment on this terminal"],
              ["whatsapp", "WhatsApp alerts", "Payment alerts on WhatsApp instead of SMS"],
            ] as const
          ).map(([key, title, detail]) => (
            <div
              key={key}
              className="flex items-center justify-between gap-4 border-b border-dash-line py-[16px] last:border-0"
            >
              <span>
                <span className="block text-[15px] text-dash-text">{title}</span>
                <span className="block text-[13px] text-dash-muted">{detail}</span>
              </span>
              <Toggle
                label={title}
                checked={alerts[key]}
                onChange={(v) => {
                  setAlerts((a) => ({ ...a, [key]: v }));
                  toast.success(`${title} ${v ? "on" : "off"}`);
                }}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function PhysicalDetail({ terminal: t }: { terminal: Physical }) {
  const [split, setSplit] = useState("");
  const [splitOn, setSplitOn] = useState(false);
  return (
    <div className="px-[16px] pb-[40px] pt-[24px] sm:px-[30px]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[18px] font-medium text-dash-text">{t.label}</p>
          <p className="text-[14px] text-dash-muted">Last seen {t.lastSeen}</p>
        </div>
        <StatusPill status={t.status} />
      </div>
      <div className="mt-[16px]">
        <DetailRow label="Terminal ID" value={t.serial} copy={t.serial} />
        <DetailRow label="Location" value={t.location} />
        <DetailRow label="Battery" value={t.status === "ONLINE" ? `${t.battery}%` : "—"} />
      </div>
      <div className="mt-[10px] flex items-center justify-between gap-4 border-b border-dash-line py-[16px]">
        <span>
          <span className="block text-[15px] text-dash-text">Transaction Split</span>
          <span className="block text-[13px] text-dash-muted">
            Share payments taken on this terminal with a split group
          </span>
        </span>
        <Toggle label="Transaction Split" checked={splitOn} onChange={setSplitOn} />
      </div>
      {splitOn ? (
        <select
          value={split}
          onChange={(e) => {
            setSplit(e.target.value);
            const name = transactionSplits.find((s) => s.id === e.target.value)?.name;
            if (name) toast.success(`${t.label} now splits payments with ${name}`);
          }}
          aria-label="Split group"
          className="mt-[14px] h-[40px] w-full rounded-[4px] border border-[#dedede] bg-white px-[12px] text-[14px] text-dash-text outline-none focus:border-dash-blue"
        >
          <option value="">Choose a split group</option>
          {transactionSplits
            .filter((s) => s.active)
            .map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
        </select>
      ) : null}
    </div>
  );
}

function Terminals() {
  const { type } = Route.useSearch();
  const kind: Kind = type ?? "virtual";
  const navigate = useNavigate({ from: Route.fullPath });
  const [virtuals, setVirtuals] = useState(virtualSeed);
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({ status: "" });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    const items =
      kind === "virtual"
        ? virtuals.map((v) => ({ id: v.id, name: v.name, code: v.code, status: v.status }))
        : physicalSeed.map((p) => ({ id: p.id, name: p.label, code: p.serial, status: p.status }));
    return items.filter(
      (i) =>
        (!filters["status"] ||
          (filters["status"] === "on" ? ["ACTIVE", "ONLINE"] : ["INACTIVE", "OFFLINE"]).includes(
            i.status,
          )) &&
        (!q || `${i.name} ${i.code}`.toLowerCase().includes(q)),
    );
  }, [kind, virtuals, query, filters]);

  const selectedVirtual =
    kind === "virtual" ? virtuals.find((v) => v.id === selectedId) : undefined;
  const selectedPhysical =
    kind === "physical" ? physicalSeed.find((p) => p.id === selectedId) : undefined;

  return (
    <Page
      title="Terminals"
      count={list.length}
      help="Virtual terminals give each till or rider a payment code and QR poster. Physical terminals take cards and M-Pesa in person."
      surface="white"
      padded={false}
      tabs={
        <Tabs<Kind>
          strip
          tabs={[
            { id: "virtual", label: "Virtual Terminals" },
            { id: "physical", label: "Physical Terminals" },
          ]}
          value={kind}
          onChange={(k) => {
            setSelectedId(null);
            void navigate({ search: k === "physical" ? { type: "physical" } : {}, replace: true });
          }}
        />
      }
      railWidth="half"
      rail={
        selectedVirtual ? (
          <VirtualDetail key={selectedVirtual.id} terminal={selectedVirtual} />
        ) : selectedPhysical ? (
          <PhysicalDetail key={selectedPhysical.id} terminal={selectedPhysical} />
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
                  { value: "on", label: kind === "virtual" ? "Active" : "Online" },
                  { value: "off", label: kind === "virtual" ? "Inactive" : "Offline" },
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
          <div className="ml-auto">
            {kind === "virtual" ? (
              <Button icon={Plus} onClick={() => setCreating(true)}>
                New Virtual Terminal
              </Button>
            ) : (
              <Button
                icon={Plus}
                onClick={() =>
                  toast.success(
                    "Terminal request sent — our team will call you to arrange delivery",
                  )
                }
              >
                Request Terminal
              </Button>
            )}
          </div>
        </div>

        <table className="mt-[6px] w-full text-[15px] text-dash-text">
          <caption className="sr-only">
            {kind === "virtual" ? "Virtual" : "Physical"} terminals
          </caption>
          <thead>
            <tr className="border-b border-dash-row text-left text-[14px]">
              <th scope="col" className="h-[50px] w-[36px] font-medium">
                <span aria-hidden className="block size-[8px] rounded-full bg-dash-text" />
                <span className="sr-only">Status</span>
              </th>
              <th scope="col" className="font-medium">
                Name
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
            {list.map((i) => (
              <tr
                key={i.id}
                tabIndex={0}
                role="button"
                aria-current={selectedId === i.id ? "true" : undefined}
                onClick={() => setSelectedId(i.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedId(i.id);
                  }
                }}
                className={cn(
                  "cursor-pointer border-b border-dash-row transition-colors hover:bg-[#fafafa] focus:outline-none focus-visible:bg-[#fafafa]",
                  selectedId === i.id && "bg-dash-rail hover:bg-dash-rail",
                )}
              >
                <td className="h-[56px]">
                  <StatusDot status={i.status} className="block" />
                </td>
                <td className="font-medium">{i.name}</td>
                <td className="numeric">{i.code}</td>
                <td>
                  <ChevronRight size={17} className="text-dash-muted" aria-hidden />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="flex justify-between py-[8px] text-[14px] text-dash-muted">
          <span className="numeric">{list.length ? `1 - ${list.length}` : "0"}</span>
          <span className="numeric">
            {list.length} record{list.length === 1 ? "" : "s"}
          </span>
        </p>
      </div>

      <NewItemDialog
        open={creating}
        onOpenChange={setCreating}
        title="New Virtual Terminal"
        description="Give a till, rider or market stall its own payment code and QR poster."
        fields={[
          { id: "name", label: "Terminal name", placeholder: "Front counter" },
          {
            id: "destination",
            label: "Pay into",
            placeholder: "Choose an account",
            options: [
              "Duka Fresh (main account)",
              "Duka Fresh - Westlands",
              "Duka Fresh - Mombasa",
            ].map((d) => ({ value: d, label: d })),
          },
        ]}
        submitLabel="Create Terminal"
        onSubmit={(v) => {
          const code = `98803${String(88700 + virtuals.length * 13).padStart(5, "0")}`;
          const t = {
            id: `vt_${Date.now().toString(36)}`,
            name: v["name"]!.trim(),
            code,
            status: "ACTIVE",
            destination: v["destination"]!,
            staff: 0,
            created: new Date().toISOString().slice(0, 10),
          };
          setVirtuals((prev) => [t, ...prev]);
          setSelectedId(t.id);
          toast.success(`Virtual terminal "${t.name}" is ready — print its poster`);
        }}
      />
    </Page>
  );
}
