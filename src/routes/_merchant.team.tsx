import { createFileRoute } from "@tanstack/react-router";
import { DataTable, type Column } from "@/components/app/DataTable";
import { PageHeader, SectionCard } from "@/components/app/PageHeader";
import { StatusPill } from "@/components/app/StatusPill";

export const Route = createFileRoute("/_merchant/team")({
  head: () => ({
    meta: [
      { title: "Team & Roles — PesaFlow" },
      { name: "description", content: "Invite teammates and assign merchant roles enforced by backend policies, not the UI." },
      { property: "og:title", content: "Team & Roles — PesaFlow" },
      { property: "og:description", content: "Merchant roles enforced server-side by Laravel policies." },
    ],
  }),
  component: Team,
});

interface Member {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  lastActive: string;
}

const members: Member[] = [
  { id: "u1", name: "Grace Wanjiru", email: "grace@duka.co.ke", role: "MERCHANT_OWNER", status: "ACTIVE", lastActive: "Today" },
  { id: "u2", name: "Brian Otieno", email: "brian@duka.co.ke", role: "MERCHANT_ADMIN", status: "ACTIVE", lastActive: "Yesterday" },
  { id: "u3", name: "Amina Yusuf", email: "amina@duka.co.ke", role: "MERCHANT_STAFF", status: "PENDING", lastActive: "Invite sent" },
];

const columns: Column<Member>[] = [
  {
    key: "name",
    header: "Member",
    cell: (r) => (
      <div>
        <p className="font-medium">{r.name}</p>
        <p className="text-xs text-muted-foreground">{r.email}</p>
      </div>
    ),
  },
  { key: "role", header: "Role", cell: (r) => <span className="numeric text-xs">{r.role}</span> },
  { key: "status", header: "Status", cell: (r) => <StatusPill status={r.status} /> },
  { key: "last", header: "Last active", cell: (r) => r.lastActive },
];

function Team() {
  return (
    <>
      <PageHeader
        title="Team"
        description="Roles: MERCHANT_OWNER, MERCHANT_ADMIN, MERCHANT_STAFF. Authorization is checked by Laravel policies on every request."
        actions={
          <button className="rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground">
            Invite member
          </button>
        }
      />
      <SectionCard padded={false} title="Members">
        <DataTable columns={columns} rows={members} caption="Team members" />
      </SectionCard>
    </>
  );
}
