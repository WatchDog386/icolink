import { useQueryClient } from "@tanstack/react-query";
import { Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronsUpDown,
  CircleArrowDown,
  Code2,
  CreditCard,
  Flag,
  KeyRound,
  LayoutDashboard,
  LogOut,
  PanelLeft,
  Plus,
  RefreshCw,
  Send,
  Settings,
  ShieldCheck,
  Sparkle,
  Split,
  Store,
  Undo2,
  User,
  Users,
  UsersRound,
} from "lucide-react";
import { useEffect, useState } from "react";
import { EnvProvider, useEnvMode } from "@/components/app/EnvMode";
import { Switch } from "@/components/app/live/ui";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ContentLoader } from "@/components/app/LoadingOverlay";
import { ApiError, authApi, type ApiUser, type BusinessSummary } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { toast } from "@/lib/actions";
import { cn } from "@/lib/utils";

/*
 * The live dashboard's frame, after dashboard.paystack.com/v2: a light rail
 * on the same pale canvas as the page, the business at the top, the signed-in
 * person at the bottom, and a slim top bar with the live-mode switch.
 */

interface LeafItem {
  to: string;
  label: string;
  search?: Record<string, string>;
  /** Paths that also light this item up, e.g. a conversation under /command-center. */
  match?: string;
}

interface NavItem extends LeafItem {
  icon: LucideIcon;
}

interface NavGroup {
  label: string;
  icon: LucideIcon;
  children: LeafItem[];
}

const MAIN: NavItem[] = [
  {
    to: "/v2/command-center/conversations",
    match: "/v2/command-center",
    label: "Command Center",
    icon: Sparkle,
  },
  { to: "/v2/transactions", search: { period: "month" }, label: "Bill payments", icon: CreditCard },
  { to: "/v2/customers", label: "Clients", icon: Users },
  { to: "/v2/refunds", label: "Refunds", icon: Undo2 },
  { to: "/v2/disputes", label: "Disputes", icon: Flag },
  { to: "/v2/payouts", label: "Payouts", icon: CircleArrowDown },
];

const PRODUCTS: (NavItem | NavGroup)[] = [
  { to: "/v2/payment-pages", label: "Payment links", icon: Store },
  {
    label: "Transfers",
    icon: Send,
    children: [
      { to: "/v2/transfers/single", match: "/v2/transfers", label: "Transfers" },
      { to: "/v2/transfer-recipients", label: "Recipients" },
      { to: "/v2/balance/history", match: "/v2/balance", label: "Balance history" },
    ],
  },
  {
    label: "Internet plans",
    icon: RefreshCw,
    children: [
      { to: "/v2/plans", label: "Internet plans" },
      { to: "/v2/subscribers", label: "Subscribers" },
      { to: "/v2/subscriptions", label: "Subscriptions" },
    ],
  },
  {
    label: "Split payments",
    icon: Split,
    children: [
      { to: "/v2/transaction-splits", label: "Transaction splits" },
      { to: "/v2/subaccounts", label: "Subaccounts" },
    ],
  },
];

const FOOTER: NavItem[] = [
  { to: "/v2/audit-logs", label: "Audit logs", icon: ShieldCheck },
  { to: "/v2/developers", label: "Developers", icon: Code2 },
];

const isGroup = (item: NavItem | NavGroup): item is NavGroup => "children" in item;

function isActive(pathname: string, item: LeafItem) {
  const base = item.match ?? item.to;
  const path = pathname.replace(/\/$/, "");
  return path === base || path.startsWith(`${base}/`);
}

const itemCls = (active: boolean) =>
  cn(
    "flex h-[36px] w-full items-center gap-[11px] rounded-[8px] px-[10px] text-[15px] transition-colors",
    active
      ? "bg-lv-rail-accent font-medium text-white"
      : "text-white/85 hover:bg-white/[0.06] hover:text-white",
  );

function NavRow({ item, pathname }: { item: NavItem; pathname: string }) {
  const active = isActive(pathname, item);
  return (
    <Link
      to={item.to}
      {...(item.search ? { search: item.search } : {})}
      aria-current={active ? "page" : undefined}
      className={itemCls(active)}
    >
      <item.icon size={18} strokeWidth={1.6} className="shrink-0" aria-hidden />
      <span className="truncate">{item.label}</span>
    </Link>
  );
}

function NavGroupRow({
  group,
  pathname,
  open,
  onToggle,
}: {
  group: NavGroup;
  pathname: string;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <div>
      <button type="button" onClick={onToggle} aria-expanded={open} className={itemCls(false)}>
        <group.icon size={18} strokeWidth={1.6} className="shrink-0" aria-hidden />
        <span className="flex-1 truncate text-left">{group.label}</span>
        <ChevronDown
          size={15}
          className={cn("shrink-0 text-white/50 transition-transform", open && "rotate-180")}
          aria-hidden
        />
      </button>
      {open ? (
        <div className="pb-[2px]">
          {group.children.map((child) => {
            const active = isActive(pathname, child);
            return (
              <Link
                key={child.to}
                to={child.to}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-[34px] items-center rounded-[8px] pl-[39px] pr-[10px] text-[15px] transition-colors",
                  active
                    ? "bg-lv-rail-accent font-medium text-white"
                    : "text-white/85 hover:bg-white/[0.06] hover:text-white",
                )}
              >
                <span className="truncate">{child.label}</span>
              </Link>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

/** Business name and ID at the top of the rail, with the switcher behind it. */
function BusinessMenu() {
  const { user, signIn } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [businesses, setBusinesses] = useState<BusinessSummary[]>([]);
  const [switching, setSwitching] = useState(false);

  const name = user?.merchant?.trading_name ?? user?.name ?? "Your business";

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    authApi.businesses.list().then(
      (res) => !cancelled && setBusinesses(res.businesses),
      () => !cancelled && setBusinesses([]),
    );
    return () => {
      cancelled = true;
    };
  }, [open]);

  // The dashboard gate decides where the new session belongs: this live
  // dashboard if that business is approved, onboarding if it is not.
  const adopt = (token: string, next: ApiUser, tradingName: string) => {
    signIn(token, next);
    void queryClient.invalidateQueries();
    void navigate({ to: "/dashboard" });
    toast.success(`Switched to ${tradingName}`);
  };

  const switchTo = async (b: BusinessSummary) => {
    if (!b.merchant_id || b.current || switching) return;
    setSwitching(true);
    try {
      const res = await authApi.businesses.switch(b.merchant_id);
      adopt(res.token, res.user, b.trading_name);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Could not switch business");
    } finally {
      setSwitching(false);
    }
  };

  return (
    <>
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger className="flex w-full items-center gap-[10px] rounded-[10px] px-[8px] py-[8px] text-left transition-colors hover:bg-white/[0.06] focus:outline-none focus-visible:ring-2 focus-visible:ring-lv-rail-accent/70">
          <span className="grid size-[32px] shrink-0 place-items-center rounded-[8px] bg-lv-rail-accent text-[14px] font-semibold text-white">
            {name.trim().charAt(0).toUpperCase() || "?"}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[14px] font-semibold uppercase leading-[18px] text-white">
              {name}
            </span>
            <span className="numeric block truncate text-[13px] leading-[17px] text-white/60">
              {user?.merchant?.id ?? "—"}
            </span>
          </span>
          <ChevronsUpDown size={15} className="shrink-0 text-white/60" aria-hidden />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-[248px]">
          <DropdownMenuLabel className="text-[12px] font-normal text-lv-muted">
            Your businesses
          </DropdownMenuLabel>
          {businesses.length === 0 ? (
            <p className="px-[8px] py-[6px] text-[13px] text-lv-muted">Loading…</p>
          ) : (
            businesses.map((b) => (
              <DropdownMenuItem
                key={b.merchant_id ?? b.trading_name}
                disabled={switching}
                onSelect={(e) => {
                  e.preventDefault();
                  void switchTo(b);
                }}
                className="justify-between gap-[8px] text-[13px]"
              >
                <span className="min-w-0">
                  <span className={cn("block truncate", b.current && "font-medium")}>
                    {b.trading_name}
                  </span>
                  {b.status && !["active", "approved"].includes(b.status) ? (
                    <span className="block text-[11px] text-lv-amber">In review</span>
                  ) : null}
                </span>
                {b.current ? <Check size={14} className="shrink-0 text-lv-blue" /> : null}
              </DropdownMenuItem>
            ))
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            // A new business starts with its compliance profile, on a page.
            onSelect={() => void navigate({ to: "/businesses/new" })}
            className="gap-[8px] text-[13px] text-lv-blue"
          >
            <Plus size={14} /> Add a new business
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}

const TINTS = ["#d6453d", "#2563eb", "#3b6fd4", "#b7621b", "#7c4dbd", "#3b82f6"];

function initials(name: string) {
  return (
    name
      .split(/[\s@.]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]!.toUpperCase())
      .join("") || "?"
  );
}

/** The signed-in person at the foot of the rail, with account links and sign-out. */
function PersonMenu() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);
  const [leaving, setLeaving] = useState(false);

  const name = user?.name ?? "You";
  const first = name.split(" ")[0] ?? name;
  const tint =
    TINTS[[...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % TINTS.length];

  const logout = async () => {
    if (leaving) return;
    setLeaving(true);
    await signOut();
    try {
      Object.keys(localStorage).forEach((k) => {
        if (!k.startsWith("pf-env") && !k.startsWith("pf-live:")) localStorage.removeItem(k);
      });
      sessionStorage.clear();
    } catch {
      /* storage unavailable */
    }
    void navigate({ to: "/" });
  };

  const links: { to: string; label: string; icon: LucideIcon }[] = [
    { to: "/v2/settings", label: "Settings", icon: Settings },
    { to: "/v2/settings/profile", label: "Profile", icon: User },
    { to: "/v2/settings/authentication", label: "Authentication", icon: KeyRound },
    { to: "/v2/settings/team", label: "Team", icon: UsersRound },
  ];

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger className="flex h-[38px] w-full items-center gap-[10px] rounded-[8px] px-[8px] text-left text-[15px] text-white/85 transition-colors hover:bg-white/[0.06] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-lv-rail-accent/70">
          <span
            aria-hidden
            className="grid size-[22px] shrink-0 place-items-center rounded-full text-[10px] font-semibold text-white"
            style={{ background: tint }}
          >
            {initials(name)}
          </span>
          <span className="min-w-0 flex-1 truncate">{first}</span>
          <ChevronRight size={15} className="shrink-0 text-white/50" aria-hidden />
        </DropdownMenuTrigger>
        <DropdownMenuContent side="right" align="end" className="w-[240px]">
          <DropdownMenuLabel className="font-normal">
            <span className="block truncate text-[13px] font-medium text-lv-text">{name}</span>
            <span className="block truncate text-[12px] text-lv-muted">{user?.email}</span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          {links.map((l) => (
            <DropdownMenuItem key={l.to} asChild className="gap-[10px] text-[13px]">
              <Link to={l.to}>
                <l.icon size={15} strokeWidth={1.7} className="text-lv-muted" />
                {l.label}
              </Link>
            </DropdownMenuItem>
          ))}
          <DropdownMenuItem asChild className="gap-[10px] text-[13px]">
            <Link to="/dashboard">
              <LayoutDashboard size={15} strokeWidth={1.7} className="text-lv-muted" />
              Back to dashboard
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild className="gap-[10px] text-[13px]">
            <Link to="/docs">
              <BookOpen size={15} strokeWidth={1.7} className="text-lv-muted" />
              Documentation
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onSelect={() => setConfirming(true)}
            className="gap-[10px] rounded-[6px] bg-lv-red/10 text-[13px] font-semibold text-lv-red hover:bg-lv-red/15 focus:bg-lv-red/15 focus:text-lv-red"
          >
            <LogOut size={15} strokeWidth={2} />
            Log out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Signing out ends the session on the server, so it asks first. */}
      <AlertDialog open={confirming} onOpenChange={(next) => !leaving && setConfirming(next)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Log out of ICOLINK?</AlertDialogTitle>
            <AlertDialogDescription>
              You&apos;ll be signed out of this browser and sent back to the home page.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={leaving}>Stay signed in</AlertDialogCancel>
            <AlertDialogAction
              disabled={leaving}
              onClick={(e) => {
                e.preventDefault();
                void logout();
              }}
              className="bg-lv-red text-white hover:bg-lv-red/90"
            >
              {leaving ? "Logging out…" : "Log out"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function Rail({ pathname }: { pathname: string }) {
  // A group opens by itself when one of its pages is showing.
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const groupOpen = (g: NavGroup) => open[g.label] ?? g.children.some((c) => isActive(pathname, c));

  return (
    <div className="flex h-full flex-col px-[10px] pb-[10px] pt-[10px]">
      <BusinessMenu />
      <nav aria-label="Main" className="custom-scrollbar mt-[14px] min-h-0 flex-1 overflow-y-auto">
        <div className="space-y-[2px]">
          {MAIN.map((item) => (
            <NavRow key={item.to} item={item} pathname={pathname} />
          ))}
        </div>
        <p className="mb-[6px] mt-[22px] px-[10px] text-[13px] text-white/55">Products</p>
        <div className="space-y-[2px]">
          {PRODUCTS.map((item) =>
            isGroup(item) ? (
              <NavGroupRow
                key={item.label}
                group={item}
                pathname={pathname}
                open={groupOpen(item)}
                onToggle={() => setOpen((prev) => ({ ...prev, [item.label]: !groupOpen(item) }))}
              />
            ) : (
              <NavRow key={item.to} item={item} pathname={pathname} />
            ),
          )}
        </div>
      </nav>
      <div className="shrink-0 space-y-[2px] pt-[10px]">
        {FOOTER.map((item) => (
          <NavRow key={item.to} item={item} pathname={pathname} />
        ))}
        <PersonMenu />
      </div>
    </div>
  );
}

function LiveModeSwitch() {
  const { mode, setMode } = useEnvMode();
  const live = mode === "live";
  return (
    <label className="flex cursor-pointer items-center gap-[10px] text-[14px] text-lv-text">
      <span className="hidden sm:inline">Live mode</span>
      <Switch
        checked={live}
        label="Live mode"
        onChange={(next) => {
          setMode(next ? "live" : "test");
          toast.success(next ? "Switched to live mode" : "Switched to test mode");
        }}
      />
    </label>
  );
}

function TestModeStrip() {
  const { mode, setMode } = useEnvMode();
  if (mode === "live") return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-[8px] border-b border-[#f3d9a8] bg-lv-amber-soft px-[16px] py-[8px] text-[13px] text-lv-amber">
      <span>
        <span className="font-semibold">Test mode.</span> Use your test keys (sk_test_…) to try
        payments without moving real money.
      </span>
      <button
        type="button"
        onClick={() => setMode("live")}
        className="font-semibold underline-offset-2 hover:underline"
      >
        Switch to live mode
      </button>
    </div>
  );
}

export function LiveShell() {
  return (
    <EnvProvider defaultMode="live" storageKey="pf-env-mode:v2">
      <TooltipProvider delayDuration={150}>
        <LiveFrame />
      </TooltipProvider>
    </EnvProvider>
  );
}

const RAIL_KEY = "pf-env-rail-collapsed";

function LiveFrame() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [drawer, setDrawer] = useState(false);
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(RAIL_KEY) === "1";
    } catch {
      return false;
    }
  });

  useEffect(() => setDrawer(false), [pathname]);

  const toggleRail = () => {
    // Phones and tablets get a drawer; desktops fold the rail away.
    if (window.matchMedia("(max-width: 1023px)").matches) {
      setDrawer(true);
      return;
    }
    setCollapsed((c) => {
      try {
        localStorage.setItem(RAIL_KEY, c ? "0" : "1");
      } catch {
        /* private mode */
      }
      return !c;
    });
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-lv-canvas font-sans text-[14px] text-lv-body">
      <aside
        className={cn(
          "hidden h-full w-[236px] shrink-0 bg-edb-navy lg:block",
          collapsed && "lg:hidden",
        )}
      >
        <Rail pathname={pathname} />
      </aside>

      {drawer ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            aria-label="Close navigation"
            className="absolute inset-0 bg-black/30"
            onClick={() => setDrawer(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-[260px] bg-edb-navy shadow-xl">
            <Rail pathname={pathname} />
          </aside>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Pure white with a hairline, like the homepage navbar. */}
        <header className="relative z-10 flex h-[56px] shrink-0 items-center gap-[12px] bg-white px-[12px] shadow-[0_1px_0_rgb(17_24_39/0.08)]">
          <button
            type="button"
            onClick={toggleRail}
            aria-label={collapsed ? "Show navigation" : "Hide navigation"}
            className="grid size-[32px] place-items-center rounded-[8px] text-lv-body transition-colors hover:bg-black/[0.05]"
          >
            <PanelLeft size={18} strokeWidth={1.6} />
          </button>
          {/* The main dashboard is home; the Command Center is a place to visit. */}
          <Link
            to="/dashboard"
            className="inline-flex h-[32px] items-center gap-[6px] rounded-[8px] px-[10px] text-[14px] text-lv-body transition-colors hover:bg-black/[0.05] hover:text-lv-text"
          >
            <ArrowLeft size={16} strokeWidth={1.8} aria-hidden />
            <span className="hidden sm:inline">Back to dashboard</span>
            <span className="sm:hidden">Dashboard</span>
          </Link>
          <span className="flex-1" />
          <LiveModeSwitch />
          <Link
            to="/v2/settings"
            aria-label="Settings"
            className={cn(
              "grid size-[32px] place-items-center rounded-[8px] transition-colors hover:bg-black/[0.05]",
              pathname.startsWith("/v2/settings") ? "text-lv-blue" : "text-lv-muted",
            )}
          >
            <Settings size={18} strokeWidth={1.6} />
          </Link>
        </header>

        <TestModeStrip />

        <main className="relative flex min-h-0 flex-1 flex-col">
          <Outlet />
          <ContentLoader className="bg-lv-canvas" />
        </main>
      </div>
    </div>
  );
}
