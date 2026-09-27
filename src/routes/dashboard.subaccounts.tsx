import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/app/Button";
import { DataTable, type Column } from "@/components/app/DataTable";
import { NewItemDialog, type NewItemField } from "@/components/app/NewItemDialog";
import { Page } from "@/components/app/PageHeader";
import { SearchField, ToolbarSelect } from "@/components/app/Toolbar";
import { StatusText } from "@/components/app/StatusPill";
import { ApiError } from "@/lib/api";
import { useSubaccounts, type Subaccount } from "@/lib/classic-data";
import { liveApi } from "@/lib/live-api";
import { shortDate } from "@/lib/format";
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

const FIELDS: NewItemField[] = [
  { id: "name", label: "Business name", placeholder: "Duka Fresh - Kisumu" },
  {
    id: "email",
    label: "Email address",
    type: "email",
    placeholder: "accounts@dukafresh.co.ke",
    hint: "Where we send this subaccount its settlement notices.",
  },
];

const SORTS = [
  { value: "created", label: "Date Created" },
  { value: "name", label: "Name" },
] as const;

const columns: Column<Subaccount>[] = [
  { key: "name", header: "Name", cell: (r) => r.name },
  { key: "email", header: "Email", cell: (r) => r.email },
  { key: "code", header: "Code", cell: (r) => <span className="numeric">{r.id}</span> },
  { key: "status", header: "Status", cell: (r) => <StatusText status={r.status} /> },
  {
    key: "created",
    header: "Created",
    align: "right",
    cell: (r) => (r.created ? shortDate(r.created) : "—"),
  },
];

function Subaccounts() {
  const queryClient = useQueryClient();
  const { rows, loading, error } = useSubaccounts();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<(typeof SORTS)[number]["value"]>("created");
  const [creating, setCreating] = useState(false);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows
      .filter((s) => !q || `${s.name} ${s.id} ${s.email}`.toLowerCase().includes(q))
      .sort((a, b) =>
        sort === "name" ? a.name.localeCompare(b.name) : b.created.localeCompare(a.created),
      );
  }, [rows, query, sort]);

  const newButton = (
    <Button icon={Plus} onClick={() => setCreating(true)}>
      New Subaccount
    </Button>
  );

  const create = (v: Record<string, string>) => {
    const name = (v["name"] ?? "").trim();
    const email = (v["email"] ?? "").trim();
    void liveApi.createSubaccount({ name, email }).then(
      () => {
        void queryClient.invalidateQueries({ queryKey: ["live", "subaccounts"] });
        setCreating(false);
        toast.success(`Subaccount "${name}" created. It's pending review.`);
      },
      (err: unknown) =>
        toast.error(err instanceof ApiError ? err.message : "Couldn't create the subaccount"),
    );
    // Closes once the API accepts it.
    return false;
  };

  return (
    <Page
      title="Subaccounts"
      count={visible.length}
      help="Subaccounts receive a share of the payments you split with them."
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
        status={(s) => s.status}
        pageSize={10}
        noun="subaccounts"
        loading={loading}
        emptyTitle={error ? "Couldn't load subaccounts" : "No subaccounts"}
        emptyDescription="Add a subaccount to share payments with a branch, supplier or partner."
        emptyAction={newButton}
      />
      <NewItemDialog
        open={creating}
        onOpenChange={setCreating}
        title="New Subaccount"
        description="New subaccounts start as pending until they're reviewed."
        fields={FIELDS}
        submitLabel="Create Subaccount"
        onSubmit={create}
      />
    </Page>
  );
}
