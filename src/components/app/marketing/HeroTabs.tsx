import { Link } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type HeroTab = {
  icon: LucideIcon;
  label: string;
  to: string;
  params?: Record<string, string> | undefined;
  hash?: string | undefined;
  current?: boolean;
  /** Starts a new group after a hairline, as the header dropdown splits its columns. */
  groupStart?: boolean;
};

/**
 * A section's menu repeated across the top of its hero, as forex.com's icon
 * submenu: a row of outlined tiles, icon over label, up to 154px wide. The
 * current tile (and any hovered one) fills white with navy type, rather than
 * the reference's bright navy, which vanished into the blue heroes behind it.
 * The current tile also sets its label bold. Sits on a dark hero; `tone
 * "light"` is the reference's light-theme hero, with navy outlines that fill
 * navy on hover.
 *
 * Below lg the tiles keep a fixed width and the row scrolls sideways;
 * `centered` centres the row from lg, where every tile fits.
 *
 * Hash links set `includeHash`, so the router only marks the one matching the
 * address as the current page, not every link to the same path.
 */
export function HeroTabs({
  label,
  tabs,
  centered = false,
  tone = "dark",
}: {
  label: string;
  tabs: HeroTab[];
  centered?: boolean;
  tone?: "dark" | "light";
}) {
  return (
    <nav
      aria-label={label}
      className="-mx-[16px] overflow-x-auto px-[16px] pt-[30px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      <ul className={cn("flex gap-[10px]", centered && "lg:justify-center")}>
        {tabs.map((t) => {
          const current = t.current ?? false;
          const cls = cn(
            "flex h-full flex-col items-center rounded-[4px] border-2 px-[8px] pb-[10px] text-center text-[14px] leading-[18px] transition-all duration-300",
            tone === "dark"
              ? cn(
                  "border-white",
                  current
                    ? "bg-white font-semibold text-fx-navy shadow-[0_3px_10px_rgb(0_0_0/0.3)]"
                    : "text-white hover:bg-white hover:text-fx-navy",
                )
              : cn(
                  "border-fx-navy",
                  current
                    ? "bg-fx-navy font-semibold text-white shadow-[0_3px_10px_rgb(0_0_0/0.2)]"
                    : "text-fx-navy hover:bg-fx-navy hover:text-white",
                ),
          );
          const inner = (
            <>
              <span className="grid h-[40px] place-items-center">
                <t.icon className="size-[20px]" strokeWidth={1.8} aria-hidden />
              </span>
              {t.label}
            </>
          );
          return (
            <li
              key={t.label}
              className={cn(
                "w-[128px] shrink-0 lg:w-auto lg:max-w-[154px] lg:flex-1",
                t.groupStart && "ml-[4px] border-l border-white/25 pl-[14px]",
              )}
            >
              {t.params ? (
                <Link to={t.to} params={t.params} className={cls}>
                  {inner}
                </Link>
              ) : t.hash ? (
                <Link to={t.to} hash={t.hash} activeOptions={{ includeHash: true }} className={cls}>
                  {inner}
                </Link>
              ) : (
                <Link
                  to={t.to}
                  activeOptions={{ includeHash: true }}
                  aria-current={current ? "page" : undefined}
                  className={cls}
                >
                  {inner}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
