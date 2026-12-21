import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import {
  ArrowLeftRight,
  ArrowRight,
  Briefcase,
  Coins,
  FileText,
  Newspaper,
  Receipt,
  Trophy,
  Wallet,
} from "lucide-react";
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
import { StatusText } from "@/components/app/StatusPill";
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

/** Monthly invoiced vs collected totals, drawn from the API series. */
function BillingChart({ series }: { series: AdminOverview["billing_series"] }) {
  if (series.length === 0) {
    return (
      <p className="py-[40px] text-center text-[14px] text-dash-muted">No billing activity yet.</p>
    );
  }
  const max = Math.max(...series.flatMap((s) => [s.invoiced, s.collected]), 1);
  return (
    <div>
      <div className="flex items-center gap-[16px] text-[12px] text-dash-muted">
        <span className="flex items-center gap-[6px]">
          <span className="size-[10px] rounded-[2px] bg-[#0d6efd]/75" />
          Invoiced
        </span>
        <span className="flex items-center gap-[6px]">
          <span className="size-[10px] rounded-[2px] bg-dash-action/85" />
          Collected
        </span>
      </div>
      <div className="mt-[16px] flex h-[180px] items-end gap-[10px]">
        {series.map((s) => (
          <div key={s.month} className="flex min-w-0 flex-1 flex-col items-center gap-[8px]">
            <div className="flex h-[140px] w-full items-end justify-center gap-[4px]">
              <div
                className="w-[42%] max-w-[22px] rounded-t-[2px] bg-[#0d6efd]/75"
                style={{ height: `${Math.max((s.invoiced / max) * 136, 2)}px` }}
                title={`${s.label} invoiced: KES ${kes(s.invoiced)}`}
              />
              <div
                className="w-[42%] max-w-[22px] rounded-t-[2px] bg-dash-action/85"
                style={{ height: `${Math.max((s.collected / max) * 136, 2)}px` }}
                title={`${s.label} collected: KES ${kes(s.collected)}`}
              />
            </div>
            <span className="w-full truncate text-center text-[11px] text-dash-muted">
              {s.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** A compact list card with a "View all" link to the full console page. */
function RecentPanel({
  title,
  href,
  isEmpty,
  empty,
  children,
}: {
  title: string;
  href: string;
  isEmpty: boolean;
  empty: string;
  children: ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-[8px] border border-dash-line bg-white">
      <div className="flex items-center justify-between gap-[12px] border-b border-dash-line px-[18px] py-[13px]">
        <h2 className="text-[14px] font-semibold text-dash-text">{title}</h2>
        <Link to={href} className="text-[12px] font-semibold text-dash-action hover:underline">
          View all →
        </Link>
      </div>
      {isEmpty ? (
        <p className="px-[18px] py-[24px] text-[13px] text-dash-muted">{empty}</p>
      ) : (
        <ul>{children}</ul>
      )}
    </section>
  );
}

const QUICK_ACTIONS = [
  {
    to: "/admin/invoices",
    title: "Invoices",
    hint: "Create, print and track customer invoices.",
    icon: FileText,
  },
  {
    to: "/admin/receipts",
    title: "Receipts",
    hint: "Record payments and issue receipts.",
    icon: Receipt,
  },
  {
    to: "/admin/blog",
    title: "Blog posts",
    hint: "Write and publish ICOLINK articles.",
    icon: Newspaper,
  },
  {
    to: "/admin/portfolio",
    title: "Portfolio",
    hint: "Add completed projects to the showcase.",
    icon: Briefcase,
  },
] as const;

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

      <div className="mt-[14px] grid gap-[14px] sm:grid-cols-2 xl:grid-cols-4">
        <ColorStat
          tone="yellow"
          icon={FileText}
          label="Outstanding invoices"
          value={`KES ${kes(data.billing.outstanding_amount)}`}
          hint={`${data.billing.outstanding_invoices} open invoices`}
          link={{ to: "/admin/invoices" }}
        />
        <ColorStat
          tone="green"
          icon={Receipt}
          label="Receipts collected"
          value={`KES ${kes(data.billing.receipts_total)}`}
          hint={`${data.billing.receipts} receipts recorded`}
          link={{ to: "/admin/receipts" }}
        />
        <ColorStat
          tone="blue"
          icon={Newspaper}
          label="Blog posts"
          value={data.content.blog_posts.toLocaleString("en-KE")}
          hint={`${data.content.published_blog_posts} published`}
          link={{ to: "/admin/blog" }}
        />
        <ColorStat
          tone="blue"
          icon={Briefcase}
          label="Portfolio items"
          value={data.content.portfolio_items.toLocaleString("en-KE")}
          hint={`${data.content.published_portfolio_items} published`}
          link={{ to: "/admin/portfolio" }}
        />
      </div>

      <section className="mt-[14px]">
        <div className="flex items-center justify-between gap-[12px]">
          <h2 className="text-[15px] font-semibold text-dash-text">Quick actions</h2>
          <span className="text-[12px] text-dash-muted">Billing &amp; content shortcuts</span>
        </div>
        <div className="mt-[10px] grid gap-[12px] sm:grid-cols-2 xl:grid-cols-4">
          {QUICK_ACTIONS.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.to}
                to={action.to}
                className="group flex items-start gap-[12px] rounded-[8px] border border-dash-line bg-white p-[14px] transition-colors hover:border-dash-action/40 hover:bg-dash-row/30"
              >
                <span className="grid size-[34px] shrink-0 place-items-center rounded-[6px] bg-dash-action/12 text-dash-action">
                  <Icon size={17} strokeWidth={2} aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-[8px] text-[14px] font-semibold text-dash-text">
                    {action.title}
                    <ArrowRight
                      size={14}
                      aria-hidden
                      className="shrink-0 text-dash-muted transition-transform group-hover:translate-x-[2px] group-hover:text-dash-action"
                    />
                  </span>
                  <span className="mt-[2px] block text-[12px] leading-[1.45] text-dash-muted">
                    {action.hint}
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <div className="mt-[14px] grid gap-[14px] xl:grid-cols-2">
        <section
          data-admin-tour="volume-chart"
          className="rounded-[8px] border border-dash-line bg-white p-[20px]"
        >
          <h2 className="text-[15px] font-semibold text-dash-text">Daily settled bill volume</h2>
          <div className="mt-[18px]">
            <VolumeChart series={data.volume_series} />
          </div>
        </section>

        <section
          data-admin-tour="billing-chart"
          className="rounded-[8px] border border-dash-line bg-white p-[20px]"
        >
          <h2 className="text-[15px] font-semibold text-dash-text">Invoicing &amp; collections</h2>
          <p className="mt-[2px] text-[12px] text-dash-muted">Last 6 months</p>
          <div className="mt-[18px]">
            <BillingChart series={data.billing_series} />
          </div>
        </section>
      </div>

      <section className="mt-[14px] grid gap-[14px] xl:grid-cols-2">
        <RecentPanel
          title="Recent invoices"
          href="/admin/invoices"
          isEmpty={data.recent_invoices.length === 0}
          empty="No invoices created yet."
        >
          {data.recent_invoices.map((invoice) => (
            <li
              key={invoice.id}
              className="flex items-center justify-between gap-[12px] border-b border-dash-line/70 px-[18px] py-[11px] last:border-b-0"
            >
              <div className="min-w-0">
                <Link
                  to="/admin/invoices"
                  className="numeric block truncate text-[13px] font-medium text-dash-text hover:text-dash-action"
                >
                  {invoice.invoice_number}
                </Link>
                <span className="block truncate text-[12px] text-dash-muted">
                  {invoice.customer_name}
                </span>
              </div>
              <div className="shrink-0 text-right">
                <span className="numeric block text-[13px] font-medium text-dash-text">
                  KES {kes(invoice.total_amount)}
                </span>
                <StatusText status={invoice.status.toUpperCase()} />
              </div>
            </li>
          ))}
        </RecentPanel>

        <RecentPanel
          title="Recent receipts"
          href="/admin/receipts"
          isEmpty={data.recent_receipts.length === 0}
          empty="No receipts recorded yet."
        >
          {data.recent_receipts.map((receipt) => (
            <li
              key={receipt.id}
              className="flex items-center justify-between gap-[12px] border-b border-dash-line/70 px-[18px] py-[11px] last:border-b-0"
            >
              <div className="min-w-0">
                <Link
                  to="/admin/receipts"
                  className="numeric block truncate text-[13px] font-medium text-dash-text hover:text-dash-action"
                >
                  {receipt.receipt_number}
                </Link>
                <span className="block truncate text-[12px] text-dash-muted">
                  {receipt.customer_name}
                </span>
              </div>
              <div className="shrink-0 text-right">
                <span className="numeric block text-[13px] font-medium text-dash-text">
                  KES {kes(receipt.total)}
                </span>
                <StatusText status={receipt.status.toUpperCase()} />
              </div>
            </li>
          ))}
        </RecentPanel>

        <RecentPanel
          title="Recent blog posts"
          href="/admin/blog"
          isEmpty={data.recent_blog_posts.length === 0}
          empty="No blog posts written yet."
        >
          {data.recent_blog_posts.map((post) => (
            <li
              key={post.id}
              className="flex items-center justify-between gap-[12px] border-b border-dash-line/70 px-[18px] py-[11px] last:border-b-0"
            >
              <div className="min-w-0">
                <Link
                  to="/admin/blog"
                  className="block truncate text-[13px] font-medium text-dash-text hover:text-dash-action"
                >
                  {post.title}
                </Link>
                <span className="block truncate text-[12px] text-dash-muted">{post.category}</span>
              </div>
              <StatusText status={post.status.toUpperCase()} />
            </li>
          ))}
        </RecentPanel>

        <RecentPanel
          title="Recent portfolio items"
          href="/admin/portfolio"
          isEmpty={data.recent_portfolio_items.length === 0}
          empty="No portfolio items added yet."
        >
          {data.recent_portfolio_items.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-[12px] border-b border-dash-line/70 px-[18px] py-[11px] last:border-b-0"
            >
              <div className="min-w-0">
                <Link
                  to="/admin/portfolio"
                  className="block truncate text-[13px] font-medium text-dash-text hover:text-dash-action"
                >
                  {item.title}
                </Link>
                <span className="block truncate text-[12px] text-dash-muted">{item.category}</span>
              </div>
              <StatusText status={item.status.toUpperCase()} />
            </li>
          ))}
        </RecentPanel>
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
