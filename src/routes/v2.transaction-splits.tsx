import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus, Split, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import {
  DetailSheet,
  EmptyNote,
  LiveButton,
  LivePage,
  LiveTable,
  inputCls,
  liveButtonClass,
  useLiveQuery,
  type LiveColumn,
} from "@/components/app/live/ui";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  BEARERS,
  randomSplitCode,
  useTransactionSplits,
  type TransactionSplit,
} from "@/components/app/live/transaction-splits";
import { liveApi } from "@/lib/live-api";
import { copyText, toast } from "@/lib/actions";
import { shortDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/v2/transaction-splits")({
  head: () => ({ meta: [{ title: "Transaction splits — TrioPay" }] }),
  component: SplitsPage,
});

function SplitsPage() {
  const [splits, setSplits] = useTransactionSplits();
  const [creating, setCreating] = useState(false);
  const [selected, setSelected] = useState<TransactionSplit | null>(null);

  const columns: LiveColumn<TransactionSplit>[] = [
    {
      key: "name",
      header: "Name",
      cell: (s) => <span className="font-medium text-lv-text">{s.name}</span>,
    },
    {
      key: "code",
      header: "Split code",
      cell: (s) => <span className="font-mono text-[12px] text-lv-muted">{s.code}</span>,
    },
    {
      key: "type",
      header: "Type",
      cell: (s) => (s.type === "percentage" ? "Percentage" : "Flat amount"),
      wide: true,
    },
    {
      key: "count",
      header: "Subaccounts",
      align: "right",
      cell: (s) => <span className="numeric">{s.shares.length}</span>,
    },
    {
      key: "created",
      header: "Created",
      align: "right",
      cell: (s) => <span className="text-lv-muted">{shortDate(s.created)}</span>,
      wide: true,
    },
  ];

  return (
    <LivePage
      title="Transaction splits"
      description="Share each payment between your business and your subaccounts automatically."
      actions={
        <LiveButton variant="primary" icon={Plus} onClick={() => setCreating(true)}>
          Create split
        </LiveButton>
      }
    >
      <LiveTable
        columns={columns}
        rows={splits}
        rowKey={(s) => s.id}
        onRowClick={setSelected}
        empty={
          <EmptyNote
            title="No transaction splits"
            action={
              <LiveButton variant="primary" icon={Plus} onClick={() => setCreating(true)}>
                Create split
              </LiveButton>
            }
          >
            Pass a split code when you start a payment and TrioPay divides it on settlement.
          </EmptyNote>
        }
      />

      <DetailSheet
        open={selected !== null}
        onOpenChange={(o) => !o && setSelected(null)}
        title={selected?.name ?? ""}
        subtitle={selected?.code}
        rows={
          selected
            ? [
                ["Split code", selected.code],
                ["Type", selected.type === "percentage" ? "Percentage" : "Flat amount"],
                ["Fees", BEARERS.find((b) => b.value === selected.bearer)?.label ?? "—"],
                ...selected.shares.map((s): [string, string] => [
                  s.name,
                  selected.type === "percentage"
                    ? `${s.share}%`
                    : `KES ${s.share.toLocaleString("en-KE")}`,
                ]),
                ...(selected.type === "percentage"
                  ? [
                      [
                        "Your business keeps",
                        `${100 - selected.shares.reduce((t, s) => t + s.share, 0)}%`,
                      ] as [string, string],
                    ]
                  : []),
              ]
            : []
        }
      >
        {selected ? (
          <div className="flex gap-[8px]">
            <LiveButton
              className="flex-1"
              onClick={() => void copyText(selected.code, "Split code copied")}
            >
              Copy split code
            </LiveButton>
            <LiveButton
              variant="ghost"
              icon={Trash2}
              aria-label="Delete split"
              onClick={() => {
                setSplits((prev) => prev.filter((s) => s.id !== selected.id));
                setSelected(null);
                toast.success("Split deleted");
              }}
            />
          </div>
        ) : null}
      </DetailSheet>

      <CreateSplitDialog
        open={creating}
        onOpenChange={setCreating}
        onCreate={(split) => {
          setSplits((prev) => [split, ...prev]);
          toast.success(`${split.name} created`);
        }}
      />
    </LivePage>
  );
}

function CreateSplitDialog({
  open,
  onOpenChange,
  onCreate,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreate: (split: TransactionSplit) => void;
}) {
  const subaccounts = useLiveQuery(["subaccounts", "all"], () =>
    liveApi.subaccounts({ per_page: 100 }),
  );
  const options = subaccounts.data?.data ?? [];

  const [name, setName] = useState("");
  const [type, setType] = useState<TransactionSplit["type"]>("percentage");
  const [bearer, setBearer] = useState<TransactionSplit["bearer"]>("account");
  const [rows, setRows] = useState<{ subaccount: string; share: string }[]>([
    { subaccount: "", share: "" },
  ]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setName("");
    setType("percentage");
    setBearer("account");
    setRows([{ subaccount: "", share: "" }]);
    setError(null);
  }, [open]);

  const total = rows.reduce((t, r) => t + (Number(r.share) || 0), 0);

  const submit = () => {
    if (!name.trim()) return setError("Give the split a name.");
    const shares = rows.filter((r) => r.subaccount);
    if (!shares.length) return setError("Add at least one subaccount.");
    if (new Set(shares.map((r) => r.subaccount)).size !== shares.length) {
      return setError("Each subaccount can appear only once.");
    }
    if (shares.some((r) => !(Number(r.share) > 0)))
      return setError("Every share must be more than 0.");
    if (type === "percentage" && total >= 100) {
      return setError(
        "Subaccount shares must add up to less than 100%, so your business keeps a share.",
      );
    }
    onCreate({
      id: `split_${Math.random().toString(36).slice(2, 10)}`,
      code: randomSplitCode(),
      name: name.trim(),
      type,
      bearer,
      shares: shares.map((r) => ({
        subaccount: r.subaccount,
        name: options.find((o) => o.id === r.subaccount)?.name ?? r.subaccount,
        share: Number(r.share),
      })),
      created: new Date().toISOString(),
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-[18px] rounded-[12px] border-lv-line p-[24px] sm:max-w-[520px]">
        <DialogHeader className="text-left">
          <DialogTitle className="text-[17px] font-semibold text-lv-text">Create split</DialogTitle>
          <DialogDescription className="text-[13px] text-lv-muted">
            Decide who gets what from each payment.
          </DialogDescription>
        </DialogHeader>

        {subaccounts.isSuccess && options.length === 0 ? (
          <div className="rounded-[10px] bg-lv-soft px-[16px] py-[14px] text-[13px] text-lv-body">
            You need at least one subaccount to split with.{" "}
            <Link to="/v2/subaccounts" className="font-medium text-lv-blue hover:underline">
              Add a subaccount
            </Link>
          </div>
        ) : (
          <form
            className="grid gap-[14px]"
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
          >
            <label className="block">
              <span className="text-[13px] font-medium text-lv-body">Split name</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Marketplace vendors"
                className={cn(inputCls, "mt-[6px] h-[38px]")}
              />
            </label>
            <div className="grid gap-[14px] sm:grid-cols-2">
              <label className="block">
                <span className="text-[13px] font-medium text-lv-body">Split by</span>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as TransactionSplit["type"])}
                  className={cn(inputCls, "mt-[6px] h-[38px]")}
                >
                  <option value="percentage">Percentage</option>
                  <option value="flat">Flat amount (KES)</option>
                </select>
              </label>
              <label className="block">
                <span className="text-[13px] font-medium text-lv-body">Fees</span>
                <select
                  value={bearer}
                  onChange={(e) => setBearer(e.target.value as TransactionSplit["bearer"])}
                  className={cn(inputCls, "mt-[6px] h-[38px]")}
                >
                  {BEARERS.map((b) => (
                    <option key={b.value} value={b.value}>
                      {b.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <fieldset className="grid gap-[8px]">
              <legend className="mb-[6px] text-[13px] font-medium text-lv-body">Subaccounts</legend>
              {rows.map((row, i) => (
                <div key={i} className="flex items-center gap-[8px]">
                  <select
                    value={row.subaccount}
                    aria-label={`Subaccount ${i + 1}`}
                    onChange={(e) =>
                      setRows((prev) =>
                        prev.map((r, j) => (j === i ? { ...r, subaccount: e.target.value } : r)),
                      )
                    }
                    className={cn(inputCls, "h-[38px] min-w-0 flex-1")}
                  >
                    <option value="">
                      {subaccounts.isLoading ? "Loading…" : "Choose subaccount"}
                    </option>
                    {options.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min="0"
                    step={type === "percentage" ? "0.1" : "1"}
                    value={row.share}
                    aria-label={`Share for subaccount ${i + 1}`}
                    placeholder={type === "percentage" ? "%" : "KES"}
                    onChange={(e) =>
                      setRows((prev) =>
                        prev.map((r, j) => (j === i ? { ...r, share: e.target.value } : r)),
                      )
                    }
                    className={cn(inputCls, "h-[38px] w-[96px]")}
                  />
                  <button
                    type="button"
                    aria-label="Remove row"
                    disabled={rows.length === 1}
                    onClick={() => setRows((prev) => prev.filter((_, j) => j !== i))}
                    className="grid size-[30px] place-items-center rounded-[8px] text-lv-muted hover:bg-lv-soft disabled:opacity-30"
                  >
                    <X size={15} />
                  </button>
                </div>
              ))}
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setRows((prev) => [...prev, { subaccount: "", share: "" }])}
                  className={liveButtonClass("ghost", "sm")}
                >
                  <Plus size={14} /> Add another
                </button>
                {type === "percentage" ? (
                  <span
                    className={cn("text-[12px]", total >= 100 ? "text-lv-red" : "text-lv-muted")}
                  >
                    Your business keeps {Math.max(0, +(100 - total).toFixed(1))}%
                  </span>
                ) : null}
              </div>
            </fieldset>

            {error ? (
              <p
                role="alert"
                className="rounded-[8px] bg-lv-red-soft px-[12px] py-[8px] text-[13px] text-lv-red"
              >
                {error}
              </p>
            ) : null}
            <div className="flex justify-end gap-[8px]">
              <LiveButton onClick={() => onOpenChange(false)}>Cancel</LiveButton>
              <LiveButton type="submit" variant="primary">
                Create split
              </LiveButton>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
