import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ChevronRight, Pencil, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/app/Button";
import { NewItemDialog } from "@/components/app/NewItemDialog";
import { Card, EmptyState, Page, RailPrompt, Tabs } from "@/components/app/PageHeader";
import { StatusDot } from "@/components/app/StatusPill";
import { FilterChip, FilterChips, FilterMenu, SearchField } from "@/components/app/Toolbar";
import {
  customerName,
  formatMoney,
  payments,
  subaccounts,
  transactionSplits,
  type SplitAccount,
} from "@/lib/mock";
import { shortDate } from "@/lib/format";
import { toast } from "@/lib/actions";
import { cn } from "@/lib/utils";

type SplitSearch = { active?: boolean; is_dynamic?: boolean };

const asBool = (v: unknown) =>
  v === true || v === "true" ? true : v === false || v === "false" ? false : undefined;

export const Route = createFileRoute("/dashboard/transaction-splits")({
  validateSearch: (search: Record<string, unknown>): SplitSearch => {
    const active = asBool(search["active"]);
    const dynamic = asBool(search["is_dynamic"]);
    return {
      ...(active !== undefined ? { active } : {}),
      ...(dynamic !== undefined ? { is_dynamic: dynamic } : {}),
    };
  },
  head: () => ({
    meta: [
      { title: "Transaction Splits — TrioPay" },
      {
        name: "description",
        content: "Split each payment between your account and your subaccounts automatically.",
      },
      { property: "og:title", content: "Transaction Splits — TrioPay" },
      {
        property: "og:description",
        content: "Share payments with branches, suppliers and partners as they come in.",
      },
    ],
  }),
  component: TransactionSplits,
});

type Split = (typeof transactionSplits)[number];

const BEARERS = [
  { value: "all", label: "All accounts" },
  { value: "all-proportional", label: "All proportional" },
  { value: "account", label: "Your account" },
];

const subName = (id: string) => subaccounts.find((s) => s.id === id)?.name ?? id;
const subBank = (id: string) => subaccounts.find((s) => s.id === id)?.bank ?? "";

function shareLabel(split: Split, share: number) {
  return split.type === "percentage" ? `${share}%` : formatMoney(share);
}

function SplitPanel({ split, onChange }: { split: Split; onChange: (next: Split) => void }) {
  const [tab, setTab] = useState<"accounts" | "transactions">("accounts");
  const [adding, setAdding] = useState("");
  const [editing, setEditing] = useState<SplitAccount | null>(null);
  const used = split.accounts.reduce((s, a) => s + a.share, 0);
  const available = subaccounts.filter((s) => !split.accounts.some((a) => a.subaccount === s.id));
  const txns = payments.filter((p) => p.status === "SUCCESS").slice(0, 5);

  const addSubaccount = (id: string) => {
    if (!id) return;
    const share = split.type === "percentage" ? 10 : 5_000;
    if (split.type === "percentage" && used + share > 100) {
      toast.error("The shares already add up to 100%");
      return;
    }
    onChange({ ...split, accounts: [...split.accounts, { subaccount: id, share }] });
    setAdding("");
    toast.success(`${subName(id)} added to ${split.name}`);
  };

  return (
    <div className="px-[16px] pb-[40px] sm:px-[30px]">
      <Tabs
        tabs={[
          { id: "accounts", label: "Accounts" },
          { id: "transactions", label: "Transactions" },
        ]}
        value={tab}
        onChange={setTab}
        className="mt-[14px]"
      />

      {tab === "accounts" ? (
        <>
          <Card padded={false} className="mt-[14px]">
            <div className="flex flex-wrap gap-[10px] px-[20px] py-[20px] sm:px-[30px]">
              <select
                value={adding}
                onChange={(e) => addSubaccount(e.target.value)}
                aria-label="Add subaccount"
                className="h-[36px] min-w-0 flex-1 rounded-[3px] border border-[#e3e3e3] bg-white px-[10px] text-[14px] text-dash-muted outline-none focus:border-dash-blue"
              >
                <option value="">Add Subaccount</option>
                {available.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
              <Button
                variant="secondary"
                icon={Plus}
                onClick={() =>
                  toast.info("Create subaccounts on the Subaccounts page, then add them here.")
                }
              >
                New Subaccount
              </Button>
            </div>
            <ul>
              {split.accounts.map((a) => (
                <li
                  key={a.subaccount}
                  className="flex items-center gap-[16px] border-t border-dash-row px-[20px] py-[14px] sm:px-[30px]"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-medium text-dash-text">
                      {subName(a.subaccount)}
                    </span>
                    <span className="block truncate text-[14px] text-dash-muted">
                      {subBank(a.subaccount)}
                    </span>
                  </span>
                  <span className="numeric w-[90px] text-[15px] text-dash-text">
                    {shareLabel(split, a.share)}
                  </span>
                  <span className="flex gap-[8px]">
                    <button
                      onClick={() => setEditing(a)}
                      aria-label={`Edit ${subName(a.subaccount)}'s share`}
                      className="grid size-[36px] place-items-center rounded-[4px] border border-dash-line bg-[#f7f7f7] text-dash-muted hover:text-dash-text"
                    >
                      <Pencil size={15} strokeWidth={1.7} />
                    </button>
                    <button
                      onClick={() => {
                        onChange({
                          ...split,
                          accounts: split.accounts.filter((x) => x.subaccount !== a.subaccount),
                        });
                        toast.success(`${subName(a.subaccount)} removed from ${split.name}`);
                      }}
                      aria-label={`Remove ${subName(a.subaccount)}`}
                      className="grid size-[36px] place-items-center rounded-[4px] border border-dash-line bg-[#f7f7f7] text-dash-muted hover:text-dash-red"
                    >
                      <Trash2 size={15} strokeWidth={1.7} />
                    </button>
                  </span>
                </li>
              ))}
              <li className="flex items-center gap-[16px] border-t border-dash-row px-[20px] py-[14px] sm:px-[30px]">
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-[8px] text-[15px] font-medium text-dash-text">
                    Your Payout Account
                    <span className="grid size-[18px] place-items-center rounded-full bg-dash-green-soft text-[10px] font-semibold text-dash-green">
                      P
                    </span>
                  </span>
                  <span className="block text-[14px] text-dash-muted">Equity Bank Kenya</span>
                </span>
                <span className="numeric w-[90px] text-[15px] text-dash-text">
                  {split.type === "percentage" ? `${100 - used}%` : "The rest"}
                </span>
                <span className="w-[80px]" />
              </li>
            </ul>
          </Card>

          <Card className="mt-[20px]">
            <p className="text-[15px] text-dash-muted">Transaction Fee</p>
            <div className="mt-[18px] grid grid-cols-[120px_1fr] gap-y-[18px] text-[15px] text-dash-text">
              <span className="font-medium">Amount</span>
              <span className="numeric">1.5% + KES 10.00</span>
              <span className="font-medium">Deduct from</span>
              <fieldset className="space-y-[10px]">
                <legend className="sr-only">Deduct the transaction fee from</legend>
                {[
                  ...BEARERS,
                  ...split.accounts.map((a) => ({
                    value: a.subaccount,
                    label: subName(a.subaccount),
                  })),
                ].map((b) => (
                  <label key={b.value} className="flex cursor-pointer items-center gap-[10px]">
                    <input
                      type="radio"
                      name={`bearer-${split.id}`}
                      checked={split.bearer === b.value}
                      onChange={() => {
                        onChange({ ...split, bearer: b.value });
                        toast.success(
                          `Fees on ${split.name} now come from ${b.label.toLowerCase()}`,
                        );
                      }}
                      className="size-[16px] accent-dash-blue"
                    />
                    {b.label}
                  </label>
                ))}
              </fieldset>
            </div>
          </Card>
        </>
      ) : (
        <Card padded={false} className="mt-[14px]">
          <ul>
            {txns.map((p) => (
              <li
                key={p.id}
                className="flex items-center gap-[14px] border-b border-dash-row px-[20px] py-[14px] text-[14px] last:border-0"
              >
                <StatusDot status={p.status} />
                <span className="numeric w-[110px] font-semibold">{formatMoney(p.amount)}</span>
                <span className="min-w-0 flex-1 truncate">{customerName(p.customer)}</span>
                <span className="text-dash-muted">{p.reference}</span>
              </li>
            ))}
          </ul>
          <p className="border-t border-dash-line px-[20px] py-[12px] text-[13px] text-dash-muted">
            {split.transactions} transactions used this split since {shortDate(split.created)}
          </p>
        </Card>
      )}

      <NewItemDialog
        key={editing?.subaccount ?? "none"}
        open={editing !== null}
        onOpenChange={(o) => (o ? null : setEditing(null))}
        title="Edit share"
        description={
          editing ? `How much of each payment goes to ${subName(editing.subaccount)}.` : undefined
        }
        initialValues={{
          share: editing
            ? String(split.type === "percentage" ? editing.share : editing.share / 100)
            : "",
        }}
        fields={[
          {
            id: "share",
            label: split.type === "percentage" ? "Share (%)" : "Flat amount (KES)",
            type: "number",
          },
        ]}
        submitLabel="Save"
        onSubmit={(v) => {
          if (!editing) return false;
          const raw = parseFloat(v["share"] ?? "");
          const share = split.type === "percentage" ? Math.round(raw) : Math.round(raw * 100);
          const others = used - editing.share;
          if (!(share > 0) || (split.type === "percentage" && others + share > 100)) {
            toast.error("Shares must be above zero and add up to at most 100%");
            return false;
          }
          onChange({
            ...split,
            accounts: split.accounts.map((a) =>
              a.subaccount === editing.subaccount ? { ...a, share } : a,
            ),
          });
          return true;
        }}
      />
    </div>
  );
}

function TransactionSplits() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const [splits, setSplits] = useState(transactionSplits);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const setSearch = (next: SplitSearch) => void navigate({ search: next, replace: true });

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return splits.filter(
      (s) =>
        (search.active === undefined || s.active === search.active) &&
        (search.is_dynamic === undefined || s.dynamic === search.is_dynamic) &&
        (!q || `${s.name} ${s.code}`.toLowerCase().includes(q)),
    );
  }, [splits, query, search.active, search.is_dynamic]);

  const selected = splits.find((s) => s.id === selectedId) ?? null;

  const newButton = (
    <Button icon={Plus} onClick={() => setDialogOpen(true)}>
      New Split Group
    </Button>
  );

  const without = (key: keyof SplitSearch): SplitSearch => {
    const next = { ...search };
    delete next[key];
    return next;
  };

  return (
    <Page
      title="Transaction Splits"
      count={rows.length}
      help="Split groups share each payment between your payout account and one or more subaccounts, by percentage or a flat amount."
      surface="white"
      padded={false}
      railWidth="half"
      rail={
        selected ? (
          <SplitPanel
            key={selected.id}
            split={selected}
            onChange={(next) => setSplits((prev) => prev.map((s) => (s.id === next.id ? next : s)))}
          />
        ) : (
          <RailPrompt>Select a split group to see its accounts and transactions</RailPrompt>
        )
      }
    >
      <div className="flex flex-col gap-[16px] px-[16px] py-[24px] sm:px-[30px]">
        <div className="flex flex-wrap items-center gap-[12px]">
          <FilterMenu
            variant="box"
            fields={[
              {
                id: "active",
                label: "Status",
                options: [
                  { value: "", label: "Any status" },
                  { value: "true", label: "Active" },
                  { value: "false", label: "Inactive" },
                ],
              },
              {
                id: "is_dynamic",
                label: "Category",
                options: [
                  { value: "", label: "Any category" },
                  { value: "false", label: "Static" },
                  { value: "true", label: "Dynamic" },
                ],
              },
            ]}
            values={{
              active: search.active === undefined ? "" : String(search.active),
              is_dynamic: search.is_dynamic === undefined ? "" : String(search.is_dynamic),
            }}
            onApply={(v) => {
              const active = asBool(v["active"]);
              const dynamic = asBool(v["is_dynamic"]);
              setSearch({
                ...(active !== undefined ? { active } : {}),
                ...(dynamic !== undefined ? { is_dynamic: dynamic } : {}),
              });
            }}
          />
          <SearchField
            value={query}
            onChange={setQuery}
            placeholder="Search"
            className="sm:w-[200px]"
          />
          <div className="ml-auto">{newButton}</div>
        </div>

        {search.active !== undefined || search.is_dynamic !== undefined ? (
          <FilterChips>
            {search.active !== undefined ? (
              <FilterChip
                label={`Status: ${search.active ? "Active" : "Inactive"}`}
                onClear={() => setSearch(without("active"))}
              />
            ) : null}
            {search.is_dynamic !== undefined ? (
              <FilterChip
                label={`Category: ${search.is_dynamic ? "Dynamic" : "Static"}`}
                onClear={() => setSearch(without("is_dynamic"))}
              />
            ) : null}
          </FilterChips>
        ) : null}

        {rows.length === 0 ? (
          <EmptyState
            compact
            title="Transaction Splits"
            description="Split transaction payouts across multiple subaccounts."
            action={newButton}
          />
        ) : (
          <ul className="-mx-[8px]">
            {rows.map((s) => (
              <li key={s.id}>
                <button
                  onClick={() => setSelectedId(s.id)}
                  aria-current={selectedId === s.id ? "true" : undefined}
                  className={cn(
                    "flex w-full items-center gap-[20px] rounded-[4px] px-[8px] py-[16px] text-left text-[15px] text-dash-text transition-colors hover:bg-[#fafafa]",
                    selectedId === s.id && "bg-dash-rail hover:bg-dash-rail",
                  )}
                >
                  <StatusDot status={s.active ? "ACTIVE" : "INACTIVE"} />
                  <span className="min-w-0 flex-1 truncate font-medium">{s.name}</span>
                  <span className="hidden w-[150px] sm:block">
                    {s.type === "percentage" ? "Percentage Split" : "Flat Split"}
                  </span>
                  <span className="hidden w-[80px] text-[13px] text-dash-muted md:block">
                    {s.dynamic ? "Dynamic" : "Static"}
                  </span>
                  <ChevronRight size={18} className="shrink-0 text-dash-muted" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <NewItemDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="New Split Group"
        description="Choose how each payment is shared. You can add subaccounts once the group exists."
        fields={[
          { id: "name", label: "Group name", placeholder: "Westlands branch" },
          {
            id: "type",
            label: "Split type",
            placeholder: "Choose a split type",
            options: [
              { value: "percentage", label: "Percentage split" },
              { value: "flat", label: "Flat split" },
            ],
          },
          {
            id: "currency",
            label: "Currency",
            placeholder: "Choose a currency",
            options: [{ value: "KES", label: "Kenyan Shilling (KES)" }],
          },
        ]}
        submitLabel="Create Split Group"
        onSubmit={(v) => {
          const split: Split = {
            id: `spl_${Date.now().toString(36)}`,
            code: `SPL_${Math.random().toString(36).slice(2, 12)}`,
            name: v["name"]!.trim(),
            type: v["type"] === "flat" ? "flat" : "percentage",
            currency: "KES",
            active: true,
            dynamic: false,
            bearer: "all",
            accounts: [],
            transactions: 0,
            created: new Date().toISOString().slice(0, 10),
          };
          setSplits((prev) => [split, ...prev]);
          setSelectedId(split.id);
          toast.success(`Split group "${split.name}" created`);
        }}
      />
    </Page>
  );
}
