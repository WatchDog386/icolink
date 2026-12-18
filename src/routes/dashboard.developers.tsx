import { useQueryClient } from "@tanstack/react-query";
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
import { ApiError } from "@/lib/api";
import { useApiKeys } from "@/lib/classic-data";
import { liveApi, type LiveApiKey } from "@/lib/live-api";
import { testCards } from "@/lib/mock";
import { copyText, toast } from "@/lib/actions";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dashboard/developers")({
  head: () => ({
    meta: [
      { title: "API Keys & Sandbox — ICOLINK" },
      {
        name: "description",
        content:
          "Create, rotate and revoke test and live API keys. Secret keys are hashed and shown only once.",
      },
      { property: "og:title", content: "API Keys & Sandbox — ICOLINK" },
      {
        property: "og:description",
        content: "Manage test and live API keys for the payments API.",
      },
    ],
  }),
  component: Developers,
});

type ApiKey = LiveApiKey & { status: string };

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
  { key: "created", header: "Created", cell: (r) => r.created ?? "—" },
  {
    key: "used",
    header: "Last used",
    cell: (r) => <span className="text-gray-500">{r.lastUsed}</span>,
  },
  { key: "status", header: "Status", cell: (r) => <StatusText status={r.status} /> },
];

const snippet = `curl https://api.ICOLINK.io/api/v1/payments \\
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

function Developers() {
  const queryClient = useQueryClient();
  const { rows: keys, loading, error } = useApiKeys();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);

  const refresh = () => void queryClient.invalidateQueries({ queryKey: ["live", "api-keys"] });
  const failed = (fallback: string) => (err: unknown) =>
    toast.error(err instanceof ApiError ? err.message : fallback);

  const createKey = (v: Record<string, string>) => {
    const env = v["env"] === "live" ? "live" : "test";
    void liveApi.createApiKey({ label: (v["label"] ?? "").trim(), env }).then((res) => {
      refresh();
      setDialogOpen(false);
      void copyText(res.secret, "Secret key created and copied. It won't be shown again");
    }, failed("Couldn't create the key"));
    // Closes once the API accepts it.
    return false;
  };

  const rotateKey = (key: ApiKey) => {
    setBusy(key.id);
    void liveApi
      .rotateApiKey(key.id)
      .then((res) => {
        refresh();
        void copyText(res.secret, `Key "${key.label}" rotated. The new secret is copied`);
      }, failed("Couldn't rotate the key"))
      .finally(() => setBusy(null));
  };

  const revokeKey = (key: ApiKey) => {
    setBusy(key.id);
    void liveApi
      .revokeApiKey(key.id)
      .then(() => {
        refresh();
        toast.success(`Key "${key.label}" revoked`);
      }, failed("Couldn't revoke the key"))
      .finally(() => setBusy(null));
  };

  const keyColumns: Column<ApiKey>[] = [
    ...columns,
    {
      key: "act",
      header: "",
      align: "right",
      cell: (r) =>
        r.status === "ACTIVE" ? (
          <span className="inline-flex gap-2">
            <Button
              size="sm"
              variant="outline"
              icon={RotateCw}
              onClick={() => rotateKey(r)}
              disabled={busy === r.id}
            >
              Rotate
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => revokeKey(r)}
              disabled={busy === r.id}
            >
              Revoke
            </Button>
          </span>
        ) : null,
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
      help="Sandbox keys never move real money. Secret keys are stored as hashes, so copy them when you create them."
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
        </TabsList>

        <TabsContent value="keys" className="space-y-4">
          <SectionCard padded={false} title="API keys">
            <DataTable
              columns={keyColumns}
              rows={keys}
              caption="API keys"
              loading={loading}
              emptyTitle={error ? "Couldn't load your API keys" : "No API keys yet"}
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
            <p className="text-sm text-gray-600">
              In the M-Pesa sandbox, send{" "}
              <span className="font-mono font-medium">254708374149</span> as the phone number.
            </p>
          </SectionCard>
        </TabsContent>
      </Tabs>
    </Page>
  );
}
