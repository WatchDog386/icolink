import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, Copy, Plus, RefreshCw, Send, TriangleAlert } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useEnvMode } from "@/components/app/EnvMode";
import {
  EmptyNote,
  FormDialog,
  LiveButton,
  LivePage,
  LiveTable,
  StatusBadge,
  sectionTitleCls,
  Tile,
  errorText,
  liveButtonClass,
  useLiveQuery,
  type LiveColumn,
} from "@/components/app/live/ui";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  liveApi,
  type LiveApiKey,
  type LiveWebhookDelivery,
  type LiveWebhookEndpoint,
} from "@/lib/live-api";
import { copyText, toast } from "@/lib/actions";
import { shortDate } from "@/lib/format";

export const Route = createFileRoute("/v2/developers")({
  head: () => ({ meta: [{ title: "Developers — TrioPay" }] }),
  component: DevelopersPage,
});

function Block({
  title,
  description,
  action,
  children,
}: {
  title: string;
  description: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Tile className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-[12px] border-b border-lv-line px-[20px] py-[14px]">
        <div className="min-w-0">
          <h2 className={sectionTitleCls}>{title}</h2>
          <p className="mt-[2px] text-[13px] text-lv-muted">{description}</p>
        </div>
        {action}
      </div>
      {children}
    </Tile>
  );
}

function DevelopersPage() {
  const queryClient = useQueryClient();
  const { mode } = useEnvMode();
  const [creatingKey, setCreatingKey] = useState(false);
  const [addingHook, setAddingHook] = useState(false);
  const [secret, setSecret] = useState<{ label: string; value: string } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const keys = useLiveQuery(["api-keys"], () => liveApi.apiKeys({ per_page: 50 }));
  const endpoints = useLiveQuery(["webhook-endpoints"], () =>
    liveApi.webhookEndpoints({ per_page: 50 }),
  );
  const deliveries = useLiveQuery(["webhook-deliveries"], () =>
    liveApi.webhookDeliveries({ per_page: 20 }),
  );

  const refresh = (what: string) =>
    void queryClient.invalidateQueries({ queryKey: ["live", what] });

  const run = async (id: string, work: () => Promise<void>) => {
    setBusy(id);
    try {
      await work();
    } catch (err) {
      toast.error(errorText(err, "That didn't work. Try again."));
    } finally {
      setBusy(null);
    }
  };

  const keyColumns: LiveColumn<LiveApiKey>[] = [
    {
      key: "label",
      header: "Name",
      cell: (k) => <span className="font-medium text-lv-text">{k.label}</span>,
    },
    {
      key: "prefix",
      header: "Key",
      cell: (k) => <span className="font-mono text-[12px]">{k.prefix}</span>,
    },
    {
      key: "env",
      header: "Mode",
      cell: (k) => (
        <StatusBadge
          status={k.env === "live" ? "active" : "pending"}
          label={k.env === "live" ? "Live" : "Test"}
        />
      ),
    },
    { key: "status", header: "Status", cell: (k) => <StatusBadge status={k.status} />, wide: true },
    {
      key: "used",
      header: "Last used",
      cell: (k) => <span className="text-lv-muted">{k.lastUsed}</span>,
      wide: true,
    },
    {
      key: "actions",
      header: "",
      align: "right",
      cell: (k) =>
        k.status === "active" ? (
          <span className="inline-flex gap-[4px]">
            <LiveButton
              size="sm"
              busy={busy === `rotate-${k.id}`}
              onClick={() =>
                void run(`rotate-${k.id}`, async () => {
                  const res = await liveApi.rotateApiKey(k.id);
                  refresh("api-keys");
                  setSecret({ label: res.data.label, value: res.secret });
                })
              }
            >
              Roll
            </LiveButton>
            <LiveButton
              size="sm"
              variant="ghost"
              className="text-lv-red"
              busy={busy === `revoke-${k.id}`}
              onClick={() =>
                void run(`revoke-${k.id}`, async () => {
                  await liveApi.revokeApiKey(k.id);
                  refresh("api-keys");
                  toast.success(`${k.label} revoked`);
                })
              }
            >
              Revoke
            </LiveButton>
          </span>
        ) : null,
    },
  ];

  const endpointColumns: LiveColumn<LiveWebhookEndpoint>[] = [
    {
      key: "url",
      header: "URL",
      cell: (e) => (
        <span className="block max-w-[360px] truncate font-mono text-[12px]">{e.url}</span>
      ),
    },
    { key: "status", header: "Status", cell: (e) => <StatusBadge status={e.status} /> },
    {
      key: "created",
      header: "Added",
      cell: (e) => (
        <span className="text-lv-muted">{e.created_at ? shortDate(e.created_at) : "—"}</span>
      ),
      wide: true,
    },
    {
      key: "test",
      header: "",
      align: "right",
      cell: (e) => (
        <LiveButton
          size="sm"
          icon={Send}
          busy={busy === `test-${e.id}`}
          onClick={() =>
            void run(`test-${e.id}`, async () => {
              await liveApi.testWebhookEndpoint(e.id);
              refresh("webhook-deliveries");
              toast.success("Test event queued");
            })
          }
        >
          Send test
        </LiveButton>
      ),
    },
  ];

  const deliveryColumns: LiveColumn<LiveWebhookDelivery>[] = [
    {
      key: "event",
      header: "Event",
      cell: (d) => <span className="font-mono text-[12px] text-lv-text">{d.event}</span>,
    },
    { key: "status", header: "Status", cell: (d) => <StatusBadge status={d.status} /> },
    {
      key: "code",
      header: "Response",
      cell: (d) => <span className="numeric">{d.code ?? "—"}</span>,
      wide: true,
    },
    {
      key: "attempts",
      header: "Attempts",
      align: "right",
      cell: (d) => <span className="numeric">{d.attempts}</span>,
      wide: true,
    },
    {
      key: "at",
      header: "Time",
      align: "right",
      cell: (d) => <span className="text-lv-muted">{d.at ?? "—"}</span>,
    },
    {
      key: "replay",
      header: "",
      align: "right",
      cell: (d) => (
        <LiveButton
          size="sm"
          variant="ghost"
          icon={RefreshCw}
          aria-label={`Resend ${d.event}`}
          busy={busy === `replay-${d.id}`}
          onClick={() =>
            void run(`replay-${d.id}`, async () => {
              await liveApi.replayWebhook(d.id);
              refresh("webhook-deliveries");
              toast.success("Event resent");
            })
          }
        />
      ),
    },
  ];

  return (
    <LivePage
      title="Developers"
      description="Keys and webhooks for connecting your website or app to TrioPay."
      actions={
        <Link to="/docs" className={liveButtonClass("secondary")}>
          <BookOpen size={16} strokeWidth={1.8} aria-hidden /> API docs
        </Link>
      }
    >
      <div className="flex flex-col gap-[16px] p-[16px] sm:p-[20px]">
        <Block
          title="API keys"
          description="Secret keys authenticate your server. Use test keys while building, live keys in production."
          action={
            <LiveButton variant="primary" icon={Plus} onClick={() => setCreatingKey(true)}>
              Create key
            </LiveButton>
          }
        >
          <LiveTable
            columns={keyColumns}
            rows={keys.data?.data}
            rowKey={(k) => k.id}
            loading={keys.isLoading}
            error={keys.error}
            onRetry={() => void keys.refetch()}
            empty={
              <EmptyNote compact title="No API keys">
                Create a key to start accepting payments from your own checkout.
              </EmptyNote>
            }
          />
        </Block>

        <Block
          title="Webhooks"
          description="We POST an event to these URLs when a payment succeeds or fails."
          action={
            <LiveButton icon={Plus} onClick={() => setAddingHook(true)}>
              Add endpoint
            </LiveButton>
          }
        >
          <LiveTable
            columns={endpointColumns}
            rows={endpoints.data?.data}
            rowKey={(e) => String(e.id)}
            loading={endpoints.isLoading}
            error={endpoints.error}
            onRetry={() => void endpoints.refetch()}
            empty={
              <EmptyNote compact title="No webhook endpoints">
                Add one so your system hears about payments without polling.
              </EmptyNote>
            }
          />
        </Block>

        <Block
          title="Recent webhook deliveries"
          description="The last events we sent, and how your server answered."
        >
          <LiveTable
            columns={deliveryColumns}
            rows={deliveries.data?.data}
            rowKey={(d) => d.id}
            loading={deliveries.isLoading}
            error={deliveries.error}
            onRetry={() => void deliveries.refetch()}
            empty={
              <EmptyNote compact title="No webhook events">
                Events appear here once we send one to your endpoint.
              </EmptyNote>
            }
          />
        </Block>
      </div>

      <FormDialog
        open={creatingKey}
        onOpenChange={setCreatingKey}
        title="Create API key"
        fields={[
          { id: "label", label: "Name", placeholder: "Website checkout" },
          {
            id: "env",
            label: "Mode",
            type: "select",
            options: [
              { value: "live", label: "Live — real money" },
              { value: "test", label: "Test — no money moves" },
            ],
          },
        ]}
        initial={{ env: mode }}
        submitLabel="Create key"
        onSubmit={async (v) => {
          const res = await liveApi.createApiKey({
            label: (v["label"] ?? "").trim(),
            env: v["env"] === "test" ? "test" : "live",
          });
          refresh("api-keys");
          setSecret({ label: res.data.label, value: res.secret });
        }}
      />

      <FormDialog
        open={addingHook}
        onOpenChange={setAddingHook}
        title="Add webhook endpoint"
        fields={[
          {
            id: "url",
            label: "Endpoint URL",
            type: "url",
            placeholder: "https://yourbusiness.co.ke/webhooks/triopay",
            hint: "Must be reachable over HTTPS from the internet.",
          },
        ]}
        submitLabel="Add endpoint"
        onSubmit={async (v) => {
          await liveApi.createWebhookEndpoint({ url: (v["url"] ?? "").trim() });
          refresh("webhook-endpoints");
          toast.success("Endpoint added");
        }}
      />

      <Dialog open={secret !== null} onOpenChange={(o) => !o && setSecret(null)}>
        <DialogContent className="gap-[16px] rounded-[12px] border-lv-line p-[24px] sm:max-w-[500px]">
          <DialogHeader className="text-left">
            <DialogTitle className="text-[17px] font-semibold text-lv-text">
              Copy your secret key
            </DialogTitle>
            <DialogDescription className="text-[13px] text-lv-muted">
              {secret?.label}
            </DialogDescription>
          </DialogHeader>
          <p className="flex gap-[8px] rounded-[10px] bg-lv-amber-soft px-[12px] py-[10px] text-[13px] leading-[19px] text-lv-amber">
            <TriangleAlert size={16} className="mt-[2px] shrink-0" aria-hidden />
            This is the only time the full key is shown. Store it on your server; never put it in a
            website or mobile app.
          </p>
          <div className="flex items-center gap-[8px] rounded-[10px] border border-lv-line bg-lv-soft px-[12px] py-[10px]">
            <code className="min-w-0 flex-1 break-all font-mono text-[13px] text-lv-text">
              {secret?.value}
            </code>
            <LiveButton
              size="sm"
              icon={Copy}
              onClick={() => secret && void copyText(secret.value, "Secret key copied")}
            >
              Copy
            </LiveButton>
          </div>
          <div className="flex justify-end">
            <LiveButton variant="primary" onClick={() => setSecret(null)}>
              I&apos;ve stored it
            </LiveButton>
          </div>
        </DialogContent>
      </Dialog>
    </LivePage>
  );
}
