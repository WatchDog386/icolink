import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Hash, Mail, Phone, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/app/Button";
import { DataTable, type Column } from "@/components/app/DataTable";
import { NewItemDialog } from "@/components/app/NewItemDialog";
import { Avatar, Card, Page, Tabs } from "@/components/app/PageHeader";
import { StatusDot, StatusText, TypePill } from "@/components/app/StatusPill";
import { SearchField } from "@/components/app/Toolbar";
import { ApiError } from "@/lib/api";
import { useCustomers, usePayments, useSubscriptions, type Customer } from "@/lib/classic-data";
import { liveApi } from "@/lib/live-api";
import { channelLabel, formatMoney } from "@/lib/mock";
import { longDateTime, shortDate } from "@/lib/format";
import { copyText, downloadCsv, toast } from "@/lib/actions";

export const Route = createFileRoute("/dashboard/customers")({
  head: () => ({
    meta: [
      { title: "Clients — ICOLINK" },
      {
        name: "description",
        content: "Everyone who has paid your business, with their bill payments and internet subscriptions.",
      },
      { property: "og:title", content: "Clients — ICOLINK" },
      {
        property: "og:description",
        content: "Client records with lifetime spend and bill-payment history.",
      },
    ],
  }),
  component: Customers,
});

const columns: Column<Customer>[] = [
  { key: "email", header: "Customer Email", cell: (r) => r.email },
  { key: "name", header: "Full Name", cell: (r) => r.name },
  {
    key: "phone",
    header: "Phone",
    cell: (r) =>
      r.phone ? (
        <span className="numeric">{r.phone}</span>
      ) : (
        <span className="text-dash-faint">No phone number</span>
      ),
  },
  {
    key: "added",
    header: "Added On",
    cell: (r) => (r.first ? shortDate(r.first) : <span className="text-dash-faint">—</span>),
  },
];

type DetailTab = "transactions" | "subscriptions";

function CustomerDetail({ customer: c, onBack }: { customer: Customer; onBack: () => void }) {
  const [tab, setTab] = useState<DetailTab>("transactions");
  const theirs = usePayments().rows.filter((p) => p.customer === c.email);
  const successful = theirs.filter((p) => p.status === "SUCCESS");
  const subs = useSubscriptions().rows.filter((s) => s.email === c.email);

  const contact: [typeof Mail, string, string | null][] = [
    [Mail, "Email", c.email],
    [Hash, "Customer code", c.code],
    [Phone, "Phone", c.phone],
  ];

  return (
    <Page
      title="Customers"
      crumbs={[{ label: "Customers", onClick: onBack }, { label: c.name }]}
      surface="white"
      railWidth="half"
      rail={
        <div className="px-[16px] pb-[40px] sm:px-[30px]">
          <Tabs<DetailTab>
            tabs={[
              { id: "transactions", label: "Transactions" },
              { id: "subscriptions", label: "Subscriptions" },
            ]}
            value={tab}
            onChange={setTab}
            className="mt-[14px]"
          />
          {tab === "transactions" ? (
            <>
              <div className="grid grid-cols-2 gap-[20px] py-[26px]">
                <div>
                  <p className="text-[14px] text-dash-muted">Successful</p>
                  <p className="numeric mt-[6px] text-[20px] text-dash-text">
                    {successful.length}/{theirs.length}
                  </p>
                </div>
                <div>
                  <p className="text-[14px] text-dash-muted">Total spend</p>
                  <p className="numeric mt-[6px] text-[20px] text-dash-text">
                    {formatMoney(c.spend)}
                  </p>
                </div>
              </div>
              <Card padded={false}>
                <div className="flex items-center justify-between border-b border-dash-line px-[20px] py-[14px]">
                  <p className="text-[14px] text-dash-muted">Recent Transactions</p>
                  <Link
                    to="/dashboard/transactions"
                    className="text-[14px] text-dash-blue hover:underline"
                  >
                    View transactions
                  </Link>
                </div>
                {theirs.length === 0 ? (
                  <p className="px-[20px] py-[24px] text-[14px] text-dash-muted">
                    No transactions yet
                  </p>
                ) : (
                  <ul>
                    {theirs.slice(0, 5).map((p) => (
                      <li
                        key={p.id}
                        className="flex items-center gap-[14px] border-b border-dash-row px-[20px] py-[14px] text-[14px] last:border-0"
                      >
                        <StatusDot status={p.status} />
                        <span className="numeric w-[110px] font-semibold">
                          {formatMoney(p.amount)}
                        </span>
                        <TypePill>{channelLabel(p.provider)}</TypePill>
                        <span className="ml-auto truncate text-dash-muted">
                          {longDateTime(p.created_at)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </>
          ) : (
            <Card padded={false} className="mt-[24px]">
              {subs.length === 0 ? (
                <p className="px-[20px] py-[24px] text-[14px] text-dash-muted">
                  {c.name} has no subscriptions
                </p>
              ) : (
                <ul>
                  {subs.map((s) => (
                    <li
                      key={s.id}
                      className="flex items-center justify-between gap-4 border-b border-dash-row px-[20px] py-[16px] text-[14px] last:border-0"
                    >
                      <span>
                        <span className="block font-medium">{s.plan}</span>
                        <span className="numeric block text-[13px] text-dash-muted">
                          {formatMoney(s.amount)} · {s.code}
                        </span>
                      </span>
                      <StatusText status={s.status} />
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          )}
        </div>
      }
    >
      <div className="max-w-[560px]">
        <div className="flex items-center gap-[16px]">
          <Avatar name={c.name} size={52} />
          <div className="min-w-0">
            <p className="truncate text-[18px] font-medium text-dash-text">{c.name}</p>
            {c.first ? (
              <p className="text-[14px] text-dash-muted">Added on {shortDate(c.first)}</p>
            ) : null}
          </div>
        </div>

        <ul className="mt-[26px] border-t border-dash-line">
          {contact.map(([Icon, label, value]) => (
            <li
              key={label}
              className="flex items-center gap-[16px] border-b border-dash-line py-[16px] text-[15px]"
            >
              <Icon
                size={17}
                strokeWidth={1.6}
                className="shrink-0 text-dash-muted"
                aria-label={label}
              />
              <span
                className={value ? "numeric min-w-0 flex-1 truncate" : "flex-1 text-dash-faint"}
              >
                {value ?? "No phone number"}
              </span>
              {value ? (
                <button
                  onClick={() => void copyText(value, `${label} copied`)}
                  className="text-[13px] text-dash-blue hover:underline"
                >
                  Copy
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </Page>
  );
}

function Customers() {
  const queryClient = useQueryClient();
  const { rows, loading, error } = useCustomers();
  const [query, setQuery] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((c) => !q || `${c.email} ${c.name}`.toLowerCase().includes(q));
  }, [rows, query]);

  const selected = rows.find((c) => c.id === selectedId);
  if (selected) {
    return <CustomerDetail customer={selected} onBack={() => setSelectedId(null)} />;
  }

  const createCustomer = (v: Record<string, string>) => {
    const email = (v["email"] ?? "").trim();
    void liveApi
      .createCustomer({ email, ...(v["phone"]?.trim() ? { phone: v["phone"].trim() } : {}) })
      .then(
        () => {
          void queryClient.invalidateQueries({ queryKey: ["live", "customers"] });
          setDialogOpen(false);
          toast.success(`${email} was added to your customers`);
        },
        (err: unknown) =>
          toast.error(err instanceof ApiError ? err.message : "Couldn't add the customer"),
      );
    // Closes once the API accepts it.
    return false;
  };

  const exportCsv = () =>
    downloadCsv(
      "customers.csv",
      ["Email", "Name", "Phone", "Customer code", "Payments", "Total spend (KES)", "Added on"],
      visible.map((c) => [
        c.email,
        c.name,
        c.phone ?? "",
        c.code,
        c.payments,
        (c.spend / 100).toFixed(2),
        c.first,
      ]),
    );

  const addButton = (
    <Button icon={Plus} onClick={() => setDialogOpen(true)}>
      Add Customer
    </Button>
  );

  return (
    <Page
      title="Customers"
      count={visible.length}
      help="Customers are created the first time someone pays you, or when you add them here."
      filters={
        <>
          <SearchField value={query} onChange={setQuery} placeholder="Search by email or name" />
        </>
      }
      actions={
        <>
          {addButton}
          <Button onClick={exportCsv}>Export CSV</Button>
        </>
      }
    >
      <DataTable
        columns={columns}
        rows={visible}
        caption="Customers"
        status={() => "ACTIVE"}
        onRowClick={(c) => setSelectedId(c.id)}
        pageSize={10}
        noun="customers"
        loading={loading}
        emptyTitle={error ? "Couldn't load customers" : "No customers found"}
        emptyDescription={
          error
            ? "Check your connection and try again."
            : "Customers appear here after their first payment, or when you add one."
        }
        emptyAction={addButton}
      />

      <NewItemDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="Add Customer"
        description="Add a customer so you can bill them with invoices or subscriptions."
        fields={[
          {
            id: "email",
            label: "Email address",
            type: "email",
            placeholder: "customer@example.co.ke",
          },
          { id: "phone", label: "Phone number", placeholder: "+254 7XX XXX XXX", required: false },
        ]}
        submitLabel="Add Customer"
        onSubmit={createCustomer}
      />
    </Page>
  );
}
