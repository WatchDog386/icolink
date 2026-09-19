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
    <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
      {groups.map((group) => (
        <div key={group.label}>
          <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-sidebar-foreground/45">
            {group.label}
          </p>
          <ul className="space-y-0.5">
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
                      "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                      active
                        ? "bg-sidebar-accent font-semibold text-sidebar-accent-foreground"
                        : "text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
                    )}
                  >
                    <item.icon
                      className={cn("size-4", active ? "text-sidebar-primary" : "opacity-70")}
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
    <div className="flex items-center gap-3 border-b border-sidebar-border px-5 py-4">
      <div className="grid size-9 place-items-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
        <span className="font-display text-sm font-bold">PF</span>
      </div>
      <div className="leading-tight">
        <p className="font-display text-sm font-semibold text-sidebar-accent-foreground">PesaFlow</p>
        <p className="text-[11px] text-sidebar-foreground/60">{scope}</p>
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
  const [open, setOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="ink-panel hidden w-64 shrink-0 flex-col border-r border-sidebar-border lg:flex">
        <Brand scope={scope} />
        <NavLinks groups={groups} />
        <div className="border-t border-sidebar-border px-5 py-4 text-[11px] text-sidebar-foreground/60">
          API v1 · KES only · Nairobi
        </div>
      </aside>

      {open ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            aria-label="Close navigation"
            className="absolute inset-0 bg-foreground/40"
            onClick={() => setOpen(false)}
          />
          <aside className="ink-panel absolute inset-y-0 left-0 flex w-64 flex-col">
            <Brand scope={scope} />
            <NavLinks groups={groups} onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-border bg-background/85 px-4 py-3 backdrop-blur lg:px-8">
          <button
            className="grid size-9 place-items-center rounded-lg border border-border lg:hidden"
            onClick={() => setOpen(true)}
            aria-label="Open navigation"
          >
            <Menu className="size-4" />
          </button>

          <div className="relative hidden min-w-0 flex-1 items-center md:flex">
            <Search className="pointer-events-none absolute left-3 size-4 text-muted-foreground" />
            <input
              className="h-9 w-full max-w-md rounded-lg border border-input bg-card pl-9 pr-3 text-sm outline-none transition-shadow placeholder:text-muted-foreground focus:ring-2 focus:ring-ring/40"
              placeholder="Search reference, payment id, customer…"
            />
          </div>

          <div className="ml-auto flex items-center gap-2">
            <span className="hidden rounded-full border border-warning/40 bg-warning/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-warning-foreground sm:inline">
              {environment}
            </span>
            <button className="grid size-9 place-items-center rounded-lg border border-border" aria-label="Notifications">
              <Bell className="size-4" />
            </button>
            <div className="flex items-center gap-2 rounded-lg border border-border px-2 py-1.5">
              <div className="grid size-6 place-items-center rounded-md bg-primary text-[10px] font-bold text-primary-foreground">
                {account.slice(0, 2).toUpperCase()}
              </div>
              <span className="hidden text-xs font-medium sm:inline">{account}</span>
            </div>
          </div>
        </header>

        <main className="flex-1 space-y-6 px-4 py-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
