import { Link, useRouterState } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import { CircleArrowDown, CreditCard, House, LayoutGrid, Users } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { cn } from "@/lib/utils";

/*
 * The dashboard on a phone (below `md`): a bottom tab bar for the pages used
 * most, and "More" for everything else in a bottom sheet. Tablets and desktops
 * keep the sidebar. Shell.tsx renders both; the sidebar's groups feed the sheet.
 */

export interface MobileNavItem {
  to?: string;
  label: string;
  icon: LucideIcon;
}

export interface MobileNavGroup {
  label?: string;
  items: MobileNavItem[];
}

const TABS: (MobileNavItem & { to: string })[] = [
  { to: "/dashboard", label: "Home", icon: House },
  { to: "/dashboard/transactions", label: "Transactions", icon: CreditCard },
  { to: "/dashboard/payouts", label: "Payouts", icon: CircleArrowDown },
  { to: "/dashboard/customers", label: "Customers", icon: Users },
];

function isActive(pathname: string, to?: string) {
  if (!to) return false;
  if (to === "/dashboard") return pathname === to || pathname === `${to}/`;
  return pathname === to || pathname.startsWith(`${to}/`);
}

export function MobileNav({
  groups,
  more,
  businessSwitcher,
}: {
  /** The sidebar's groups, shown in the More sheet. */
  groups: MobileNavGroup[];
  /** Settings, audit logs and the like, listed under "Account" in the sheet. */
  more: MobileNavItem[];
  /** The business name and switcher, at the top of the sheet. */
  businessSwitcher: ReactNode;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);

  // Close the sheet once a page is picked.
  useEffect(() => setOpen(false), [pathname]);

  const onTab = TABS.some((t) => isActive(pathname, t.to));
  const sheetGroups: MobileNavGroup[] = [
    ...groups
      .map((g) => ({
        ...g,
        items: g.items.filter((item) => !TABS.some((t) => t.to === item.to)),
      }))
      .filter((g) => g.items.length > 0),
    { label: "Account", items: more },
  ];

  return (
    <>
      <nav
        aria-label="Main"
        className="grid shrink-0 grid-cols-5 border-t border-dash-line bg-white pb-[max(env(safe-area-inset-bottom),6px)] md:hidden"
      >
        {TABS.map((tab) => (
          <TabButton
            key={tab.to}
            item={tab}
            active={isActive(pathname, tab.to)}
            render={(children, className) => (
              <Link
                to={tab.to}
                aria-current={isActive(pathname, tab.to) ? "page" : undefined}
                className={className}
              >
                {children}
              </Link>
            )}
          />
        ))}
        <TabButton
          item={{ label: "More", icon: LayoutGrid }}
          active={open || !onTab}
          render={(children, className) => (
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-haspopup="dialog"
              aria-expanded={open}
              className={className}
            >
              {children}
            </button>
          )}
        />
      </nav>

      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerContent className="max-h-[85dvh] md:hidden">
          <DrawerHeader className="sr-only">
            <DrawerTitle>More</DrawerTitle>
            <DrawerDescription>Every page in your dashboard</DrawerDescription>
          </DrawerHeader>
          <div className="overflow-y-auto px-[16px] pb-[max(env(safe-area-inset-bottom),20px)] pt-[8px]">
            <div className="overflow-visible rounded-[12px] bg-dash-nav">{businessSwitcher}</div>
            {sheetGroups.map((group, gi) => (
              <section key={group.label ?? `g-${gi}`} className="mt-[20px]">
                {group.label ? (
                  <h3 className="mb-[8px] px-[2px] text-[12px] font-medium uppercase tracking-[0.06em] text-dash-muted">
                    {group.label}
                  </h3>
                ) : null}
                <div className="grid grid-cols-3 gap-[8px]">
                  {group.items.map((item) =>
                    item.to ? (
                      <Link
                        key={item.label}
                        to={item.to}
                        className={cn(
                          "flex min-h-[84px] flex-col items-center justify-center gap-[8px] rounded-[12px] border px-[6px] py-[12px] text-center transition-colors active:bg-dash-canvas",
                          isActive(pathname, item.to)
                            ? "border-dash-green/40 bg-dash-green/[0.06] text-dash-green"
                            : "border-dash-line text-dash-text",
                        )}
                      >
                        <item.icon size={22} strokeWidth={1.7} aria-hidden />
                        <span className="text-[12px] leading-[15px]">{item.label}</span>
                      </Link>
                    ) : null,
                  )}
                </div>
              </section>
            ))}
          </div>
        </DrawerContent>
      </Drawer>
    </>
  );
}

function TabButton({
  item,
  active,
  render,
}: {
  item: MobileNavItem;
  active: boolean;
  render: (children: ReactNode, className: string) => ReactNode;
}) {
  const Icon = item.icon;
  return render(
    <>
      <span
        className={cn(
          "grid h-[30px] w-[52px] place-items-center rounded-full transition-colors",
          active ? "bg-dash-green/[0.12] text-dash-green" : "text-dash-muted",
        )}
      >
        <Icon size={21} strokeWidth={active ? 2.1 : 1.7} aria-hidden />
      </span>
      <span
        className={cn(
          "text-[11px] leading-[14px]",
          active ? "font-semibold text-dash-text" : "text-dash-muted",
        )}
      >
        {item.label}
      </span>
    </>,
    "flex flex-col items-center gap-[3px] pb-[4px] pt-[8px]",
  );
}
