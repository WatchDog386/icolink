import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight, Copy, Pencil, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/app/Button";
import { NewItemDialog } from "@/components/app/NewItemDialog";
import { Card, EmptyState, Page, RailPrompt } from "@/components/app/PageHeader";
import { SearchField } from "@/components/app/Toolbar";
import { describeAccount, usePayoutAccounts } from "@/components/app/live/payout-accounts";
import {
  BEARERS,
  randomSplitCode,
  shareLabel,
  useTransactionSplits,
  type SplitShare,
  type TransactionSplit,
} from "@/components/app/live/transaction-splits";
import { useSubaccounts } from "@/lib/classic-data";
import { shortDate } from "@/lib/format";
import { copyText, toast } from "@/lib/actions";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dashboard/transaction-splits")({
  head: () => ({
    meta: [
      { title: "Transaction Splits — ICOLINK" },
      {
        name: "description",
        content: "Split each payment between your account and your subaccounts automatically.",
      },
      { property: "og:title", content: "Transaction Splits — ICOLINK" },
      {
        property: "og:description",
        content: "Share payments with branches, suppliers and partners as they come in.",
      },
    ],
  }),
  component: TransactionSplits,
});

/** A new subaccount's starting share, before the merchant edits it. */
const STARTING_SHARE = { percentage: 10, flat: 100 } as const;

function SplitPanel({
  split,
  onChange,
  onDelete,
}: {
  split: TransactionSplit;
  onChange: (next: TransactionSplit) => void;
  onDelete: () => void;
}) {
  const subaccounts = useSubaccounts();
  const payoutAccounts = usePayoutAccounts().data?.data ?? [];
  const [adding, setAdding] = useState("");
  const [editing, setEditing] = useState<SplitShare | null>(null);
  const used = split.shares.reduce((t, s) => t + s.share, 0);
  const available = subaccounts.rows.filter(
    (s) => !split.shares.some((a) => a.subaccount === s.id),
  );
  const payoutAccount = payoutAccounts.find((a) => a.primary) ?? payoutAccounts[0];
  const emailOf = (id: string) => subaccounts.rows.find((s) => s.id === id)?.email ?? "";

  const addSubaccount = (id: string) => {
    const sub = subaccounts.rows.find((s) => s.id === id);
    if (!sub) return;
    const share = STARTING_SHARE[split.type];
    // Percentage splits leave your business a share, as the Command Center requires.
    if (split.type === "percentage" && used + share >= 100) {
      toast.error("The subaccounts already take almost everything. Lower a share first.");
      return;
    }
    onChange({ ...split, shares: [...split.shares, { subaccount: id, name: sub.name, share }] });
    setAdding("");
    toast.success(`${sub.name} added to ${split.name}`);
  };

  return (
    <div className="px-[16px] pb-[40px] pt-[14px] sm:px-[30px]">
      <div className="flex flex-wrap items-center justify-between gap-[10px]">
        <div className="min-w-0">
          <p className="truncate text-[16px] font-medium text-dash-text">{split.name}</p>
          <p className="numeric text-[13px] text-dash-muted">
            {split.code} · created {shortDate(split.created)}
          </p>
        </div>
        <div className="flex gap-[8px]">
          <Button
            variant="secondary"
            icon={Copy}
            onClick={() => void copyText(split.code, "Split code copied")}
          >
            Copy code
          </Button>
          <button
            onClick={onDelete}
            aria-label={`Delete ${split.name}`}
            className="grid size-[36px] place-items-center rounded-[4px] border border-dash-line bg-[#f7f7f7] text-dash-muted hover:text-dash-red"
          >
            <Trash2 size={15} strokeWidth={1.7} />
          </button>
        </div>
      </div>

      <Card padded={false} className="mt-[14px]">
        <div className="flex flex-wrap gap-[10px] px-[20px] py-[20px] sm:px-[30px]">
          {subaccounts.loading || available.length ? (
            <select
              value={adding}
              onChange={(e) => addSubaccount(e.target.value)}
              aria-label="Add subaccount"
              disabled={subaccounts.loading}
              className="h-[36px] min-w-0 flex-1 rounded-[3px] border border-[#e3e3e3] bg-white px-[10px] text-[14px] text-dash-muted outline-none focus:border-dash-blue"
            >
              <option value="">
                {subaccounts.loading ? "Loading subaccounts…" : "Add Subaccount"}
              </option>
              {available.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          ) : (
            <p className="min-w-0 flex-1 self-center text-[14px] text-dash-muted">
              {subaccounts.rows.length
                ? "Every subaccount is already in this split."
                : "You don't have any subaccounts yet."}
            </p>
          )}
          <Link
            to="/dashboard/subaccounts"
            className="inline-flex h-[36px] items-center gap-[6px] rounded-[4px] border border-dash-line bg-white px-[14px] text-[14px] font-medium text-dash-text hover:bg-[#fafafa]"
          >
            <Plus size={15} aria-hidden /> New Subaccount
          </Link>
        </div>
        <ul>
          {split.shares.map((a) => (
            <li
              key={a.subaccount}
              className="flex items-center gap-[16px] border-t border-dash-row px-[20px] py-[14px] sm:px-[30px]"
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-medium text-dash-text">
                  {a.name}
                </span>
                <span className="block truncate text-[14px] text-dash-muted">
                  {emailOf(a.subaccount) || a.subaccount}
                </span>
              </span>
              <span className="numeric w-[90px] text-[15px] text-dash-text">
                {shareLabel(split, a.share)}
              </span>
              <span className="flex gap-[8px]">
                <button
                  onClick={() => setEditing(a)}
                  aria-label={`Edit ${a.name}'s share`}
                  className="grid size-[36px] place-items-center rounded-[4px] border border-dash-line bg-[#f7f7f7] text-dash-muted hover:text-dash-text"
                >
                  <Pencil size={15} strokeWidth={1.7} />
                </button>
                <button
                  onClick={() => {
                    onChange({
                      ...split,
                      shares: split.shares.filter((x) => x.subaccount !== a.subaccount),
                    });
                    toast.success(`${a.name} removed from ${split.name}`);
                  }}
                  aria-label={`Remove ${a.name}`}
                  className="grid size-[36px] place-items-center rounded-[4px] border border-dash-line bg-[#f7f7f7] text-dash-muted hover:text-dash-red"
                >
                  <Trash2 size={15} strokeWidth={1.7} />
                </button>
              </span>
            </li>
          ))}
          <li className="flex items-center gap-[16px] border-t border-dash-row px-[20px] py-[14px] sm:px-[30px]">
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-medium text-dash-text">Your business</span>
              <span className="block truncate text-[14px] text-dash-muted">
                {payoutAccount ? describeAccount(payoutAccount) : "Your payout account"}
              </span>
            </span>
            <span className="numeric w-[90px] text-[15px] text-dash-text">
              {split.type === "percentage" ? `${100 - used}%` : "The rest"}
            </span>
            <span className="w-[80px]" />
          </li>
        </ul>
      </Card>

      <Card className="mt-[20px]">
        <p className="text-[15px] text-dash-muted">Transaction fees</p>
        <fieldset className="mt-[16px] space-y-[10px] text-[15px] text-dash-text">
          <legend className="sr-only">Who pays the transaction fees</legend>
          {BEARERS.map((b) => (
            <label key={b.value} className="flex cursor-pointer items-center gap-[10px]">
              <input
                type="radio"
                name={`bearer-${split.id}`}
                checked={split.bearer === b.value}
                onChange={() => {
                  onChange({ ...split, bearer: b.value });
                  toast.success(`${split.name}: ${b.label.toLowerCase()}`);
                }}
                className="size-[16px] accent-dash-blue"
              />
              {b.label}
            </label>
          ))}
        </fieldset>
      </Card>

      <NewItemDialog
        key={editing?.subaccount ?? "none"}
        open={editing !== null}
        onOpenChange={(o) => (o ? null : setEditing(null))}
        title="Edit share"
        description={editing ? `How much of each payment goes to ${editing.name}.` : undefined}
        initialValues={{ share: editing ? String(editing.share) : "" }}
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
          const share = split.type === "percentage" ? Math.round(raw) : raw;
          const others = used - editing.share;
          if (!(share > 0)) {
            toast.error("A share must be more than 0");
            return false;
          }
          if (split.type === "percentage" && others + share >= 100) {
            toast.error(
              "Subaccount shares must add up to less than 100%, so your business keeps a share",
            );
            return false;
          }
          onChange({
            ...split,
            shares: split.shares.map((a) =>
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
  const [splits, setSplits] = useTransactionSplits();
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return splits.filter((s) => !q || `${s.name} ${s.code}`.toLowerCase().includes(q));
  }, [splits, query]);

  const selected = splits.find((s) => s.id === selectedId) ?? null;

  const newButton = (
    <Button icon={Plus} onClick={() => setDialogOpen(true)}>
      New Split Group
    </Button>
  );

  return (
    <Page
      title="Transaction Splits"
      count={rows.length}
      help="Split groups share each payment between your business and one or more subaccounts, by percentage or a flat amount. The same groups appear in the Command Center."
      surface="white"
      padded={false}
      railWidth="half"
      rail={
        selected ? (
          <SplitPanel
            key={selected.id}
            split={selected}
            onChange={(next) => setSplits((prev) => prev.map((s) => (s.id === next.id ? next : s)))}
            onDelete={() => {
              setSplits((prev) => prev.filter((s) => s.id !== selected.id));
              setSelectedId(null);
              toast.success(`${selected.name} was deleted`);
            }}
          />
        ) : (
          <RailPrompt>Select a split group to see its subaccounts and fees</RailPrompt>
        )
      }
    >
      <div className="flex flex-col gap-[16px] px-[16px] py-[24px] sm:px-[30px]">
        <div className="flex flex-wrap items-center gap-[12px]">
          <SearchField
            value={query}
            onChange={setQuery}
            placeholder="Search"
            className="sm:w-[200px]"
          />
          <div className="ml-auto">{newButton}</div>
        </div>

        {rows.length === 0 ? (
          <EmptyState
            compact
            title={query ? "No matching split groups" : "Transaction Splits"}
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
                  <span className="min-w-0 flex-1 truncate font-medium">{s.name}</span>
                  <span className="hidden w-[150px] sm:block">
                    {s.type === "percentage" ? "Percentage Split" : "Flat Split"}
                  </span>
                  <span className="hidden w-[110px] text-[13px] text-dash-muted md:block">
                    {s.shares.length} {s.shares.length === 1 ? "subaccount" : "subaccounts"}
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
              { value: "flat", label: "Flat split (KES)" },
            ],
          },
        ]}
        submitLabel="Create Split Group"
        onSubmit={(v) => {
          const split: TransactionSplit = {
            id: `split_${Math.random().toString(36).slice(2, 10)}`,
            code: randomSplitCode(),
            name: (v["name"] ?? "").trim(),
            type: v["type"] === "flat" ? "flat" : "percentage",
            bearer: "account",
            shares: [],
            created: new Date().toISOString(),
          };
          setSplits((prev) => [split, ...prev]);
          setSelectedId(split.id);
          toast.success(`Split group "${split.name}" created`);
        }}
      />
    </Page>
  );
}
