import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  AdminPageHeader,
  FilterChips,
  Pill,
  tdCls,
  thCls,
  when,
} from "@/components/app/admin/AdminUi";
import { adminApi } from "@/lib/api";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/health")({
  component: AdminHealthPage,
});

const WINDOWS = [
  { value: "24", label: "Last 24 hours" },
  { value: "168", label: "Last 7 days" },
  { value: "720", label: "Last 30 days" },
];

/** Below this, a rail is worth looking at rather than ignoring. */
const HEALTHY_RATE = 90;

function AdminHealthPage() {
  const [hours, setHours] = useState("24");

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin", "health", hours],
    queryFn: () => adminApi.health(Number(hours)),
  });

  const webhookTotal = data
    ? data.webhooks.delivered + data.webhooks.failed + data.webhooks.queued
    : 0;

  return (
    <div className="mx-auto max-w-[1280px] px-[16px] py-[26px] sm:px-[26px]">
      <AdminPageHeader
        title="System health"
        lead="Whether the rails are working, and what is stuck."
      />

      <div className="mt-[20px]">
        <FilterChips options={WINDOWS} value={hours} onChange={setHours} />
      </div>

      {isLoading ? (
        <p className="mt-[20px] text-[15px] text-dash-muted">Loading…</p>
      ) : error || !data ? (
        <p className="mt-[20px] text-[15px] text-dash-red">
          Could not load health figures. Check the API is reachable.
        </p>
      ) : (
        <>
          <section className="mt-[16px] rounded-[8px] border border-dash-line bg-white">
            <h2 className="border-b border-dash-line px-[20px] py-[16px] text-[15px] font-semibold text-dash-text">
              Payment rails
            </h2>
            {data.providers.length === 0 ? (
              <p className="px-[20px] py-[26px] text-[14px] text-dash-muted">
                No payment attempts in this window.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-[14px]">
                  <thead>
                    <tr>
                      <th className={thCls}>Channel</th>
                      <th className={cn(thCls, "text-right")}>Attempts</th>
                      <th className={cn(thCls, "text-right")}>Succeeded</th>
                      <th className={cn(thCls, "text-right")}>Failed</th>
                      <th className={cn(thCls, "text-right")}>Success rate</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.providers.map((p) => (
                      <tr key={p.provider}>
                        <td className={cn(tdCls, "font-medium capitalize text-dash-text")}>
                          {p.provider}
                        </td>
                        <td className={cn(tdCls, "numeric text-right text-dash-text")}>
                          {p.attempts}
                        </td>
                        <td className={cn(tdCls, "numeric text-right text-dash-text")}>
                          {p.succeeded}
                        </td>
                        <td className={cn(tdCls, "numeric text-right text-dash-text")}>
                          {p.failed}
                        </td>
                        <td
                          className={cn(
                            tdCls,
                            "numeric text-right font-semibold",
                            p.success_rate >= HEALTHY_RATE ? "text-dash-green" : "text-dash-red",
                          )}
                        >
                          {p.success_rate}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <div className="mt-[14px] grid gap-[14px] lg:grid-cols-[300px_1fr]">
            <section className="rounded-[8px] border border-dash-line bg-white p-[20px]">
              <h2 className="text-[15px] font-semibold text-dash-text">Webhooks</h2>
              {webhookTotal === 0 ? (
                <p className="mt-[12px] text-[14px] text-dash-muted">
                  Nothing sent in this window.
                </p>
              ) : (
                <dl className="mt-[14px] space-y-[10px] text-[14px]">
                  {(
                    [
                      ["Delivered", data.webhooks.delivered, "text-dash-green"],
                      ["Queued", data.webhooks.queued, "text-dash-amber"],
                      ["Failed", data.webhooks.failed, "text-dash-red"],
                    ] as const
                  ).map(([label, n, tone]) => (
                    <div key={label} className="flex items-center justify-between">
                      <dt className="text-dash-muted">{label}</dt>
                      <dd className={cn("numeric font-semibold", tone)}>{n}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </section>

            <section className="rounded-[8px] border border-dash-line bg-white">
              <h2 className="border-b border-dash-line px-[20px] py-[16px] text-[15px] font-semibold text-dash-text">
                Deliveries needing attention
              </h2>
              {data.recent_webhook_problems.length === 0 ? (
                <p className="px-[20px] py-[26px] text-[14px] text-dash-muted">
                  Nothing stuck. Every delivery has gone through.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-[14px]">
                    <thead>
                      <tr>
                        <th className={thCls}>Event</th>
                        <th className={thCls}>Merchant</th>
                        <th className={thCls}>Status</th>
                        <th className={cn(thCls, "text-right")}>Attempts</th>
                        <th className={cn(thCls, "text-right")}>Response</th>
                        <th className={thCls}>When</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.recent_webhook_problems.map((d) => (
                        <tr key={d.id}>
                          <td className={cn(tdCls, "numeric text-dash-text")}>{d.event}</td>
                          <td className={cn(tdCls, "text-dash-text")}>{d.merchant ?? "—"}</td>
                          <td className={tdCls}>
                            <Pill value={d.status} />
                          </td>
                          <td className={cn(tdCls, "numeric text-right text-dash-text")}>
                            {d.attempts}
                          </td>
                          <td className={cn(tdCls, "numeric text-right text-dash-muted")}>
                            {d.response_code ?? "—"}
                          </td>
                          <td className={cn(tdCls, "text-dash-muted")}>{when(d.created_at)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
