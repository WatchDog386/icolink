import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import {
  ArrowDownCircle,
  Bell,
  CheckCircle,
  ChevronDown,
  Code2,
  CreditCard,
  Eye,
  FileText,
  Flag,
  FolderOpen,
  HelpCircle,
  Home,
  Layers,
  LayoutTemplate,
  List,
  Menu,
  MonitorSmartphone,
  RefreshCw,
  RotateCcw,
  Search,
  Settings,
  ShoppingBag,
  ShoppingCart,
  Split,
  Store,
  User,
  Users,
  Webhook,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { CommandPalette, openPalette } from "@/components/app/CommandPalette";
import { EnvProvider, useEnvMode } from "@/components/app/EnvMode";

interface NavItem {
  to?: string;
  label: string;
  icon: LucideIcon;
}

interface NavGroup {
  label?: string;
  items: NavItem[];
}

/**
 * Reference look (Paystack-style payouts screenshot):
 * dark muted navy sidebar (#0b1329), gray-400 type, single cyan active
 * (#00c3f7 on #14223f), 16px icons inheriting text color — no rainbow tints,
 * no heavy display font, no high-contrast cards.
 */
export const merchantNav: NavGroup[] = [
  {
    items: [
      { to: "/dashboard/team", label: "Compliance", icon: CheckCircle },
      { to: "/dashboard", label: "Home", icon: Home },
    ],
  },
  {
    label: "Payments",
    items: [
      { to: "/dashboard/transactions", label: "Transactions", icon: CreditCard },
      { to: "/dashboard/customers", label: "Customers", icon: Users },
      { to: "/dashboard/refunds", label: "Refunds", icon: RotateCcw },
      { to: "/dashboard/payouts", label: "Payouts", icon: ArrowDownCircle },
      { to: "/dashboard/disputes", label: "Disputes", icon: Flag },
      { to: "/dashboard/settlements", label: "Transaction Splits", icon: Split },
      { to: "/dashboard/subaccounts", label: "Subaccounts", icon: FolderOpen },
      { to: "/dashboard/terminals", label: "Terminals", icon: MonitorSmartphone },
    ],
  },
  {
    label: "Recurring",
    items: [
      { to: "/dashboard/subscribers", label: "Subscribers", icon: RefreshCw },
      { to: "/dashboard/plans", label: "Plans", icon: Layers },
      { to: "/dashboard/subscriptions", label: "Subscriptions", icon: List },
    ],
  },
  {
    label: "Commerce",
    items: [
      { to: "/dashboard/payment-links", label: "Payment Pages", icon: LayoutTemplate },
      { to: "/dashboard/products", label: "Products", icon: ShoppingBag },
      { to: "/dashboard/storefronts", label: "Storefronts", icon: Store },
      { to: "/dashboard/payments", label: "Orders", icon: ShoppingCart },
      { to: "/dashboard/reports", label: "Invoices", icon: FileText },
    ],
  },
  {
    label: "Developers",
    items: [
      { to: "/dashboard/developers", label: "API keys", icon: Code2 },
      { to: "/dashboard/webhooks", label: "Webhooks", icon: Webhook },
    ],
  },
];

export const bottomNav: NavItem[] = [
  { label: "Audit Logs", icon: Eye },
  { to: "/dashboard/settings", label: "Settings", icon: Settings },
];

export const adminNav: NavGroup[] = [
  {
    label: "Operations",
    items: [
      { to: "/admin", label: "Control room", icon: Home },
      { to: "/admin/merchants", label: "Merchants", icon: Store },
      { to: "/admin/kyc", label: "KYC queue", icon: CheckCircle },
      { to: "/admin/transactions", label: "Transactions", icon: CreditCard },
      { to: "/admin/payouts", label: "Payouts", icon: ArrowDownCircle },
    ],
  },
  {
    label: "Assurance",
    items: [
      { to: "/admin/reconciliation", label: "Reconciliation", icon: List },
      { to: "/admin/audit-logs", label: "Audit logs", icon: FileText },
    ],
  },
];

function NavItemRow({
  item,
  active,
  onNavigate,
}: {
  item: NavItem;
  active: boolean;
  onNavigate?: () => void;
}) {
  const cls = cn(
    "flex items-center space-x-3 px-3 py-2.5 rounded cursor-pointer transition-colors text-sm",
    active ? "text-white bg-[#14223f] font-medium" : "text-gray-300 hover:text-white hover:bg-[#111d3a]",
    !item.to && "opacity-50 cursor-default hover:text-gray-400 hover:bg-transparent",
  );
  const inner = (
    <>
      <item.icon size={18} className="shrink-0" aria-hidden />
      <span className="truncate">{item.label}</span>
    </>
  );
  if (!item.to) {
    return (
      <div className={cls} title="Coming soon">
        {inner}
      </div>
    );
  }
  return (
    <Link to={item.to} onClick={onNavigate} className={cls}>
      {inner}
    </Link>
  );
}

function NavSection({ title }: { title: string }) {
  return (
    <div className="px-3 mt-6 mb-2 text-sm font-semibold tracking-wider text-gray-400 uppercase">
      {title}
    </div>
  );
}

function isActive(pathname: string, to?: string) {
  if (!to) return false;
  if (to === "/dashboard" || to === "/admin") return pathname === to;
  return pathname === to || pathname.startsWith(`${to}/`);
}

function NavLinks({ groups, onNavigate }: { groups: NavGroup[]; onNavigate?: () => void }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <nav className="flex-1 overflow-y-auto py-4 custom-scrollbar">
      <div className="px-2 space-y-0.5">
        {groups.map((group, gi) => (
          <div key={group.label ?? `g-${gi}`}>
            {group.label ? <NavSection title={group.label} /> : null}
            {group.items.map((item) => (
              <NavItemRow
                key={item.label}
                item={item}
                active={isActive(pathname, item.to)}
                {...(onNavigate ? { onNavigate } : {})}
              />
            ))}
          </div>
        ))}
      </div>
    </nav>
  );
}

function CompanyButton({ account, scope }: { account: string; scope: string }) {
  return (
    <div className="h-16 flex items-center justify-between px-4 hover:bg-[#111d3a] cursor-pointer shrink-0">
      <div className="min-w-0">
        <div className="text-white font-medium text-base truncate">{account}</div>
        <div className="text-sm text-gray-400 truncate">{scope}</div>
      </div>
      <ChevronDown size={16} className="text-gray-500 shrink-0" />
    </div>
  );
}

function findTitle(pathname: string, groups: NavGroup[]): string {
  if (pathname === "/dashboard" || pathname === "/admin") return "Dashboard";
  for (const g of groups) {
    for (const item of g.items) {
      if (item.to && isActive(pathname, item.to)) return item.label;
    }
  }
  for (const item of bottomNav) {
    if (item.to && isActive(pathname, item.to)) return item.label;
  }
  const seg = pathname.split("/").filter(Boolean).pop() ?? "Dashboard";
  return seg
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export function Shell({
  groups,
  scope,
  environment = "Live",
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
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const title = findTitle(pathname, groups);

  const sidebar = (onNavigate?: () => void) => (
    <>
      <CompanyButton account={account} scope={scope} />
      <div className="border-b border-[#1a253c]">
        <NavLinks groups={groups} {...(onNavigate ? { onNavigate } : {})} />
      </div>
      <div className="p-2 border-t border-[#1a253c] shrink-0">
        {bottomNav.map((item) => (
          <NavItemRow
            key={item.label}
            item={item}
            active={isActive(pathname, item.to)}
            {...(onNavigate ? { onNavigate } : {})}
          />
        ))}
      </div>
    </>
  );

  return (
    <div className="flex h-screen w-full bg-white font-sans text-lg text-gray-800 overflow-hidden">
      <CommandPalette />
      {/* LEFT SIDEBAR — muted navy, gray type, single cyan active */}
      <div className="w-[240px] bg-[#0b1329] text-gray-300 hidden flex-col h-full flex-shrink-0 border-r border-[#1a253c] lg:flex">
        {sidebar()}
      </div>

      {open ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            aria-label="Close navigation"
            className="absolute inset-0 bg-black/40"
            onClick={() => setOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 flex w-[240px] flex-col bg-[#0b1329] text-gray-400 border-r border-[#1a253c]">
            {sidebar(() => setOpen(false))}
          </div>
        </div>
      ) : null}

      {/* MAIN CONTENT WRAPPER */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TOP HEADER — white, h-20, quiet */}
        <header className="h-20 flex items-center justify-between px-4 border-b border-gray-200 bg-white shrink-0 gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <button
              className="grid size-10 place-items-center rounded-md text-gray-500 hover:bg-gray-100 lg:hidden"
              onClick={() => setOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={20} />
            </button>
            <h1 className="text-xl font-medium text-gray-900 truncate">{title}</h1>
          </div>

          <div className="flex items-center space-x-4">
            <div className="hidden sm:flex items-center space-x-1 px-3 py-1 text-sm font-medium text-emerald-600 border border-emerald-200 rounded-full">
              <Flag size={14} />
              <span>Awaiting Review</span>
            </div>
            <button className="text-gray-400 hover:text-gray-600" aria-label="Notifications">
              <Bell size={22} />
            </button>
            <div className="flex items-center space-x-1 text-gray-400 hover:text-gray-600 cursor-pointer">
              <User size={22} />
              <ChevronDown size={16} />
            </div>
          </div>
        </header>

        {/* CONTENT ROW */}
        <div className="flex-1 flex flex-row overflow-hidden relative">
          <main className="flex-1 flex flex-col min-w-0 bg-white overflow-y-auto">
            <div className="flex-1 flex flex-col py-6 px-4 w-full">
              <Outlet />
            </div>
          </main>

          {/* FLOATING SUPPORT BUTTON */}
          <button className="absolute bottom-6 right-6 bg-[#0a1a3a] hover:bg-[#11244d] text-white px-4 py-2.5 rounded-full flex items-center space-x-2 shadow-lg transition-colors z-10">
            <HelpCircle size={16} />
            <span className="text-xs font-bold tracking-wide">SUPPORT</span>
          </button>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #1a253c;
          border-radius: 4px;
        }
      `}} />
    </div>
  );
}
