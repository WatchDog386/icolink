import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { SETTINGS_GROUPS } from "@/components/app/live/settings";

export const Route = createFileRoute("/v2/settings/")({
  component: SettingsHome,
});

function SettingsHome() {
  return (
    <>
      {SETTINGS_GROUPS.map((group) => (
        <section key={group.label}>
          <h2 className="mb-[8px] text-[13px] font-medium text-lv-muted">{group.label}</h2>
          <div className="grid gap-[10px] sm:grid-cols-2">
            {group.links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="group flex items-start gap-[12px] rounded-[10px] border border-lv-line px-[16px] py-[14px] transition-colors hover:border-lv-blue/40 hover:bg-lv-blue-soft/40"
              >
                <span className="grid size-[34px] shrink-0 place-items-center rounded-[8px] bg-lv-soft text-lv-body group-hover:text-lv-blue">
                  <l.icon size={17} strokeWidth={1.6} aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[14px] font-medium text-lv-text">{l.label}</span>
                  <span className="mt-[2px] block text-[13px] leading-[18px] text-lv-muted">
                    {l.description}
                  </span>
                </span>
                <ChevronRight size={16} className="mt-[9px] shrink-0 text-lv-faint" aria-hidden />
              </Link>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
