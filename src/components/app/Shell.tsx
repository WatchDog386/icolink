import { useQueryClient } from "@tanstack/react-query";
import { Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import {
  ArrowLeftRight,
  BarChart3,
  Bell,
  Calculator,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleArrowDown,
  CircleHelp,
  CircleUserRound,
  ClipboardCheck,
  Code2,
  CreditCard,
  Eye,
  Flag,
  House,
  KeyRound,
  Layers,
  LayoutTemplate,
  LogOut,
  Menu,
  Package,
  Plus,
  ReceiptText,
  RefreshCw,
  RotateCcw,
  Search,
  Settings,
  ShoppingCart,
  Sparkles,
  Split,
  SquareStack,
  Store,
  Tablet,
  TriangleAlert,
  User,
  Users,
  Wallet,
  Webhook,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { ApiError, authApi, type ApiUser, type BusinessSummary } from "@/lib/api";
import { cn } from "@/lib/utils";
import { CommandPalette, openPalette } from "@/components/app/CommandPalette";
import { EnvProvider, useEnvMode } from "@/components/app/EnvMode";
import { ContentLoader } from "@/components/app/LoadingOverlay";
import { MerchantTutorial } from "@/components/app/MerchantTutorial";
import { MobileNav } from "@/components/app/MobileNav";
import { PageMetaProvider, usePageMeta } from "@/components/app/PageHeader";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { isApprovedMerchant, isBusinessAdmin, useAuth } from "@/lib/auth";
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
 * The sidebar, in dashboard.paystack.com's order and grouping. Every label
 * names the page it opens.
 */
export const merchantNav: NavGroup[] = [
  {
    items: [
      { to: "/dashboard/compliance", label: "Compliance", icon: ClipboardCheck },
      { to: "/dashboard", label: "Overview", icon: House },
    ],
  },
  {
    label: "Billing",
    items: [
      { to: "/dashboard/transactions", label: "Bill payments", icon: CreditCard },
      { to: "/dashboard/customers", label: "Clients", icon: Users },
      { to: "/dashboard/refunds", label: "Refunds", icon: RotateCcw },
      { to: "/dashboard/payouts", label: "Payouts", icon: CircleArrowDown },
      { to: "/dashboard/disputes", label: "Disputes", icon: Flag },
      { to: "/dashboard/transaction-splits", label: "Transaction Splits", icon: Split },
      { to: "/dashboard/subaccounts", label: "Subaccounts", icon: Tablet },
      { to: "/dashboard/terminals", label: "Terminals", icon: Calculator },
    ],
  },
  {
    label: "Internet services",
    items: [
      { to: "/dashboard/subscribers", label: "Subscribers", icon: RefreshCw },
      { to: "/dashboard/plans", label: "Internet plans", icon: Layers },
      { to: "/dashboard/subscriptions", label: "Subscriptions", icon: SquareStack },
    ],
  },
  {
    label: "Shop & billing",
    items: [
      { to: "/dashboard/payment-links", label: "Payment Pages", icon: LayoutTemplate },
      { to: "/dashboard/products", label: "Equipment & add-ons", icon: Package },
      { to: "/dashboard/storefronts", label: "Storefronts", icon: Store },
      { to: "/dashboard/orders", label: "Orders", icon: ShoppingCart },
      { to: "/dashboard/invoices", label: "Invoices", icon: ReceiptText },
    ],
  },
];

export const bottomNav: NavItem[] = [
  { to: "/dashboard/audit-logs", label: "Audit Logs", icon: Eye },
  { to: "/dashboard/settings", label: "Settings", icon: Settings },
];

/** Under Settings, for the owner of an approved business. */
const commandCenterItem: NavItem = {
  to: "/v2/command-center/conversations",
  label: "Command Center",
  icon: Sparkles,
};

/**
 * Pages Paystack's sidebar has no slot for. They stay reachable: API keys and
 * webhooks as a Settings tab, the rest through the ⌘K palette.
 */
export const extraPages: NavItem[] = [
  { to: "/dashboard/developers", label: "API Keys & Webhooks", icon: Code2 },
  { to: "/dashboard/webhooks", label: "Webhook deliveries", icon: Webhook },
  { to: "/dashboard/payments", label: "Payments explorer", icon: Wallet },
  { to: "/dashboard/settlements", label: "Settlements", icon: ArrowLeftRight },
  { to: "/dashboard/reports", label: "Reports", icon: BarChart3 },
];

function isActive(pathname: string, to?: string) {
  if (!to) return false;
  if (to === "/dashboard") return pathname === to || pathname === `${to}/`;
  return pathname === to || pathname.startsWith(`${to}/`);
}

function NavItemRow({
  item,
  active,
  onNavigate,
}: {
  item: NavItem;
  active: boolean;
  onNavigate?: () => void;
}) {
  if (!item.to) return null;
  return (
    <Link
      to={item.to}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      data-merchant-tour={`nav-${item.label.toLowerCase().replaceAll(" ", "-")}`}
      className={cn(
        "flex h-[30px] items-center gap-[11px] px-[18px] text-[14px] transition-colors",
        active ? "text-dash-nav-active" : "text-dash-nav-text/85 hover:text-white",
      )}
    >
      <item.icon size={16} strokeWidth={1.7} className="shrink-0" aria-hidden />
      <span className="truncate">{item.label}</span>
    </Link>
  );
}

function NavLinks({ groups, onNavigate }: { groups: NavGroup[]; onNavigate?: () => void }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <nav
      className="custom-scrollbar min-h-0 flex-1 overflow-y-auto pb-[12px] pt-[10px]"
      aria-label="Main"
    >
      {groups.map((group, gi) => (
        <div key={group.label ?? `g-${gi}`}>
          {group.label ? (
            <p className="mb-[2px] mt-[16px] px-[18px] text-[12px] font-medium uppercase tracking-[0.04em] text-dash-nav-label">
              {group.label}
            </p>
          ) : null}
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
    </nav>
  );
}

/** Business name and ID in the lighter navy box at the top of the sidebar. */
function BusinessSwitcher({ account, merchantId }: { account: string; merchantId: string }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { signIn } = useAuth();
  const [open, setOpen] = useState(false);
  const [businesses, setBusinesses] = useState<BusinessSummary[]>([]);
  const [switching, setSwitching] = useState(false);

  // Reload the email's businesses each time the menu opens, so a business
  // created moments ago is already listed.
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    authApi.businesses.list().then(
      (res) => {
        if (!cancelled) setBusinesses(res.businesses);
      },
      () => {
        if (!cancelled) setBusinesses([]);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [open]);

  const adopt = (token: string, user: ApiUser, tradingName: string) => {
    signIn(token, user);
    setOpen(false);
    void queryClient.invalidateQueries();
    void navigate({ to: "/dashboard" });
    toast.success(`Switched to ${tradingName}`);
  };

  const switchTo = async (merchant_id: string | null, tradingName: string) => {
    if (!merchant_id || switching) return;
    setSwitching(true);
    try {
      const res = await authApi.businesses.switch(merchant_id);
      adopt(res.token, res.user, tradingName);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not switch business");
    } finally {
      setSwitching(false);
    }
  };

  return (
    <div className="relative shrink-0 p-[6px]">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex w-full items-center gap-2 rounded-[4px] bg-dash-nav-raised px-[12px] py-[9px] text-left transition-colors hover:bg-[#2a3d53]"
      >
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] font-semibold leading-[20px] text-white">
            {account}
          </span>
          <span className="numeric block text-[12px] leading-[16px] text-dash-nav-label">
            {merchantId}
          </span>
        </span>
        <ChevronDown
          size={18}
          className={cn("shrink-0 text-white transition-transform", open && "rotate-180")}
        />
      </button>
      {open ? (
        <>
          <button
            aria-label="Close business menu"
            className="fixed inset-0 z-40 cursor-default"
            onClick={() => setOpen(false)}
          />
          <div
            role="menu"
            className="absolute inset-x-[6px] top-full z-50 overflow-hidden rounded-[4px] bg-white py-[6px] shadow-[0_8px_24px_rgb(0_0_0/0.25)]"
          >
            {businesses.map((b) => (
              <button
                key={b.merchant_id ?? b.trading_name}
                role="menuitem"
                disabled={b.current || switching}
                onClick={() => void switchTo(b.merchant_id, b.trading_name)}
                className="flex w-full items-center justify-between px-[14px] py-[9px] text-left text-[14px] text-dash-text transition-colors hover:bg-[#f5f5f5] disabled:cursor-default disabled:hover:bg-transparent"
              >
                <span className={cn(b.current && "font-medium")}>{b.trading_name}</span>
                {b.current ? <Check size={15} className="text-dash-green" /> : null}
              </button>
            ))}
            <div className="mt-[6px] border-t border-dash-line pt-[6px]">
              <button
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  void navigate({ to: "/businesses/new" });
                }}
                className="flex w-full items-center gap-[8px] px-[14px] py-[9px] text-left text-[14px] text-dash-blue transition-colors hover:bg-[#f5f5f5]"
              >
                <Plus size={15} /> Add a new business
              </button>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}

/** "Transactions - 24 (?)", or "Transactions › ORDER-10234" on a detail view. */
export function PageTitle() {
  const meta = usePageMeta();
  if (!meta) return <span className="flex-1" />;

  if (meta.crumbs?.length) {
    const crumbs = meta.crumbs;
    const back = crumbs.find((c) => c.onClick);
    const current = crumbs[crumbs.length - 1]!;
    return (
      <nav aria-label="Breadcrumb" className="flex min-w-0 flex-1 items-center gap-[8px]">
        {/* Phones: a back arrow and the record, since both crumbs don't fit. */}
        {back ? (
          <button
            onClick={back.onClick}
            aria-label={`Back to ${back.label}`}
            className="-ml-[4px] grid size-[28px] shrink-0 place-items-center text-dash-muted hover:text-dash-text sm:hidden"
          >
            <ChevronLeft size={20} />
          </button>
        ) : null}
        {crumbs.slice(0, -1).map((c) => (
          <span key={c.label} className="hidden shrink-0 items-center gap-[8px] sm:flex">
            {c.onClick ? (
              <button
                onClick={c.onClick}
                className="text-[16px] font-medium text-dash-text transition-colors hover:text-dash-blue"
              >
                {c.label}
              </button>
            ) : (
              <span className="text-[16px] font-medium text-dash-text">{c.label}</span>
            )}
            <ChevronRight size={14} className="text-dash-faint" aria-hidden />
          </span>
        ))}
        <h1 className="min-w-0 truncate text-[16px] font-medium text-dash-text">{current.label}</h1>
      </nav>
    );
  }

  return (
    <div className="flex min-w-0 flex-1 items-center gap-[10px]">
      <h1 className="truncate text-[16px] font-medium text-dash-text">
        {meta.title}
        {meta.count !== undefined ? (
          <span className="numeric font-normal"> - {meta.count.toLocaleString("en-KE")}</span>
        ) : null}
      </h1>
    </div>
  );
}

/**
 * Paystack's live/test switch: a grey toggle with red "Test", or green "Live".
 * While the business is in review it is locked to Test, greyed out, and says
 * why when hovered.
 */
function EnvSwitch() {
  const { mode, setMode, locked } = useEnvMode();
  const live = mode === "live";
  const control = (
    <button
      role="switch"
      aria-checked={live}
      aria-label={
        locked ? "Test mode. Live mode unlocks once your business is approved." : "Live mode"
      }
      aria-disabled={locked}
      onClick={() => {
        if (locked) {
          toast.info("Live mode unlocks once we approve your business.");
          return;
        }
        setMode(live ? "test" : "live");
        toast.success(live ? "Switched to Test mode" : "Switched to Live mode");
      }}
      className={cn("flex shrink-0 items-center gap-[10px]", locked && "cursor-not-allowed")}
    >
      <span
        className={cn(
          "relative h-[20px] w-[36px] rounded-full transition-colors",
          live ? "bg-dash-green" : "bg-[#e3e3e3]",
          locked && "opacity-60",
        )}
      >
        <span
          className={cn(
            "absolute top-[3px] size-[14px] rounded-full bg-white shadow-sm transition-all",
            live ? "left-[19px]" : "left-[3px]",
          )}
        />
      </span>
      <span className={cn("text-[15px] font-medium", live ? "text-dash-green" : "text-dash-red")}>
        {live ? "Live" : "Test"}
      </span>
    </button>
  );
  if (!locked) return control;
  return (
    <Tooltip>
      <TooltipTrigger asChild>{control}</TooltipTrigger>
      <TooltipContent
        side="bottom"
        className="max-w-[240px] bg-dash-nav text-[13px] leading-[18px]"
      >
        You&apos;re in test mode. Live mode unlocks once we approve your business.
      </TooltipContent>
    </Tooltip>
  );
}

const notificationsSeed = [
  {
    id: "n1",
    title: "Payout po_01J9TT failed",
    detail: "KES 21,000.00 · M-Pesa B2C · retry available",
    time: "12 min ago",
    to: "/dashboard/payouts",
  },
  {
    id: "n2",
    title: "1 dispute needs a response",
    detail: "ORDER-10240 · respond before Sep 24",
    time: "44 min ago",
    to: "/dashboard/disputes",
  },
  {
    id: "n3",
    title: "Refund rfd_77N4 needs attention",
    detail: "Customer's M-Pesa number is no longer active",
    time: "2 h ago",
    to: "/dashboard/refunds",
  },
];

function NotificationsButton() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState(notificationsSeed);
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative grid size-[32px] place-items-center text-dash-muted transition-colors hover:text-dash-text"
        aria-label={items.length ? `Notifications, ${items.length} unread` : "Notifications"}
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <Bell size={21} strokeWidth={1.5} />
        {items.length > 0 ? (
          <span className="absolute right-[5px] top-[4px] size-[8px] rounded-full border-2 border-white bg-dash-red" />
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
            className="absolute right-0 z-50 mt-[10px] w-[320px] overflow-hidden rounded-[4px] border border-dash-line bg-white shadow-[0_8px_24px_rgb(0_0_0/0.08)]"
          >
            <div className="flex items-center justify-between border-b border-dash-line px-[16px] py-[12px]">
              <p className="text-[14px] font-medium text-dash-text">Notifications</p>
              <button
                onClick={() => {
                  setItems([]);
                  toast.success("All notifications marked as read");
                }}
                className="text-[13px] text-dash-blue hover:underline"
              >
                Mark all as read
              </button>
            </div>
            {items.length === 0 ? (
              <p className="px-[16px] py-[40px] text-center text-[14px] text-dash-muted">
                You&apos;re all caught up.
              </p>
            ) : (
              <ul className="max-h-[320px] overflow-y-auto">
                {items.map((n) => (
                  <li key={n.id} className="border-b border-dash-row last:border-0">
                    <Link
                      to={n.to}
                      onClick={() => setOpen(false)}
                      className="block px-[16px] py-[12px] transition-colors hover:bg-[#fafafa]"
                    >
                      <p className="text-[14px] font-medium text-dash-text">{n.title}</p>
                      <p className="mt-[2px] truncate text-[13px] text-dash-muted">{n.detail}</p>
                      <p className="mt-[2px] text-[12px] text-dash-faint">{n.time}</p>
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

const accountMenuItems = [
  { to: "/dashboard/settings", label: "Profile", icon: User },
  { to: "/dashboard/compliance", label: "Compliance", icon: ClipboardCheck },
  { to: "/dashboard/developers", label: "API Keys & Webhooks", icon: KeyRound },
  { to: "/dashboard/audit-logs", label: "Audit Logs", icon: Eye },
];

function UserMenu({ account }: { account: string }) {
  const [open, setOpen] = useState(false);
  const [confirmingLogout, setConfirmingLogout] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const navigate = useNavigate();
  const { signOut, user } = useAuth();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const logout = async () => {
    if (leaving) return;
    setLeaving(true);
    // Revokes the token server-side, then clears local session state.
    await signOut();
    try {
      Object.keys(localStorage).forEach((k) => {
        if (!k.startsWith("pf-env") && !k.startsWith("pf-live:")) localStorage.removeItem(k);
      });
      sessionStorage.clear();
    } catch {
      /* storage unavailable */
    }
    navigate({ to: "/" });
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        className="flex items-center gap-[6px] text-dash-muted transition-colors hover:text-dash-text"
      >
        <CircleUserRound size={25} strokeWidth={1.4} />
        <svg width="9" height="5" viewBox="0 0 9 5" aria-hidden className="fill-current">
          <path d="M0 0h9L4.5 5z" />
        </svg>
      </button>
      {open ? (
        <>
          <button
            aria-label="Close account menu"
            className="fixed inset-0 z-40 cursor-default"
            onClick={() => setOpen(false)}
          />
          <div
            role="menu"
            className="absolute right-0 z-50 mt-[10px] w-[260px] overflow-hidden rounded-[4px] border border-dash-line bg-white shadow-[0_8px_24px_rgb(0_0_0/0.08)]"
          >
            <div className="border-b border-dash-line px-[16px] py-[12px]">
              <p className="truncate text-[14px] font-medium text-dash-text">
                {user?.name ?? account}
              </p>
              <p className="truncate text-[13px] text-dash-muted">{user?.email ?? account}</p>
            </div>
            <div className="py-[6px]">
              {accountMenuItems
                .filter(
                  (item) =>
                    item.to !== "/dashboard/compliance" ||
                    (isBusinessAdmin(user) && !isApprovedMerchant(user)),
                )
                .map((item) => (
                  <Link
                    key={item.label}
                    to={item.to}
                    onClick={() => setOpen(false)}
                    role="menuitem"
                    className="flex items-center gap-[10px] px-[16px] py-[9px] text-[14px] text-dash-text transition-colors hover:bg-[#f5f5f5]"
                  >
                    <item.icon size={16} strokeWidth={1.7} className="text-dash-muted" />
                    {item.label}
                  </Link>
                ))}
            </div>
            <div className="border-t border-dash-line py-[6px]">
              <button
                onClick={() => {
                  setOpen(false);
                  setConfirmingLogout(true);
                }}
                role="menuitem"
                className="flex w-full items-center gap-[10px] bg-[#fff5f5] px-[16px] py-[10px] text-left text-[14px] font-semibold text-dash-red transition-colors hover:bg-[#ffe8e8] focus:bg-[#ffe8e8]"
              >
                <LogOut size={16} strokeWidth={2} />
                Log out
              </button>
            </div>
          </div>
        </>
      ) : null}

      {/* Signing out is easy to hit by accident in a menu, and it ends the
          session on the server — so it asks first. */}
      <AlertDialog
        open={confirmingLogout}
        onOpenChange={(next) => {
          if (!leaving) setConfirmingLogout(next);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure you want to log out?</AlertDialogTitle>
            <AlertDialogDescription>
              You will be signed out of this browser and sent back to the home page. Signing back in
              takes a moment.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={leaving}>Stay signed in</AlertDialogCancel>
            <AlertDialogAction
              disabled={leaving}
              onClick={(e) => {
                // Keep the dialog up while the token is revoked, so the button
                // cannot be pressed twice.
                e.preventDefault();
                void logout();
              }}
              className="bg-dash-red text-white hover:bg-dash-red/90"
            >
              {leaving ? "Logging out…" : "Log out"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function SupportButton() {
  const [open, setOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [pendingTour, setPendingTour] = useState(false);
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  useEffect(() => {
    if (!pendingTour || pathname !== "/dashboard") return;
    setTourOpen(true);
    setPendingTour(false);
  }, [pathname, pendingTour]);

  const startTour = () => {
    setOpen(false);
    if (pathname === "/dashboard") {
      setTourOpen(true);
      return;
    }
    setPendingTour(true);
    void navigate({ to: "/dashboard" });
  };

  return (
    // On phones it floats above the tab bar rather than over it.
    <div className="fixed bottom-[20px] right-[20px] z-30 max-md:bottom-[calc(max(env(safe-area-inset-bottom),6px)+76px)] max-md:right-[14px]">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Support"
        data-merchant-tour="support-button"
        className="flex h-[40px] items-center gap-[8px] rounded-full bg-dash-support px-[11px] text-white shadow-[0_4px_14px_rgb(0_0_0/0.2)] transition-colors hover:bg-dash-nav sm:px-[16px]"
      >
        <CircleHelp size={18} strokeWidth={1.6} />
        <span className="hidden text-[13px] font-semibold tracking-[0.08em] sm:inline">
          SUPPORT
        </span>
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
            className="absolute bottom-full right-0 z-50 mb-[10px] w-[260px] overflow-hidden rounded-[4px] border border-dash-line bg-white py-[6px] shadow-[0_8px_24px_rgb(0_0_0/0.1)]"
          >
            <button
              type="button"
              role="menuitem"
              onClick={startTour}
              className="block w-full border-b border-dash-line px-[16px] py-[10px] text-left transition-colors hover:bg-[#f5f5f5] focus:bg-[#f5f5f5] focus:outline-none"
            >
              <span className="block text-[14px] font-medium text-dash-text">Dashboard tour</span>
              <span className="block text-[13px] text-dash-muted">
                Take a step-by-step guided tour
              </span>
            </button>
            <a
              href="mailto:icolinktechnologies@gmail.com"
              className="block px-[16px] py-[10px] transition-colors hover:bg-[#f5f5f5]"
            >
              <span className="block text-[14px] font-medium text-dash-text">Email support</span>
              <span className="block text-[13px] text-dash-muted">
                icolinktechnologies@gmail.com · replies within support hours
              </span>
            </a>
            <Link
              to="/docs"
              onClick={() => setOpen(false)}
              className="block px-[16px] py-[10px] transition-colors hover:bg-[#f5f5f5]"
            >
              <span className="block text-[14px] font-medium text-dash-text">
                API documentation
              </span>
              <span className="block text-[13px] text-dash-muted">
                Guides, references and changelogs
              </span>
            </Link>
            <button
              onClick={() => {
                setOpen(false);
                toast.success("Callback requested — we will call you shortly");
              }}
              className="block w-full px-[16px] py-[10px] text-left transition-colors hover:bg-[#f5f5f5]"
            >
              <span className="block text-[14px] font-medium text-dash-text">
                Request a callback
              </span>
              <span className="block text-[13px] text-dash-muted">Mon–Fri, 8:00–18:00 EAT</span>
            </button>
          </div>
        </>
      ) : null}
      <MerchantTutorial
        open={tourOpen}
        onEnd={() => setTourOpen(false)}
        restoreFocus={() =>
          document.querySelector<HTMLButtonElement>('[aria-label="Support"]')?.focus()
        }
      />
    </div>
  );
}

const TWO_FA_BANNER_KEY = "pf:2fa-banner-dismissed";

/** Paystack's pink "Setup 2FA to further protect your account" strip. */
function TwoFactorBanner() {
  const { user } = useAuth();
  const [dismissed, setDismissed] = useState(() => {
    try {
      return sessionStorage.getItem(TWO_FA_BANNER_KEY) === "1";
    } catch {
      return false;
    }
  });
  if (!user || user.two_factor_enabled || dismissed) return null;
  return (
    <div className="relative flex min-h-[42px] shrink-0 items-center justify-center bg-[#fff4f4] px-[44px] py-[8px] text-center">
      <Link
        to="/dashboard/settings"
        className="inline-flex items-center gap-[10px] text-[14px] text-dash-red hover:underline"
      >
        <TriangleAlert size={17} strokeWidth={1.7} aria-hidden />
        Set up 2FA to further protect your account
      </Link>
      <button
        onClick={() => {
          setDismissed(true);
          try {
            sessionStorage.setItem(TWO_FA_BANNER_KEY, "1");
          } catch {
            /* storage unavailable */
          }
        }}
        aria-label="Dismiss"
        className="absolute right-[14px] top-1/2 grid size-[26px] -translate-y-1/2 place-items-center rounded text-dash-red/70 hover:text-dash-red"
      >
        <X size={15} />
      </button>
    </div>
  );
}

/** A demo six-digit business ID, stable per merchant, like Paystack's. */
/**
 * The merchant's public id, as the API sends it ("mch_isklsr"). An earlier
 * version did arithmetic on this to synthesise a number, which produced "NaN"
 * in the sidebar once the field turned out to be a string.
 */
function businessId(id: string | undefined) {
  return id ?? "—";
}

/** "Duka Fresh" → "DF", for the phone header's business badge. */
function initialsOf(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const letters =
    words.length > 1 ? `${words[0]![0]}${words[1]![0]}` : (words[0] ?? "?").slice(0, 2);
  return letters.toUpperCase();
}

export function Shell({
  groups,
  account,
}: {
  groups: NavGroup[];
  /** Kept for call-site compatibility. */
  scope?: string;
  environment?: string;
  account: string;
}) {
  const { user } = useAuth();
  return (
    // In review: test only. Approved: live by default, as Paystack switches a
    // business to live on approval; the merchant can still flip to test.
    <EnvProvider
      lockedMode={isApprovedMerchant(user) ? undefined : "test"}
      defaultMode={isApprovedMerchant(user) ? "live" : "test"}
      storageKey="pf-env-mode:dashboard"
    >
      <PageMetaProvider>
        <TooltipProvider delayDuration={150}>
          <ShellInner groups={groups} account={account} />
        </TooltipProvider>
      </PageMetaProvider>
    </EnvProvider>
  );
}

function ShellInner({ groups, account }: { groups: NavGroup[]; account: string }) {
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { user } = useAuth();
  const merchantId = businessId(user?.merchant?.id);
  const underReview = user?.merchant && !isApprovedMerchant(user);
  const owner = isBusinessAdmin(user);
  const canUseCommandCenter = owner && isApprovedMerchant(user);
  // Compliance is the owner's job, and only until the business is approved;
  // it comes back when they add another business, which starts in review.
  const showCompliance = owner && !isApprovedMerchant(user);
  const visibleGroups = showCompliance
    ? groups
    : groups.map((g) => ({
        ...g,
        items: g.items.filter((item) => item.to !== "/dashboard/compliance"),
      }));

  // Close the mobile drawer on navigation.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const sidebar = (onNavigate?: () => void) => (
    <>
      <BusinessSwitcher account={account} merchantId={merchantId} />
      <NavLinks groups={visibleGroups} {...(onNavigate ? { onNavigate } : {})} />
      <div className="shrink-0 border-t border-white/10 py-[8px]">
        {/* The Command Center sits under Settings once the business is
            approved: the owner's second workspace, with the assistant. It
            reads the same API, so both always show the same data. */}
        {(canUseCommandCenter ? [...bottomNav, commandCenterItem] : bottomNav).map((item) => (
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

  // Phones swap the drawer for a bottom tab bar; its "More" sheet lists the rest.
  const morePages = [
    ...(canUseCommandCenter ? [commandCenterItem] : []),
    ...bottomNav,
    { to: "/dashboard/developers", label: "API Keys", icon: KeyRound },
  ];

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-white font-sans text-[14px] text-dash-text">
      <CommandPalette />

      <aside className="hidden h-full w-[232px] shrink-0 flex-col bg-dash-nav lg:flex">
        {sidebar()}
      </aside>

      {open ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            aria-label="Close navigation"
            className="absolute inset-0 bg-black/40"
            onClick={() => setOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 flex w-[240px] flex-col bg-dash-nav">
            {sidebar(() => setOpen(false))}
          </aside>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <TwoFactorBanner />

        <header className="flex h-[66px] shrink-0 items-center gap-[12px] border-b border-dash-line bg-white px-[16px] max-md:h-auto max-md:min-h-[60px] max-md:pb-[10px] max-md:pt-[max(env(safe-area-inset-top),10px)] sm:px-[30px]">
          {/* Tablets open the sidebar as a drawer; phones use the tab bar below. */}
          <button
            className="-ml-[6px] hidden size-[34px] shrink-0 place-items-center rounded text-dash-muted hover:text-dash-text md:grid lg:hidden"
            onClick={() => setOpen(true)}
            aria-label="Open navigation"
          >
            <Menu size={21} />
          </button>

          {/* Phones: the business's badge, its name over the page title. */}
          <span
            aria-hidden
            className="grid size-[38px] shrink-0 place-items-center rounded-[12px] bg-dash-nav text-[15px] font-semibold text-white md:hidden"
          >
            {initialsOf(account)}
          </span>
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-[12px] leading-[16px] text-dash-muted md:hidden">
              {account}
            </span>
            <PageTitle />
          </div>

          <div className="flex shrink-0 items-center gap-[14px] sm:gap-[22px]">
            {underReview ? (
              <Tooltip>
                <TooltipTrigger asChild>
                  {owner ? (
                    <Link
                      to="/dashboard/compliance"
                      className="hidden h-[26px] items-center gap-[6px] rounded-full bg-[#fff6e6] px-[10px] text-[13px] font-medium text-[#b7791f] md:inline-flex"
                    >
                      <Flag size={13} strokeWidth={2} aria-hidden />
                      Awaiting review
                    </Link>
                  ) : (
                    <span className="hidden h-[26px] items-center gap-[6px] rounded-full bg-[#fff6e6] px-[10px] text-[13px] font-medium text-[#b7791f] md:inline-flex">
                      <Flag size={13} strokeWidth={2} aria-hidden />
                      Awaiting review
                    </span>
                  )}
                </TooltipTrigger>
                <TooltipContent
                  side="bottom"
                  className="max-w-[260px] bg-dash-nav text-[13px] leading-[18px]"
                >
                  We&apos;re reviewing your business activation request. Expect feedback within 2
                  business days.
                </TooltipContent>
              </Tooltip>
            ) : null}
            <EnvSwitch />
            <button
              onClick={openPalette}
              aria-label="Search (⌘K)"
              title="Search  ⌘K"
              className="hidden size-[32px] place-items-center text-dash-muted transition-colors hover:text-dash-text sm:grid"
            >
              <Search size={20} strokeWidth={1.6} />
            </button>
            <NotificationsButton />
            <UserMenu account={account} />
          </div>
        </header>

        {/* The loader sits beside the scroll container, not in it, so it
            covers the visible content area and stays centred in it. */}
        <div className="relative flex min-h-0 min-w-0 flex-1 flex-col">
          <main className="flex min-w-0 flex-1 flex-col overflow-y-auto bg-dash-canvas">
            <Outlet />
          </main>
          <ContentLoader />
        </div>

        <MobileNav
          groups={visibleGroups}
          more={morePages}
          businessSwitcher={<BusinessSwitcher account={account} merchantId={merchantId} />}
        />
      </div>

      <SupportButton />
    </div>
  );
}
