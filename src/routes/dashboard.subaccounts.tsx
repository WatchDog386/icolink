import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/app/Button";
import { DataTable, type Column } from "@/components/app/DataTable";
import { NewItemDialog, type NewItemField } from "@/components/app/NewItemDialog";
import { Page } from "@/components/app/PageHeader";
import { SearchField, ToolbarSelect } from "@/components/app/Toolbar";
import { subaccounts as seed } from "@/lib/mock";
import { toast } from "@/lib/actions";

export const Route = createFileRoute("/dashboard/subaccounts")({
  head: () => ({
    meta: [
      { title: "Subaccounts — TrioPay" },
      {
        name: "description",
        content: "Branches, suppliers and partners that receive a share of your payments.",
      },
      { property: "og:title", content: "Subaccounts — TrioPay" },
      { property: "og:description", content: "Manage the accounts your payments are split with." },
    ],
  }),
  component: Subaccounts,
});

type Subaccount = (typeof seed)[number];

const BANKS = [
  "Equity Bank Kenya",
  "KCB Bank Kenya",
  "Co-operative Bank of Kenya",
  "NCBA Bank Kenya",
  "Absa Bank Kenya",
  "Stanbic Bank Kenya",
  "M-Pesa Paybill",
];

const FIELDS: NewItemField[] = [
  { id: "name", label: "Business name", placeholder: "Duka Fresh - Kisumu" },
  {
    id: "bank",
    label: "Settlement bank",
    placeholder: "Choose a bank",
    options: BANKS.map((b) => ({ value: b, label: b })),
  },
  { id: "account", label: "Account number", placeholder: "0123456789" },
  {
    id: "split",
    label: "Percentage this subaccount gets",
    type: "number",
    placeholder: "80",
    hint: "Used whenever a payment names this subaccount without a split group.",
  },
];

const SORTS = [
  { value: "created", label: "Date Created" },
  { value: "name", label: "Name" },
  { value: "split", label: "Split" },
] as const;

function Subaccounts() {
  const [rows, setRows] = useState(seed);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<(typeof SORTS)[number]["value"]>("created");
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Subaccount | null>(null);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows
      .filter((s) => !q || `${s.name} ${s.code} ${s.bank}`.toLowerCase().includes(q))
      .sort((a, b) =>
        sort === "name"
          ? a.name.localeCompare(b.name)
          : sort === "split"
            ? b.split - a.split
            : b.created.localeCompare(a.created),
      );
  }, [rows, query, sort]);

  const columns: Column<Subaccount>[] = [
    { key: "name", header: "Name", cell: (r) => r.name },
    {
      key: "bank",
      header: "Bank Details",
      cell: (r) => (
        <span>
          {r.bank} <span className="numeric text-dash-muted">{r.account}</span>
        </span>
      ),
    },
    { key: "split", header: "Split", cell: (r) => <span className="numeric">{r.split}%</span> },
    { key: "code", header: "Code", cell: (r) => <span className="numeric">{r.code}</span> },
    {
      key: "actions",
      header: "",
      align: "right",
      cell: (r) => (
        <span className="inline-flex gap-[20px]">
          <button onClick={() => setEditing(r)} className="text-dash-blue hover:underline">
            Update
          </button>
          <button
            onClick={() => {
              setRows((prev) => prev.filter((s) => s.id !== r.id));
              toast.success(`${r.name} was deleted`);
            }}
            className="text-dash-faint transition-colors hover:text-dash-red"
          >
            Delete
          </button>
        </span>
      ),
    },
  ];

  const newButton = (
    <Button icon={Plus} onClick={() => setCreating(true)}>
      New Subaccount
    </Button>
  );

  const valuesOf = (v: Record<string, string>) => ({
    name: v["name"]!.trim(),
    bank: v["bank"]!,
    account: `••••${v["account"]!.trim().slice(-4)}`,
    split: Math.min(100, Math.max(0, Math.round(parseFloat(v["split"] ?? "0")))),
  });

  return (
    <Page
      title="Subaccounts"
      count={visible.length}
      help="Subaccounts receive a share of the payments you split with them, straight into their own bank account."
      filters={
        <>
          <ToolbarSelect
            prefix="Sort By:"
            label="Sort by"
            value={sort}
            onChange={setSort}
            options={[...SORTS]}
          />
          <SearchField
            value={query}
            onChange={setQuery}
            placeholder="Search subaccounts"
            className="sm:w-[200px]"
          />
        </>
      }
      actions={newButton}
    >
      <DataTable
        columns={columns}
        rows={visible}
        caption="Subaccounts"
        pageSize={10}
        noun="subaccounts"
        emptyTitle="No subaccounts"
        emptyDescription="Add a subaccount to share payments with a branch, supplier or partner."
        emptyAction={newButton}
      />

      <NewItemDialog
        open={creating}
        onOpenChange={setCreating}
        title="New Subaccount"
        description="We'll verify the account with the bank before the first split is paid out."
        fields={FIELDS}
        submitLabel="Create Subaccount"
        onSubmit={(v) => {
          setRows((prev) => [
            {
              id: `sub_${Date.now().toString(36)}`,
              email: "",
              code: `ACCT_${Math.random().toString(36).slice(2, 17)}`,
              status: "PENDING",
              created: new Date().toISOString().slice(0, 10),
              ...valuesOf(v),
            },
            ...prev,
          ]);
          toast.success(`Subaccount "${v["name"]}" created — pending bank verification`);
        }}
      />

      <NewItemDialog
        key={editing?.id ?? "none"}
        open={editing !== null}
        onOpenChange={(o) => (o ? null : setEditing(null))}
        title="Update Subaccount"
        initialValues={
          editing
            ? {
                name: editing.name,
                bank: editing.bank,
                account: editing.account.replace(/\D/g, ""),
                split: String(editing.split),
              }
            : {}
        }
        fields={FIELDS}
        submitLabel="Save Changes"
        onSubmit={(v) => {
          if (!editing) return false;
          setRows((prev) => prev.map((s) => (s.id === editing.id ? { ...s, ...valuesOf(v) } : s)));
          toast.success(`${v["name"]} was updated`);
          return true;
        }}
      />
    </Page>
  );
}
