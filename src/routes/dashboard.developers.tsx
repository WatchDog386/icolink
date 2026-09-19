import { createFileRoute } from "@tanstack/react-router";
import { KeyRound, ShieldAlert } from "lucide-react";
import { DataTable, type Column } from "@/components/app/DataTable";
import { PageHeader, SectionCard } from "@/components/app/PageHeader";
import { StatusPill } from "@/components/app/StatusPill";
import { apiKeys } from "@/lib/mock";

export const Route = createFileRoute("/dashboard/developers")({
  head: () => ({
    meta: [
      { title: "API Keys & Sandbox — PesaFlow" },
      { name: "description", content: "Create, rotate and revoke test and live API keys. Secret keys are hashed and shown only once." },
      { property: "og:title", content: "API Keys & Sandbox — PesaFlow" },
      { property: "og:description", content: "Manage test and live API keys for the payments API." },
    ],
  }),
  component: Developers,
});

type ApiKey = (typeof apiKeys)[number];

const columns: Column<ApiKey>[] = [
  { key: "label", header: "Label", cell: (r) => <span className="font-medium">{r.label}</span> },
  { key: "prefix", header: "Key", cell: (r) => <span className="numeric text-xs">{r.prefix}</span> },
  {
    key: "env",
    header: "Environment",
    cell: (r) => <StatusPill status={r.env === "live" ? "ACTIVE" : "PENDING"} className="uppercase" />,
  },
  { key: "created", header: "Created", cell: (r) => r.created },
  { key: "used", header: "Last used", cell: (r) => <span className="text-muted-foreground">{r.lastUsed}</span> },
  { key: "status", header: "Status", cell: (r) => <StatusPill status={r.status} /> },
  {
    key: "act",
    header: "",
    align: "right",
    cell: () => (
      <button className="rounded-md border border-border px-2.5 py-1 text-xs font-medium hover:bg-muted">
        Rotate
      </button>
    ),
  },
];

const snippet = `curl https://api.pesaflow.io/api/v1/payments \\
  -H "Authorization: Bearer sk_test_••••" \\
  -H "Idempotency-Key: 3f1c9a7e-ORDER-12345" \\
  -H "Content-Type: application/json" \\
  -d '{
    "amount": 500000,
    "currency": "KES",
    "email": "customer@example.com",
    "reference": "ORDER-12345",
    "payment_method": "mpesa",
    "callback_url": "https://merchant.example.com/callback"
  }'`;

function Developers() {
  return (
    <>
      <PageHeader
        title="Developers"
        description="Sandbox keys never move real money. Secret keys are stored as hashes — copy them at creation time."
        actions={
          <button className="inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground">
            <KeyRound className="size-4" /> Create key
          </button>
        }
      />

      <div className="surface flex items-start gap-3 border-warning/40 bg-warning/10 p-4">
        <ShieldAlert className="mt-0.5 size-4 text-warning-foreground" />
        <p className="text-xs text-warning-foreground">
          Secret keys belong on your server only. Never ship <span className="numeric">sk_live_</span> keys,
          Daraja credentials or webhook secrets to a browser bundle.
        </p>
      </div>

      <SectionCard padded={false} title="API keys">
        <DataTable columns={columns} rows={apiKeys} caption="API keys" />
      </SectionCard>

      <SectionCard title="Initialize a payment" description="POST /api/v1/payments">
        <pre className="numeric overflow-x-auto rounded-lg bg-sidebar p-4 text-[11px] leading-relaxed text-sidebar-foreground">
          {snippet}
        </pre>
      </SectionCard>
    </>
  );
}
