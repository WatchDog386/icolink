import { Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import {
  ArrowDownCircle,
  Bell,
  Check,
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
  KeyRound,
  Layers,
  LayoutTemplate,
  List,
  LogOut,
  Menu,
  MonitorSmartphone,
  RefreshCw,
  RotateCcw,
  Search,
  Settings,
  ShoppingBag,
  ShoppingCart,
  SlidersHorizontal,
  Split,
  Store,
  User,
  Users,
  Webhook,
} from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { CommandPalette, openPalette } from "@/components/app/CommandPalette";
import { EnvBanner, EnvProvider, EnvToggle, useEnvMode } from "@/components/app/EnvMode";
import { toast } from "@/lib/actions";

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
  { to: "/dashboard/audit-logs", label: "Audit Logs", icon: Eye },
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
    "flex items-center space-x-3 px-3 py-2.5 rounded cursor-pointer transition-colors text-base",
    active ? "text-white bg-[#14223f] font-semibold" : "text-gray-300 hover:text-white hover:bg-[#111d3a]",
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
    <div className="px-3 mt-6 mb-2 text-base font-semibold tracking-wider text-gray-400 uppercase">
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

const accountMenuItems = [
  { to: "/dashboard/settings", label: "Profile", detail: "Business and personal details", icon: User },
  { to: "/dashboard/settings", label: "Permissions", detail: "Roles and access control", icon: KeyRound },
  { to: "/dashboard/settings", label: "Preferences", detail: "Notifications and display", icon: SlidersHorizontal },
  { to: "/dashboard/developers", label: "API keys", detail: "Test and live secrets", icon: Code2 },
  { to: "/dashboard/audit-logs", label: "Audit logs", detail: "Security activity trail", icon: Eye },
];

function UserMenu({ account, scope }: { account: string; scope: string }) {
  const [userOpen, setUserOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!userOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setUserOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [userOpen]);

  const logout = () => {
    try {
      Object.keys(localStorage).forEach((k) => {
        if (!k.startsWith("pf-env")) localStorage.removeItem(k);
      });
      sessionStorage.clear();
    } catch {
      /* storage unavailable */
    }
    setUserOpen(false);
    navigate({ to: "/login" });
  };

  return (
    <div className="relative">
      <button
        onClick={() => setUserOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={userOpen}
        aria-label="Account menu"
        className="flex items-center space-x-1 rounded-md p-1 text-gray-400 transition-colors hover:text-gray-600"
      >
        <User size={22} />
        <ChevronDown size={16} className={cn("transition-transform", userOpen && "rotate-180")} />
      </button>
      {userOpen ? (
        <>
          <button
            aria-label="Close account menu"
            className="fixed inset-0 z-40 cursor-default"
            onClick={() => setUserOpen(false)}
          />
          <div
            role="menu"
            className="absolute right-0 z-50 mt-2 w-72 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl"
          >
            <div className="border-b border-gray-100 px-4 py-3">
              <p className="truncate text-base font-semibold text-gray-900">{account}</p>
              <p className="truncate text-sm text-gray-500">{scope}</p>
            </div>
            <div className="p-1.5">
              {accountMenuItems.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={() => setUserOpen(false)}
                  role="menuitem"
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-gray-50"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-gray-100 text-gray-500">
                    <item.icon size={17} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-gray-900">{item.label}</span>
                    <span className="block truncate text-xs text-gray-500">{item.detail}</span>
                  </span>
                </Link>
              ))}
            </div>
            <div className="border-t border-gray-100 p-1.5">
              <button
                onClick={logout}
                role="menuitem"
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-red-50"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-red-50 text-red-600">
                  <LogOut size={17} />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-red-600">Log out</span>
                  <span className="block truncate text-xs text-red-400">End this session</span>
                </span>
              </button>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}

const workspaces = ["Duka Fresh", "Safiri Travel", "Nuru Health"];

const notificationsSeed = [
  { id: "n1", title: "Payout po_01J9TT failed", detail: "KES 21,000.00 · M-Pesa B2C · retry available", time: "12 min ago" },
  { id: "n2", title: "3 payments need review", detail: "Card · declined_insufficient_funds · last hour", time: "44 min ago" },
  { id: "n3", title: "Webhook retrying: payment.failed", detail: "4 attempts · last response 500", time: "2 h ago" },
];

function NotificationsButton() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState(notificationsSeed);
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative text-gray-400 transition-colors hover:text-gray-600"
        aria-label="Notifications"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <Bell size={22} />
        {items.length > 0 ? (
          <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full border-2 border-white bg-red-500" />
        ) : null}
      </button>
      {open ? (
        <>
          <button
            aria-label="Close notifications"
            className="fixed inset-0 z-40 cursor-default"
            onClick={() => setOpen(false)}
          />
          <div
            role="menu"
            className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
              <p className="text-base font-semibold text-gray-900">Notifications</p>
              <button
                onClick={() => {
                  setItems([]);
                  toast.success("All notifications marked as read");
                }}
                className="text-sm font-semibold text-[#00b87a] hover:text-[#00a36d]"
              >
                Mark all read
              </button>
            </div>
            {items.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-gray-500">You&apos;re all caught up.</p>
            ) : (
              <ul className="max-h-80 overflow-y-auto p-1.5">
                {items.map((n) => (
                  <li key={n.id}>
                    <Link
                      to="/dashboard/transactions"
                      onClick={() => setOpen(false)}
                      className="block rounded-lg px-3 py-2.5 transition-colors hover:bg-gray-50"
                    >
                      <p className="text-sm font-semibold text-gray-900">{n.title}</p>
                      <p className="mt-0.5 truncate text-xs text-gray-500">{n.detail}</p>
                      <p className="mt-0.5 text-xs text-gray-400">{n.time}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      ) : null}
    </div>
  );
}

function SupportButton() {
  const [open, setOpen] = useState(false);
  return (
    <div className="absolute bottom-6 right-6 z-10">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center space-x-2 rounded-full bg-[#0a1a3a] px-4 py-2.5 text-white shadow-lg transition-colors hover:bg-[#11244d]"
      >
        <HelpCircle size={16} />
        <span className="text-xs font-bold tracking-wide">SUPPORT</span>
      </button>
      {open ? (
        <>
          <button
            aria-label="Close support menu"
            className="fixed inset-0 z-40 cursor-default"
            onClick={() => setOpen(false)}
          />
          <div
            role="menu"
            className="absolute bottom-full right-0 z-50 mb-2 w-64 overflow-hidden rounded-xl border border-gray-200 bg-white p-1.5 shadow-xl"
          >
            <a
              href="mailto:hello@pesaflow.io"
              className="block rounded-lg px-3 py-2.5 transition-colors hover:bg-gray-50"
            >
              <span className="block text-sm font-semibold text-gray-900">Email support</span>
              <span className="block text-xs text-gray-500">hello@pesaflow.io · replies in ~2 h</span>
            </a>
            <Link
              to="/dashboard/developers"
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-2.5 transition-colors hover:bg-gray-50"
            >
              <span className="block text-sm font-semibold text-gray-900">API documentation</span>
              <span className="block text-xs text-gray-500">Guides, references and changelogs</span>
            </Link>
            <button
              onClick={() => {
                setOpen(false);
                toast.success("Callback requested — we will call you shortly");
              }}
              className="block w-full rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-gray-50"
            >
              <span className="block text-sm font-semibold text-gray-900">Request callback</span>
              <span className="block text-xs text-gray-500">Mon–Fri, 8:00–18:00 EAT</span>
            </button>
          </div>
        </>
      ) : null}
    </div>
  );
}

function CompanyButton({ account, scope }: { account: string; scope: string }) {
  const [current, setCurrent] = useState(account);
  const [wsOpen, setWsOpen] = useState(false);
  return (
    <div className="relative mt-3 shrink-0 px-2">
      <button
        onClick={() => setWsOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={wsOpen}
        className="flex h-16 w-full items-center justify-between gap-2 rounded-lg px-2 transition-colors hover:bg-[#111d3a]"
      >
        <div className="min-w-0 flex-1 rounded-lg bg-white/5 px-3 py-1.5 text-left">
          <div className="truncate text-lg font-semibold text-white">{current}</div>
          <div className="truncate text-base text-gray-400">{scope}</div>
        </div>
        <ChevronDown
          size={16}
          className={cn("shrink-0 text-gray-500 transition-transform", wsOpen && "rotate-180")}
        />
      </button>
      {wsOpen ? (
        <>
          <button
            aria-label="Close workspace menu"
            className="fixed inset-0 z-40 cursor-default"
            onClick={() => setWsOpen(false)}
          />
          <div
            role="menu"
            className="absolute left-2 right-2 top-full z-50 mt-1 overflow-hidden rounded-xl border border-[#1a253c] bg-[#0e1930] p-1.5 shadow-xl"
          >
            <p className="px-3 pb-1.5 pt-2 text-xs font-semibold uppercase tracking-wider text-gray-500">
              Switch workspace
            </p>
            {workspaces.map((w) => (
              <button
                key={w}
                role="menuitem"
                onClick={() => {
                  setCurrent(w);
                  setWsOpen(false);
                  toast.success(`Switched to ${w}`);
                }}
                className={cn(
                  "flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-base transition-colors hover:bg-[#14223f]",
                  w === current ? "font-semibold text-white" : "text-gray-300",
                )}
              >
                {w}
                {w === current ? <Check size={16} className="text-[#00c3f7]" /> : null}
              </button>
            ))}
          </div>
        </>
      ) : null}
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
            <h1 className="text-2xl font-semibold tracking-tight text-gray-900 truncate">{title}</h1>
          </div>

          <div className="flex items-center space-x-4">
            <div className="hidden w-44 md:block">
              <EnvToggle />
            </div>
            <div className="hidden sm:flex items-center space-x-1 px-3 py-1 text-sm font-medium text-emerald-600 border border-emerald-200 rounded-full">
              <Flag size={14} />
              <span>Awaiting Review</span>
            </div>
            <NotificationsButton />
            <UserMenu account={account} scope={scope} />
          </div>
        </header>

        <EnvBanner />

        {/* CONTENT ROW */}
        <div className="flex-1 flex flex-row overflow-hidden relative">
          <main className="flex-1 flex flex-col min-w-0 bg-white overflow-y-auto">
            <div className="flex-1 flex flex-col py-6 px-4 w-full">
              <Outlet />
            </div>
          </main>

          <SupportButton />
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
