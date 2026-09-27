import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import {
  EmptyNote,
  FormDialog,
  LiveButton,
  LivePage,
  LiveTable,
  noResults,
  liveButtonClass,
  SearchBox,
  errorText,
  type LiveColumn,
} from "@/components/app/live/ui";
import {
  RECIPIENT_TYPES,
  recipientType,
  toMsisdn,
  useRecipients,
  type Recipient,
} from "@/components/app/live/recipients";
import { liveApi } from "@/lib/live-api";
import { toast } from "@/lib/actions";
import { shortDate } from "@/lib/format";

export const Route = createFileRoute("/v2/transfer-recipients")({
  head: () => ({ meta: [{ title: "Transfer recipients — TrioPay" }] }),
  component: RecipientsPage,
});

function RecipientsPage() {
  const queryClient = useQueryClient();
  const query = useRecipients();
  const recipients = query.data?.data ?? [];
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["live", "recipients"] });

  const remove = async (r: Recipient) => {
    setRemoving(r.id);
    try {
      await liveApi.removeRecipient(r.id);
      await refresh();
      toast.success(`${r.name} removed`);
    } catch (err) {
      toast.error(errorText(err, `Couldn't remove ${r.name}`));
    } finally {
      setRemoving(null);
    }
  };

  const q = search.toLowerCase();
  const rows = recipients.filter(
    (r) => !q || r.name.toLowerCase().includes(q) || r.account.includes(q),
  );

  const columns: LiveColumn<Recipient>[] = [
    {
      key: "name",
      header: "Name",
      cell: (r) => <span className="font-medium text-lv-text">{r.name}</span>,
    },
    {
      key: "type",
      header: "Type",
      cell: (r) => (r.type === "bank" ? (r.bank ?? "Bank") : recipientType(r.type)),
    },
    {
      key: "account",
      header: "Account",
      cell: (r) => <span className="numeric">{r.account}</span>,
    },
    {
      key: "added",
      header: "Added",
      cell: (r) => <span className="text-lv-muted">{r.created ? shortDate(r.created) : "—"}</span>,
      wide: true,
    },
    {
      key: "actions",
      header: "",
      align: "right",
      cell: (r) => (
        <span className="inline-flex items-center gap-[4px]">
          <Link
            to="/v2/transfers/single"
            search={{ to: r.id }}
            className={liveButtonClass("secondary", "sm")}
          >
            Send money
          </Link>
          <LiveButton
            size="sm"
            variant="ghost"
            icon={Trash2}
            aria-label={`Remove ${r.name}`}
            busy={removing === r.id}
            onClick={() => void remove(r)}
          />
        </span>
      ),
    },
  ];

  return (
    <LivePage
      title="Recipients"
      description="The people and businesses you send transfers to."
      actions={
        <LiveButton variant="primary" icon={Plus} onClick={() => setAdding(true)}>
          Add recipient
        </LiveButton>
      }
      toolbar={
        recipients.length ? (
          <SearchBox value={search} onChange={setSearch} placeholder="Search name or account" />
        ) : undefined
      }
    >
      <LiveTable
        columns={columns}
        rows={query.data ? rows : undefined}
        rowKey={(r) => r.id}
        loading={query.isLoading}
        error={query.error}
        onRetry={() => void query.refetch()}
        empty={
          search ? (
            <EmptyNote title="No recipients">{noResults("recipients")}</EmptyNote>
          ) : (
            <EmptyNote
              title="No recipients"
              action={
                <LiveButton variant="primary" icon={Plus} onClick={() => setAdding(true)}>
                  Add recipient
                </LiveButton>
              }
            >
              Save a supplier, staff member or partner once, then pay them in a couple of taps.
            </EmptyNote>
          )
        }
      />

      <FormDialog
        open={adding}
        onOpenChange={setAdding}
        title="Add recipient"
        fields={[
          { id: "name", label: "Name", placeholder: "Juma Hardware Ltd" },
          { id: "type", label: "Pay to", type: "select", options: RECIPIENT_TYPES },
          {
            id: "account",
            label: "Phone or account number",
            placeholder: "0712 345 678",
            hint: "A phone number for M-Pesa or Airtel Money; the account number for a bank.",
          },
          { id: "bank", label: "Bank name", placeholder: "Equity Bank", optional: true },
        ]}
        initial={{ type: "mpesa" }}
        submitLabel="Save recipient"
        onSubmit={async (v) => {
          const type = (v["type"] ?? "mpesa") as Recipient["type"];
          const raw = (v["account"] ?? "").replace(/\s+/g, "");
          const account = type === "bank" ? raw : toMsisdn(raw);
          if (!account) throw new Error("Enter a Kenyan mobile number, like 0712 345 678.");
          if (type === "bank" && !v["bank"]?.trim()) {
            throw new Error("Add the bank name for a bank account.");
          }
          const { data } = await liveApi.createRecipient({
            name: (v["name"] ?? "").trim(),
            type,
            account,
            ...(type === "bank" ? { bank: (v["bank"] ?? "").trim() } : {}),
          });
          await refresh();
          toast.success(`${data.name} saved`);
        }}
      />
    </LivePage>
  );
}
