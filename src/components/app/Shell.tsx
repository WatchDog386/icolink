import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import {
  Activity,
  BadgeCheck,
  BarChart3,
  Bell,
  Code2,
  CreditCard,
  FileText,
  Gauge,
  Link2,
  ListChecks,
  Menu,
  Receipt,
  RefreshCcw,
  Scale,
  Search,
  Settings,
  ShieldCheck,
  Store,
  Users,
  Wallet,
  Webhook,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { CommandPalette, openPalette } from "@/components/app/CommandPalette";
import { EnvBanner, EnvProvider, EnvToggle, useEnvMode } from "@/components/app/EnvMode";
import { LogoMark } from "@/components/app/Logo";

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

export const merchantNav: NavGroup[] = [
  {
    label: "Money",
    items: [
      { to: "/dashboard", label: "Overview", icon: Gauge },
      { to: "/dashboard/transactions", label: "Transactions", icon: Activity },
      { to: "/dashboard/payments", label: "Payments", icon: CreditCard },
      { to: "/dashboard/refunds", label: "Refunds", icon: RefreshCcw },
      { to: "/dashboard/payouts", label: "Payouts", icon: Wallet },
      { to: "/dashboard/settlements", label: "Settlements", icon: Scale },
    ],
  },
  {
    label: "Grow",
    items: [
      { to: "/dashboard/payment-links", label: "Payment links", icon: Link2 },
      { to: "/dashboard/customers", label: "Customers", icon: Users },
      { to: "/dashboard/reports", label: "Reports", icon: BarChart3 },
    ],
  },
  {
    label: "Build",
    items: [
      { to: "/dashboard/developers", label: "API keys", icon: Code2 },
      { to: "/dashboard/webhooks", label: "Webhooks", icon: Webhook },
      { to: "/dashboard/settings", label: "Settings", icon: Settings },
      { to: "/dashboard/team", label: "Team", icon: BadgeCheck },
    ],
  },
];

export const adminNav: NavGroup[] = [
  {
    label: "Operations",
    items: [
      { to: "/admin", label: "Control room", icon: Gauge },
      { to: "/admin/merchants", label: "Merchants", icon: Store },
      { to: "/admin/kyc", label: "KYC queue", icon: ShieldCheck },
      { to: "/admin/transactions", label: "Transactions", icon: Receipt },
      { to: "/admin/payouts", label: "Payouts", icon: Wallet },
    ],
  },
  {
    label: "Assurance",
    items: [
      { to: "/admin/reconciliation", label: "Reconciliation", icon: ListChecks },
      { to: "/admin/audit-logs", label: "Audit logs", icon: FileText },
    ],
  },
];

function NavLinks({ groups, onNavigate }: { groups: NavGroup[]; onNavigate?: () => void }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <nav className="flex-1 space-y-7 overflow-y-auto px-3 py-5">
      {groups.map((group) => (
        <div key={group.label}>
          <p className="px-3 pb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#8a9bb0]">
            {group.label}
          </p>
          <ul className="space-y-1">
            {group.items.map((item) => {
              const active =
                item.to === "/dashboard" || item.to === "/admin"
                  ? pathname === item.to
                  : pathname.startsWith(item.to);
              return (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    onClick={onNavigate}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2 text-[14px] transition-all",
                      active
                        ? "bg-[#e9fdf3] font-bold text-[#065f40]"
                        : "font-medium text-[#3c4d64] hover:bg-[#f1f5f9] hover:text-[#011b33]",
                    )}
                  >
                    <item.icon
                      className={cn("size-[18px]", active ? "text-[#00b87a]" : "text-[#8a9bb0]")}
                      aria-hidden
                    />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function Brand({ scope }: { scope: string }) {
  return (
    <div className="flex items-center gap-2.5 border-b border-[#eef2f7] px-5 py-4">
      <LogoMark />
      <div className="leading-tight">
        <p className="font-display text-[15px] font-extrabold tracking-tight text-[#011b33]">
          PesaFlow
        </p>
        <p className="text-[11.5px] font-medium text-[#8a9bb0]">{scope}</p>
      </div>
    </div>
  );
}

export function Shell({
  groups,
  scope,
  environment = "Sandbox",
  account,
}: {
  groups: NavGroup[];
  scope: string;
  environment?: string;
  account: string;
}) {
  return (
    <EnvProvider>
      <ShellInner groups={groups} scope={scope} environment={environment} account={account} />
    </EnvProvider>
  );
}

function ShellInner({
  groups,
  scope,
  environment,
  account,
}: {
  groups: NavGroup[];
  scope: string;
  environment: string;
  account: string;
}) {
  const [open, setOpen] = useState(false);
  const { mode } = useEnvMode();
  const testMode = mode === "test";

  return (
    <div className="flex min-h-screen bg-[#f4f6fa]">
      <CommandPalette />
      <aside className="hidden w-[248px] shrink-0 flex-col border-r border-[#e3e9f1] bg-white lg:flex">
        <Brand scope={scope} />
        <NavLinks groups={groups} />
        <div className="space-y-3 border-t border-[#eef2f7] px-4 py-4">
          <EnvToggle />
          <div className="rounded-lg bg-[#f8fafc] px-3.5 py-3 text-[12px] leading-relaxed text-[#5b6b82]">
            <span className="font-bold text-[#011b33]">Need live keys?</span>
            <br />
            Complete KYC to go live in one review.
          </div>
        </div>
      </aside>

      {open ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            aria-label="Close navigation"
            className="absolute inset-0 bg-[#011b33]/40"
            onClick={() => setOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 flex w-64 flex-col bg-white shadow-2xl">
            <Brand scope={scope} />
            <NavLinks groups={groups} onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-[#e3e9f1] bg-white/95 backdrop-blur">
          <div className="flex items-center gap-3 px-4 py-3 lg:px-8">
            <button
              className="grid size-10 place-items-center rounded-lg border border-[#e3e9f1] lg:hidden"
              onClick={() => setOpen(true)}
              aria-label="Open navigation"
            >
              <Menu className="size-4" />
            </button>

            <div className="relative hidden min-w-0 flex-1 items-center md:flex">
              <button
                onClick={openPalette}
                className="flex h-10 w-full max-w-md items-center gap-2.5 rounded-lg border border-transparent bg-[#eef2f7] pl-3.5 pr-3 text-left text-[14px] text-[#8a9bb0] transition-all hover:border-[#dbe2ec] hover:bg-white"
              >
                <Search className="size-4" />
                <span className="flex-1">Search payments, customers, pages…</span>
                <kbd className="numeric rounded border border-[#e3e9f1] bg-white px-1.5 py-0.5 text-[10px] font-bold">
                  ⌘K
                </kbd>
              </button>
            </div>

            <div className="ml-auto flex items-center gap-2.5">
              <span
                className={cn(
                  "hidden rounded-full border px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide sm:inline",
                  testMode
                    ? "border-[#f5dfa8] bg-[#fef6e0] text-[#8a6100]"
                    : "border-[#bfe9d4] bg-[#e6f9f0] text-[#0a7a55]",
                )}
              >
                {testMode ? "Test mode" : environment}
              </span>
              <button
                className="relative grid size-10 place-items-center rounded-lg border border-[#e3e9f1] text-[#3c4d64] transition-colors hover:bg-[#f8fafc]"
                aria-label="Notifications"
              >
                <Bell className="size-[18px]" />
                <span className="absolute right-2.5 top-2.5 size-2 rounded-full border-2 border-white bg-[#00b87a]" />
              </button>
              <div className="flex items-center gap-2.5 rounded-lg border border-[#e3e9f1] py-1.5 pl-1.5 pr-3">
                <div className="grid size-7 place-items-center rounded-md bg-[#011b33] text-[11px] font-bold text-white">
                  {account.slice(0, 2).toUpperCase()}
                </div>
                <span className="hidden text-[13.5px] font-bold text-[#011b33] sm:inline">
                  {account}
                </span>
              </div>
            </div>
          </div>
        </header>
        <EnvBanner />

        <main className="mx-auto w-full max-w-7xl flex-1 space-y-5 px-4 py-6 lg:px-8 lg:py-7">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
