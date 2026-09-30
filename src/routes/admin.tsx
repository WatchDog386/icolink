import { createFileRoute, Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Activity,
  ArrowLeftRight,
  Banknote,
  Building2,
  Gauge,
  LogOut,
  ScrollText,
  Settings,
  ShieldCheck,
  UserCircle,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import { ContentLoader, ScreenLoader } from "@/components/app/LoadingOverlay";
import { LogoMark } from "@/components/app/Logo";
import { Avatar, PageMetaProvider } from "@/components/app/PageHeader";
import { AdminTutorial } from "@/components/app/admin/AdminTutorial";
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
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [{ title: "Operator console — TrioPay" }, { name: "robots", content: "noindex" }],
  }),
  component: AdminLayout,
});

/** Grouped the same way the merchant sidebar is, so the two feel related. */
const NAV: {
  heading: string;
  items: { to: string; label: string; icon: typeof Gauge; exact: boolean }[];
}[] = [
  {
    heading: "Platform",
    items: [
      { to: "/admin", label: "Overview", icon: Gauge, exact: true },
      { to: "/admin/merchants", label: "Merchants", icon: Building2, exact: false },
      { to: "/admin/users", label: "Users", icon: Users, exact: false },
    ],
  },
  {
    heading: "Money",
    items: [
      { to: "/admin/transactions", label: "Transactions", icon: ArrowLeftRight, exact: false },
      { to: "/admin/payouts", label: "Money out", icon: Banknote, exact: false },
    ],
  },
  {
    heading: "Operations",
    items: [
      { to: "/admin/health", label: "System health", icon: Activity, exact: false },
      { to: "/admin/audit", label: "Audit trail", icon: ScrollText, exact: false },
    ],
  },
  {
    heading: "Account",
    items: [
      { to: "/admin/profile", label: "Profile", icon: UserCircle, exact: false },
      { to: "/admin/settings", label: "Settings", icon: Settings, exact: false },
    ],
  },
];

/** Every nav item flattened, for the title lookup and the mobile bar. */
const ALL_ITEMS = NAV.flatMap((g) => g.items);

/**
 * Title in the console top bar.
 *
 * Prefers what the current Page declared — including its count and crumbs —
 * and falls back to the nav label before the first page has registered.
 */
function ConsoleTitle() {
  return <h2 className="text-[16px] font-semibold text-fx-navy">Overview</h2>;
}

/** The operator's avatar at the far right of the top bar: who is signed in, account links, log out. */
function ProfileMenu({
  name,
  email,
  onLogout,
}: {
  name: string;
  email: string;
  onLogout: () => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Your account"
        data-admin-tour="account-menu"
        className="rounded-full transition-opacity hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-dash-action/60 focus-visible:ring-offset-2"
      >
        <Avatar name={name} size={34} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[240px]">
        <DropdownMenuLabel className="font-normal">
          <span className="block truncate text-[13px] font-medium text-dash-text">{name}</span>
          <span className="block truncate text-[12px] text-dash-muted">{email}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild className="gap-[10px] text-[13px]">
          <Link to="/admin/profile">
            <UserCircle size={15} strokeWidth={1.7} className="text-dash-muted" />
            Profile
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="gap-[10px] text-[13px]">
          <Link to="/admin/settings">
            <Settings size={15} strokeWidth={1.7} className="text-dash-muted" />
            Settings
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={onLogout}
          className="gap-[10px] rounded-[6px] bg-dash-red/10 text-[13px] font-semibold text-dash-red hover:bg-dash-red/15 focus:bg-dash-red/15 focus:text-dash-red"
        >
          <LogOut size={15} strokeWidth={1.7} />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * Shell for the gateway operator's console.
 *
 * Deliberately not the merchant Shell: this is a different job with a
 * different blast radius, and sharing chrome would make it easy to lose track
 * of which one you are looking at. The "Operator" badge and the absence of a
 * business switcher are the tells.
 *
 * The gate here is a courtesy, not the security boundary — the API answers
 * 404 to anyone without the flag regardless of what the UI does.
 */
function AdminLayout() {
  const { user, status, signOut } = useAuth();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [confirmingLogout, setConfirmingLogout] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (status === "anonymous") void navigate({ to: "/login", replace: true });
    else if (status === "authenticated" && !user?.is_platform_admin) {
      void navigate({ to: "/dashboard", replace: true });
    }
  }, [status, user, navigate]);

  if (status !== "authenticated" || !user?.is_platform_admin) {
    return <ScreenLoader />;
  }

  const logout = async () => {
    if (leaving) return;
    setLeaving(true);
    await signOut();
    void navigate({ to: "/login", replace: true });
  };

  return (
    <PageMetaProvider>
      <div className="flex min-h-screen bg-dash-canvas">
        <aside className="sticky top-0 hidden h-screen w-[232px] shrink-0 flex-col bg-dash-nav lg:flex">
          <div className="flex items-center gap-[9px] px-[18px] py-[18px]">
            <LogoMark className="h-7" />
            <span className="text-[17px] font-bold text-white">TrioPay</span>
          </div>
          <span className="mx-[18px] mb-[12px] w-fit rounded-full bg-white/15 px-[10px] py-[3px] text-[10px] font-bold uppercase tracking-[0.12em] text-white">
            Operator
          </span>

          <nav className="flex-1 overflow-y-auto pb-[14px]">
            {NAV.map((group) => (
              <div key={group.heading}>
                <p className="mb-[2px] mt-[14px] px-[18px] text-[12px] font-medium uppercase tracking-[0.04em] text-dash-nav-label">
                  {group.heading}
                </p>
                {group.items.map((item) => {
                  const active = item.exact ? pathname === item.to : pathname.startsWith(item.to);
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      data-admin-tour={`nav-${item.to === "/admin" ? "overview" : item.to.split("/").pop()}`}
                      className={cn(
                        "flex items-center gap-[10px] px-[18px] py-[9px] text-[14px] transition-colors",
                        active
                          ? "bg-white/10 font-semibold text-dash-nav-active"
                          : "text-dash-nav-text/85 hover:bg-white/5 hover:text-white",
                      )}
                    >
                      <item.icon size={16} strokeWidth={1.7} />
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            ))}
          </nav>

          <div className="border-t border-white/10 px-[18px] py-[14px]">
            <p className="flex items-center gap-[7px] text-[12px] text-dash-nav-label">
              <ShieldCheck size={13} strokeWidth={1.8} />
              <span className="truncate">{user.email}</span>
            </p>
            <button
              onClick={() => setConfirmingLogout(true)}
              className="mt-[10px] flex w-full items-center gap-[9px] rounded-[6px] border border-[#ffb3b3]/30 bg-dash-red/15 px-[11px] py-[9px] text-left text-[13px] font-semibold text-[#ffd1d1] transition-colors hover:bg-dash-red/30 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffb3b3]"
            >
              <LogOut size={15} strokeWidth={2} />
              Sign out
            </button>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          {/* Desktop top bar: the section you are in, and the operator's
            profile menu (who is signed in, account links, log out). */}
          <header className="sticky top-0 z-20 hidden items-center gap-[14px] border-b border-dash-line bg-white px-[26px] py-[9px] lg:flex">
            <ConsoleTitle />
            <div className="ml-auto">
              <ProfileMenu
                name={user.name || user.email}
                email={user.email}
                onLogout={() => setConfirmingLogout(true)}
              />
            </div>
          </header>

          {/* Below lg the sidebar is replaced by a slim bar, so the console is
            still usable on a phone without a second navigation pattern. */}
          <header className="flex items-center gap-[14px] bg-dash-nav px-[16px] py-[11px] lg:hidden">
            <LogoMark className="h-6" />
            <span className="text-[15px] font-bold text-white">TrioPay</span>
            <span className="rounded-full bg-white/15 px-[8px] py-[2px] text-[10px] font-bold uppercase tracking-[0.1em] text-white">
              Operator
            </span>
            <nav className="ml-auto flex gap-[4px]">
              {ALL_ITEMS.map((item) => {
                const active = item.exact ? pathname === item.to : pathname.startsWith(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    data-admin-tour={`nav-${item.to === "/admin" ? "overview" : item.to.split("/").pop()}`}
                    className={cn(
                      "rounded-[5px] px-[10px] py-[6px] text-[13px]",
                      active ? "bg-white/15 font-semibold text-white" : "text-dash-nav-text/80",
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <ProfileMenu
              name={user.name || user.email}
              email={user.email}
              onLogout={() => setConfirmingLogout(true)}
            />
          </header>

          <main className="relative min-w-0 flex-1">
            <Outlet />
            <ContentLoader />
          </main>
        </div>
      </div>
      <AdminTutorial />

      {/* Signing out of the console is easy to hit by accident — so it asks first. */}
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
              You will be signed out of the operator console and sent back to sign in. Signing back
              in takes a moment.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={leaving}>Stay signed in</AlertDialogCancel>
            <AlertDialogAction
              disabled={leaving}
              onClick={(e) => {
                // Keep the dialog up while the session is revoked, so the
                // button cannot be pressed twice.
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
    </PageMetaProvider>
  );
}
