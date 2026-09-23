import { createFileRoute } from "@tanstack/react-router";
import { Check, Copy, KeyRound, RotateCw, ShieldAlert } from "lucide-react";
import { useState } from "react";
import { Button, IconButton } from "@/components/app/Button";
import { DataTable, type Column } from "@/components/app/DataTable";
import { NewItemDialog } from "@/components/app/NewItemDialog";
import { Page, SectionCard } from "@/components/app/PageHeader";
import { ApiNav, SettingsTabs } from "@/components/app/SettingsTabs";
import { StatusText } from "@/components/app/StatusPill";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { apiKeys, apiLogs, testCards, type ApiLog } from "@/lib/mock";
import { copyText } from "@/lib/actions";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dashboard/developers")({
  head: () => ({
    meta: [
      { title: "API Keys & Sandbox — TrioPay" },
      {
        name: "description",
        content:
          "Create, rotate and revoke test and live API keys. Secret keys are hashed and shown only once.",
      },
      { property: "og:title", content: "API Keys & Sandbox — TrioPay" },
      {
        property: "og:description",
        content: "Manage test and live API keys for the payments API.",
      },
    ],
  }),
  component: Developers,
});

type ApiKey = (typeof apiKeys)[number];

const columns: Column<ApiKey>[] = [
  { key: "label", header: "Label", cell: (r) => <span className="font-medium">{r.label}</span> },
  {
    key: "prefix",
    header: "Key",
    cell: (r) => <span className="font-mono text-xs">{r.prefix}</span>,
  },
  {
    key: "env",
    header: "Environment",
    cell: (r) => (
      <span
        className={cn(
          "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium uppercase tracking-wide",
          r.env === "live"
            ? "border-gray-300 bg-gray-100 text-gray-700"
            : "border-amber-200 bg-amber-50 text-amber-700",
        )}
      >
        {r.env}
      </span>
    ),
  },
  { key: "created", header: "Created", cell: (r) => r.created },
  {
    key: "used",
    header: "Last used",
    cell: (r) => <span className="text-gray-500">{r.lastUsed}</span>,
  },
  { key: "status", header: "Status", cell: (r) => <StatusText status={r.status} /> },
];

const logColumns: Column<ApiLog>[] = [
  {
    key: "id",
    header: "Request",
    cell: (r) => <span className="font-mono text-xs font-medium">{r.id}</span>,
  },
  {
    key: "req",
    header: "Endpoint",
    cell: (r) => (
      <span className="font-mono text-xs">
        <span
          className={cn(
            "mr-2 inline-block w-11 rounded px-1.5 py-0.5 text-center text-[10px] font-medium",
            r.method === "GET" ? "bg-sky-50 text-sky-700" : "bg-emerald-50 text-emerald-700",
          )}
        >
          {r.method}
        </span>
        {r.path}
      </span>
    ),
  },
  {
    key: "key",
    header: "Key",
    cell: (r) => <span className="font-mono text-xs text-gray-500">{r.key}</span>,
  },
  {
    key: "code",
    header: "Status",
    cell: (r) => (
      <span
        className={cn(
          "rounded-md px-2 py-1 font-mono text-xs font-medium",
          r.code < 300 ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700",
        )}
      >
        {r.code}
      </span>
    ),
  },
  {
    key: "ms",
    header: "Time",
    align: "right",
    cell: (r) => <span className="numeric text-xs">{r.ms}ms</span>,
  },
  {
    key: "at",
    header: "At",
    align: "right",
    cell: (r) => <span className="numeric text-xs text-gray-500">{r.at}</span>,
  },
];

const snippet = `curl https://api.triopay.io/api/v1/payments \\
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

function CopyButton({ text }: { text: string }) {
  const [ok, setOk] = useState(false);
  return (
    <IconButton
      icon={ok ? Check : Copy}
      title={ok ? "Copied" : "Copy"}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setOk(true);
          setTimeout(() => setOk(false), 1200);
        } catch {
          /* noop */
        }
      }}
    />
  );
}

const randomHex = (n: number) =>
  Array.from({ length: n }, () => "0123456789abcdef"[Math.floor(Math.random() * 16)]).join("");

function Developers() {
  const [keys, setKeys] = useState(apiKeys);
  const [dialogOpen, setDialogOpen] = useState(false);

  const createKey = (v: Record<string, string>) => {
    const env = v["env"] === "live" ? "live" : "test";
    const secret = `sk_${env}_${randomHex(24)}`;
    const id = `key_${env}_${Date.now().toString(36).slice(-4)}`;
    setKeys((prev) => [
      {
        id,
        label: v["label"]!,
        prefix: `${env === "live" ? "pk_live" : "pk_test"}_${randomHex(4)}…`,
        env,
        created: new Date().toISOString().slice(0, 10),
        lastUsed: "Never",
        status: "ACTIVE",
      },
      ...prev,
    ]);
    copyText(secret, "Secret key created and copied — it won't be shown again");
  };

  const rotateKey = (id: string) => {
    setKeys((prev) =>
      prev.map((k) =>
        k.id === id
          ? {
              ...k,
              prefix: `${k.env === "live" ? "pk_live" : "pk_test"}_${randomHex(4)}…`,
              lastUsed: "Just now",
            }
          : k,
      ),
    );
    const key = keys.find((k) => k.id === id);
    copyText(
      `sk_${key?.env ?? "test"}_${randomHex(24)}`,
      `Key "${key?.label}" rotated — new secret copied`,
    );
  };

  const keyColumns: Column<ApiKey>[] = [
    ...columns,
    {
      key: "act",
      header: "",
      align: "right",
      cell: (r) => (
        <Button
          size="sm"
          variant="outline"
          icon={RotateCw}
          onClick={() => rotateKey(r.id)}
          disabled={r.status !== "ACTIVE"}
        >
          Rotate
        </Button>
      ),
    },
  ];

  const actionButton = (
    <Button icon={KeyRound} onClick={() => setDialogOpen(true)}>
      Create key
    </Button>
  );

  return (
    <Page
      title="Settings"
      tabs={<SettingsTabs value="api" />}
      filters={<ApiNav current="keys" />}
      help="Sandbox keys never move real money. Secret keys are stored as hashes — copy them at creation time."
      actions={actionButton}
    >
      <div className="flex items-start gap-3 rounded-md border border-amber-200 bg-amber-50 p-4">
        <ShieldAlert className="mt-0.5 size-4 text-amber-700" />
        <p className="text-xs text-amber-700">
          Secret keys belong on your server only. Never ship{" "}
          <span className="font-mono">sk_live_</span> keys, Daraja credentials or webhook secrets to
          a browser bundle.
        </p>
      </div>

      <Tabs defaultValue="keys" className="space-y-4">
        <TabsList className="inline-flex rounded-md bg-gray-100 p-1">
          <TabsTrigger value="keys" className="rounded px-4 text-sm font-medium">
            API keys
          </TabsTrigger>
          <TabsTrigger value="test" className="rounded px-4 text-sm font-medium">
            Test data
          </TabsTrigger>
          <TabsTrigger value="logs" className="rounded px-4 text-sm font-medium">
            API logs
          </TabsTrigger>
        </TabsList>

        <TabsContent value="keys" className="space-y-4">
          <SectionCard padded={false} title="API keys">
            <DataTable
              columns={keyColumns}
              rows={keys}
              caption="API keys"
              emptyTitle="No API keys yet"
              emptyDescription="Create a test key to start calling the API from your server."
              emptyAction={actionButton}
            />
          </SectionCard>
          <NewItemDialog
            open={dialogOpen}
            onOpenChange={setDialogOpen}
            title="Create API key"
            description="The secret is shown once — copy it now and store it on your server."
            fields={[
              { id: "label", label: "Key label", placeholder: "Production server" },
              {
                id: "env",
                label: "Environment",
                placeholder: "Select environment",
                options: [
                  { value: "test", label: "Test (sandbox)" },
                  { value: "live", label: "Live" },
                ],
              },
            ]}
            submitLabel="Create key"
            onSubmit={createKey}
          />
          <SectionCard
            title="Initialize a payment"
            description="POST /api/v1/payments"
            actions={<CopyButton text={snippet} />}
          >
            <pre className="overflow-x-auto rounded-md bg-ink-code p-4 font-mono text-xs leading-relaxed text-gray-200">
              {snippet}
            </pre>
          </SectionCard>
        </TabsContent>

        <TabsContent value="test" className="space-y-4">
          <SectionCard
            title="Test cards & numbers"
            description="Use these in test mode — they never move real money"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              {testCards.map((c) => (
                <div key={c.number} className="rounded-md border border-gray-200 p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-800">{c.brand}</p>
                    <CopyButton text={c.number} />
                  </div>
                  <p className="mt-1.5 font-mono text-sm font-medium tracking-wide text-gray-900">
                    {c.number}
                  </p>
                  <p className="font-mono mt-1 text-xs text-gray-500">
                    Exp {c.expiry} · CVC {c.cvc}
                  </p>
                  <p
                    className={cn(
                      "mt-2.5 inline-block rounded-full border border-gray-200 bg-gray-50 px-2.5 py-1 text-[11px] font-medium text-gray-600",
                    )}
                  >
                    {c.result}
                  </p>
                </div>
              ))}
            </div>
          </SectionCard>
          <SectionCard
            title="STK simulator"
            description="Trigger sandbox M-Pesa prompts without a real phone"
          >
            <ol className="list-decimal space-y-1.5 pl-5 text-sm text-gray-600">
              <li>
                Send <span className="font-mono font-medium">254708374149</span> as the phone
                number.
              </li>
              <li>The prompt auto-approves after 5 seconds in test mode.</li>
              <li>
                Use <span className="font-mono font-medium">254700000000</span> to simulate a
                timeout.
              </li>
            </ol>
          </SectionCard>
        </TabsContent>

        <TabsContent value="logs" className="space-y-4">
          <SectionCard
            padded={false}
            title="API logs"
            description="Every request with status, latency and key prefix — retained 30 days"
            actions={
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-gray-500">
                <span className="size-1.5 rounded-full bg-gray-300" /> Tailing
              </span>
            }
          >
            <DataTable
              columns={logColumns}
              rows={apiLogs}
              caption="API logs"
              emptyTitle="No API requests yet"
              emptyDescription="Requests made with your keys show up here within a few seconds."
            />
          </SectionCard>
        </TabsContent>
      </Tabs>
    </Page>
  );
}
