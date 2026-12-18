import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useState } from "react";
import {
  EmptyNote,
  FormDialog,
  LiveButton,
  LivePage,
  LiveTable,
  Pager,
  StatusBadge,
  useLiveQuery,
  type LiveColumn,
} from "@/components/app/live/ui";
import { liveApi, type LiveSubaccount } from "@/lib/live-api";
import { toast } from "@/lib/actions";
import { shortDate } from "@/lib/format";

export const Route = createFileRoute("/v2/subaccounts")({
  head: () => ({ meta: [{ title: "Subaccounts — ICOLINK" }] }),
  component: SubaccountsPage,
});

function SubaccountsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);
  const query = useLiveQuery(["subaccounts", page], () =>
    liveApi.subaccounts({ page, per_page: 20 }),
  );

  const columns: LiveColumn<LiveSubaccount>[] = [
    {
      key: "name",
      header: "Name",
      cell: (s) => <span className="font-medium text-lv-text">{s.name}</span>,
    },
    { key: "email", header: "Email", cell: (s) => s.email },
    {
      key: "code",
      header: "Code",
      cell: (s) => <span className="font-mono text-[12px] text-lv-muted">{s.id}</span>,
      wide: true,
    },
    { key: "status", header: "Status", cell: (s) => <StatusBadge status={s.status} /> },
    {
      key: "created",
      header: "Added",
      align: "right",
      cell: (s) => <span className="text-lv-muted">{s.created ? shortDate(s.created) : "—"}</span>,
    },
  ];

  return (
    <LivePage
      title="Subaccounts"
      description="Partners who receive a share of your payments."
      actions={
        <LiveButton variant="primary" icon={Plus} onClick={() => setCreating(true)}>
          Add subaccount
        </LiveButton>
      }
      footer={<Pager meta={query.data?.meta} onPage={setPage} />}
    >
      <LiveTable
        columns={columns}
        rows={query.data?.data}
        rowKey={(s) => s.id}
        loading={query.isLoading}
        error={query.error}
        onRetry={() => void query.refetch()}
        empty={
          <EmptyNote title="No subaccounts">
            Add a vendor, branch or partner to split payments with them automatically.
          </EmptyNote>
        }
      />

      <FormDialog
        open={creating}
        onOpenChange={setCreating}
        title="Add subaccount"
        fields={[
          { id: "name", label: "Business or person", placeholder: "Westlands branch" },
          {
            id: "email",
            label: "Email",
            type: "email",
            placeholder: "westlands@yourbusiness.co.ke",
          },
        ]}
        submitLabel="Add subaccount"
        onSubmit={async (v) => {
          await liveApi.createSubaccount({
            name: (v["name"] ?? "").trim(),
            email: (v["email"] ?? "").trim(),
          });
          void queryClient.invalidateQueries({ queryKey: ["live", "subaccounts"] });
          toast.success("Subaccount added");
        }}
      />
    </LivePage>
  );
}
