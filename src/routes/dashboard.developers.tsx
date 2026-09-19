import { createFileRoute } from "@tanstack/react-router";
import { Check, Copy, KeyRound, ShieldAlert } from "lucide-react";
import { useState } from "react";
import { DataTable, type Column } from "@/components/app/DataTable";
import { PageHeader, SectionCard } from "@/components/app/PageHeader";
import { StatusPill } from "@/components/app/StatusPill";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { apiKeys, apiLogs, testCards, type ApiLog } from "@/lib/mock";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dashboard/developers")({
  head: () => ({
    meta: [
      { title: "API Keys & Sandbox — PesaFlow" },
      {
        name: "description",
        content:
          "Create, rotate and revoke test and live API keys. Secret keys are hashed and shown only once.",
      },
      { property: "og:title", content: "API Keys & Sandbox — PesaFlow" },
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
    cell: (r) => <span className="numeric text-xs">{r.prefix}</span>,
  },
  {
    key: "env",
    header: "Environment",
    cell: (r) => (
      <StatusPill status={r.env === "live" ? "ACTIVE" : "PENDING"} className="uppercase" />
    ),
  },
  { key: "created", header: "Created", cell: (r) => r.created },
  {
    key: "used",
    header: "Last used",
    cell: (r) => <span className="text-muted-foreground">{r.lastUsed}</span>,
  },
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

const logColumns: Column<ApiLog>[] = [
  {
    key: "id",
    header: "Request",
    cell: (r) => <span className="numeric text-xs font-bold">{r.id}</span>,
  },
  {
    key: "req",
    header: "Endpoint",
    cell: (r) => (
      <span className="numeric text-xs">
        <span
          className={cn(
            "mr-2 inline-block w-11 rounded px-1.5 py-0.5 text-center text-[10px] font-extrabold",
            r.method === "GET" ? "bg-[#e6f6fb] text-[#0a7ea4]" : "bg-[#e9fdf3] text-[#065f40]",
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
    cell: (r) => <span className="numeric text-xs text-muted-foreground">{r.key}</span>,
  },
  {
    key: "code",
    header: "Status",
    cell: (r) => (
      <span
        className={cn(
          "numeric rounded-md px-2 py-1 text-xs font-extrabold",
          r.code < 300 ? "bg-[#e6f9f0] text-[#0a7a55]" : "bg-[#fdecec] text-[#b42318]",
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
    cell: (r) => <span className="numeric text-xs text-muted-foreground">{r.at}</span>,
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

function CopyButton({ text }: { text: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setOk(true);
          setTimeout(() => setOk(false), 1200);
        } catch {
          /* noop */
        }
      }}
      className="grid size-7 place-items-center rounded-md text-[#8a9bb0] hover:bg-[#f1f5f9] hover:text-[#011b33]"
      aria-label="Copy"
    >
      {ok ? <Check className="size-3.5 text-[#00a36d]" /> : <Copy className="size-3.5" />}
    </button>
  );
}

function Developers() {
  return (
    <>
      <PageHeader
        title="Developers"
        description="Sandbox keys never move real money. Secret keys are stored as hashes — copy them at creation time."
        actions={
          <button className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-bold text-primary-foreground">
            <KeyRound className="size-4" /> Create key
          </button>
        }
      />

      <div className="surface flex items-start gap-3 border-warning/40 bg-warning/10 p-4">
        <ShieldAlert className="mt-0.5 size-4 text-warning-foreground" />
        <p className="text-xs text-warning-foreground">
          Secret keys belong on your server only. Never ship{" "}
          <span className="numeric">sk_live_</span> keys, Daraja credentials or webhook secrets to a
          browser bundle.
        </p>
      </div>

      <Tabs defaultValue="keys" className="space-y-4">
        <TabsList className="inline-flex rounded-xl bg-[#eef2f7] p-1">
          <TabsTrigger value="keys" className="rounded-lg px-4 text-[13px] font-bold">
            API keys
          </TabsTrigger>
          <TabsTrigger value="test" className="rounded-lg px-4 text-[13px] font-bold">
            Test data
          </TabsTrigger>
          <TabsTrigger value="logs" className="rounded-lg px-4 text-[13px] font-bold">
            API logs
          </TabsTrigger>
        </TabsList>

        <TabsContent value="keys" className="space-y-4">
          <SectionCard padded={false} title="API keys">
            <DataTable columns={columns} rows={apiKeys} caption="API keys" />
          </SectionCard>
          <SectionCard
            title="Initialize a payment"
            description="POST /api/v1/payments"
            actions={<CopyButton text={snippet} />}
          >
            <pre className="numeric overflow-x-auto rounded-lg bg-sidebar p-4 text-[11px] leading-relaxed text-sidebar-foreground">
              {snippet}
            </pre>
          </SectionCard>
        </TabsContent>

        <TabsContent value="test" className="space-y-4">
          <SectionCard
            title="Test cards & numbers"
            description="Use these in test mode — they never move real money"
          >
            <div className="grid gap-3 sm:grid-cols-2">
              {testCards.map((c) => (
                <div key={c.number} className="rounded-xl border border-[#e3e9f1] p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-[13.5px] font-extrabold text-[#011b33]">{c.brand}</p>
                    <CopyButton text={c.number} />
                  </div>
                  <p className="numeric mt-1.5 text-[15px] font-bold tracking-wide">{c.number}</p>
                  <p className="numeric mt-1 text-xs text-[#8a9bb0]">
                    Exp {c.expiry} · CVC {c.cvc}
                  </p>
                  <p
                    className={cn(
                      "mt-2.5 inline-block rounded-full px-2.5 py-1 text-[11px] font-bold",
                      c.result.includes("succeed")
                        ? "bg-[#e6f9f0] text-[#0a7a55]"
                        : c.result.includes("decline")
                          ? "bg-[#fdecec] text-[#b42318]"
                          : "bg-[#e6f6fb] text-[#0a7ea4]",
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
            <ol className="list-decimal space-y-1.5 pl-5 text-[13.5px] text-[#3c4d64]">
              <li>
                Send <span className="numeric font-bold">254708374149</span> as the phone number.
              </li>
              <li>The prompt auto-approves after 5 seconds in test mode.</li>
              <li>
                Use <span className="numeric font-bold">254700000000</span> to simulate a timeout.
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
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#0a7a55]">
                <span className="size-1.5 animate-pulse rounded-full bg-[#00b87a]" /> Tailing
              </span>
            }
          >
            <DataTable columns={logColumns} rows={apiLogs} caption="API logs" />
          </SectionCard>
        </TabsContent>
      </Tabs>
    </>
  );
}
