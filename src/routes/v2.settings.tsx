import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { SETTINGS_GROUPS } from "@/components/app/live/settings";
import { pageTitleCls } from "@/components/app/live/ui";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/v2/settings")({
  head: () => ({ meta: [{ title: "Settings — TrioPay" }] }),
  component: SettingsLayout,
});

/** One panel: the sections on the left, the chosen one on the right. */
function SettingsLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname }).replace(/\/$/, "");

  return (
    <section className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-white">
      <header className="flex h-[72px] shrink-0 items-center border-b border-lv-line px-[16px] sm:px-[20px]">
        <h1 className={pageTitleCls}>
          <Link to="/v2/settings" className="hover:text-lv-blue">
            Settings
          </Link>
        </h1>
      </header>
      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <nav
          aria-label="Settings"
          className="custom-scrollbar flex shrink-0 gap-[4px] overflow-x-auto border-b border-lv-line px-[12px] py-[10px] md:w-[220px] md:flex-col md:overflow-y-auto md:border-b-0 md:border-r md:py-[14px]"
        >
          {SETTINGS_GROUPS.map((group) => (
            <div key={group.label} className="flex shrink-0 gap-[4px] md:mb-[12px] md:flex-col">
              <p className="hidden px-[10px] pb-[4px] text-[12px] text-lv-muted md:block">
                {group.label}
              </p>
              {group.links.map((l) => {
                const base = l.match ?? l.to;
                const active = pathname === base || pathname.startsWith(`${base}/`);
                return (
                  <Link
                    key={l.to}
                    to={l.to}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex h-[32px] shrink-0 items-center whitespace-nowrap rounded-[8px] px-[10px] text-[14px] transition-colors",
                      active ? "bg-lv-blue-soft text-lv-blue" : "text-lv-text hover:bg-lv-soft",
                    )}
                  >
                    {l.label}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="custom-scrollbar min-h-0 min-w-0 flex-1 overflow-y-auto">
          <div className="mx-auto flex max-w-[860px] flex-col gap-[16px] px-[16px] py-[18px] sm:px-[24px] sm:py-[22px]">
            <Outlet />
          </div>
        </div>
      </div>
    </section>
  );
}
