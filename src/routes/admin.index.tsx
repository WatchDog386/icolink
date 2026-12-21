import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeftRight, Coins, Wallet, Trophy } from "lucide-react";
import {
  AdminPageFrame,
  kes,
  Pill,
  RailFigure,
  RailSection,
  tdCls,
  thCls,
} from "@/components/app/admin/AdminUi";
import { ColorStat } from "@/components/app/ColorStat";
import { adminApi, type AdminOverview } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { readOperatorPrefs } from "@/lib/operator-prefs";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/")({
  component: AdminOverviewPage,
});

/** Gold, silver and bronze for the top three merchants. */
const RANK_STYLES = [
  "bg-[#ffd66b]/30 text-[#7a5c00]",
  "bg-[#dfe3e9] text-[#5b6470]",
  "bg-[#f0c8a0]/40 text-[#8a4b00]",
];

/** Settled volume per day, drawn straight from the API series. */
function VolumeChart({ series }: { series: AdminOverview["volume_series"] }) {
  if (series.length === 0) {
    return <p className="py-[40px] text-center text-[14px] text-dash-muted">No payments yet.</p>;
  }
  const max = Math.max(...series.map((d) => d.volume), 1);
  return (
    <div className="flex h-[180px] items-end gap-[3px]">
      {series.map((d) => (
        <div key={d.day} className="group relative flex-1" title={`${d.day}: KES ${kes(d.volume)}`}>
          <div
            className="w-full rounded-t-[2px] bg-dash-action/85 transition-colors group-hover:bg-dash-action"
            style={{ height: `${Math.max((d.volume / max) * 170, 2)}px` }}
          />
        </div>
      ))}
    </div>
  );
}

function AdminOverviewPage() {
  const { user } = useAuth();
  // The window chosen in Settings. Read once: the console renders in the browser only.
  const [days] = useState(() => Number(readOperatorPrefs().defaultWindow));
  const { data, isLoading, error } = useQuery({
    queryKey: ["admin", "overview", days],
    queryFn: () => adminApi.overview(days),
  });

  const firstName = user?.name?.split(" ")[0] ?? "";
  const title = firstName ? `Welcome back, ${firstName}` : "Welcome back";

  if (isLoading) {
    return (
      <AdminPageFrame title={title}>
        <p className="mt-[14px] text-[15px] text-dash-muted">Loading platform figures…</p>
      </AdminPageFrame>
    );
  }

  if (error || !data) {
    return (
      <AdminPageFrame title={title}>
        <p className="mt-[14px] text-[15px] text-dash-red">
          Could not load the platform overview. Check the API is reachable.
        </p>
      </AdminPageFrame>
    );
  }

  const providers = Object.entries(data.provider_split);
  const providerTotal = providers.reduce((sum, [, n]) => sum + n, 0) || 1;
  const maxMerchantVolume = Math.max(...data.top_merchants.map((m) => m.volume), 1);

  // The rail carries the standing counts; the main column carries the money.
  const rail = (
    <>
      <RailSection label="Businesses">
        <RailFigure
          value={String(data.merchants.total)}
          hint={`${data.merchants.active} active · ${data.merchants.suspended} suspended`}
        />
        {data.merchants.pending > 0 ? (
          <Link
            to="/admin/merchants"
            search={{ status: "pending" }}
            className="mt-[14px] inline-block rounded-[5px] bg-dash-amber/15 px-[12px] py-[7px] text-[13px] font-semibold text-dash-amber transition-colors hover:bg-dash-amber/25"
          >
            {data.merchants.pending} awaiting review →
          </Link>
        ) : (
          <p className="mt-[12px] text-[13px] text-dash-muted">Nothing awaiting review</p>
        )}
      </RailSection>

      <RailSection label="Pending payouts">
        <RailFigure value={`KES ${kes(data.payouts_pending)}`} hint="Awaiting settlement" />
      </RailSection>

      <RailSection label="Channels">
        {providers.length === 0 ? (
          <p className="mt-[12px] text-[13px] text-dash-muted">No payments yet.</p>
        ) : (
          <ul className="mt-[14px] space-y-[12px] text-left">
            {providers.map(([name, count]) => (
              <li key={name}>
                <div className="flex items-center justify-between text-[14px]">
                  <span className="capitalize text-dash-text">{name}</span>
                  <span className="numeric text-dash-muted">{count}</span>
                </div>
                <div className="mt-[6px] h-[5px] rounded-full bg-dash-row">
                  <div
                    className="h-full rounded-full bg-dash-action"
                    style={{ width: `${(count / providerTotal) * 100}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </RailSection>

      <RailSection label="People">
        <RailFigure
          value={String(data.users.total)}
          hint={`${data.users.platform_admins} operators · ${data.users.with_two_factor} with 2FA`}
        />
        <Link
          to="/admin/users"
          className="mt-[12px] inline-block text-[13px] font-semibold text-dash-action hover:underline"
        >
          Manage users →
        </Link>
      </RailSection>
    </>
  );

  return (
    <AdminPageFrame
      title={title}
      lead={`Every business on the ICOLINK platform, over the last ${data.window_days} days.`}
      rail={rail}
    >
      <div
        data-admin-tour="overview-stats"
        className="mt-[22px] grid gap-[14px] sm:grid-cols-2 xl:grid-cols-3"
      >
        <ColorStat
          tone="blue"
          icon={Wallet}
          label="Bill collections"
          value={`KES ${kes(data.volume)}`}
          hint="Settled across all businesses"
          link={{ to: "/admin/transactions" }}
        />
        <ColorStat
          tone="green"
          icon={Coins}
          label="Platform fees"
          value={`KES ${kes(data.fees)}`}
          hint="ICOLINK revenue"
          link={{ to: "/admin/transactions" }}
        />
        <ColorStat
          tone="yellow"
          icon={ArrowLeftRight}
          label="Bill payments"
          value={data.transactions.toLocaleString("en-KE")}
          hint={`${data.success_rate}% succeeded`}
          link={{ to: "/admin/transactions" }}
        />
      </div>

      <section
        data-admin-tour="volume-chart"
        className="mt-[14px] rounded-[8px] border border-dash-line bg-white p-[20px]"
      >
        <h2 className="text-[15px] font-semibold text-dash-text">Daily settled bill volume</h2>
        <div className="mt-[18px]">
          <VolumeChart series={data.volume_series} />
        </div>
      </section>

      <section
        data-admin-tour="busiest-merchants"
        className="mt-[14px] overflow-hidden rounded-[12px] border border-dash-line bg-white shadow-[0_12px_40px_rgb(1_27_51/0.10)]"
      >
        <div className="flex items-center justify-between gap-[12px] border-b border-dash-line px-[20px] py-[16px]">
          <h2 className="flex items-center gap-[8px] text-[15px] font-semibold text-dash-text">
            <Trophy size={16} className="text-dash-amber" aria-hidden />
            Busiest businesses
          </h2>
          <span className="numeric rounded-full bg-dash-row px-[10px] py-[3px] text-[12px] font-semibold text-dash-muted">
            {data.top_merchants.length} businesses
          </span>
        </div>
        {data.top_merchants.length === 0 ? (
          <p className="px-[20px] py-[26px] text-[14px] text-dash-muted">
            No settled bill payments in this window.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-[14px]">
              <thead className="bg-dash-row/50">
                <tr>
                  <th className={cn(thCls, "w-[52px]")}>#</th>
                  <th className={thCls}>Business</th>
                  <th className={thCls}>Status</th>
                  <th className={cn(thCls, "text-right")}>Bill payments</th>
                  <th className={cn(thCls, "text-right")}>Volume</th>
                  <th className={cn(thCls, "text-right")}>Fees</th>
                </tr>
              </thead>
              <tbody>
                {data.top_merchants.map((m, i) => (
                  <tr
                    key={m.public_id}
                    className="transition-colors last:[&>td]:border-b-0 hover:bg-dash-row/40"
                  >
                    <td className={tdCls}>
                      <span
                        className={cn(
                          "numeric grid size-[26px] place-items-center rounded-full text-[12px] font-semibold",
                          RANK_STYLES[i] ?? "bg-dash-row text-dash-muted",
                        )}
                      >
                        {i + 1}
                      </span>
                    </td>
                    <td className={tdCls}>
                      <Link
                        to="/admin/merchants/$id"
                        params={{ id: m.public_id }}
                        className="block font-medium text-dash-action hover:underline"
                      >
                        {m.trading_name}
                      </Link>
                      <span className="numeric block text-[12px] text-dash-muted">
                        {m.public_id}
                      </span>
                    </td>
                    <td className={tdCls}>
                      <Pill value={m.status} />
                    </td>
                    <td className={cn(tdCls, "numeric text-right text-dash-text")}>{m.count}</td>
                    <td className={cn(tdCls, "numeric text-right")}>
                      <span className="block text-dash-text">{kes(m.volume)}</span>
                      <span className="ml-auto mt-[6px] block h-[4px] w-[110px] rounded-full bg-dash-row">
                        <span
                          className="block h-full rounded-full bg-dash-action"
                          style={{ width: `${(m.volume / maxMerchantVolume) * 100}%` }}
                        />
                      </span>
                    </td>
                    <td className={cn(tdCls, "numeric text-right font-semibold text-dash-action")}>
                      {kes(m.fees)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </AdminPageFrame>
  );
}
