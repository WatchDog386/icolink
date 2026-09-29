import { Link } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import { LinkIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface StatLink {
  to: string;
  search?: Record<string, string>;
}

/*
 * Solid stat cards with a darker "More info" footer, in four colours: blue,
 * green, yellow (dark text, as white fails on yellow) and red. The big icon
 * is the card's own colour, darkened. The merchant dashboard's insights and
 * the operator console's overview both use them.
 */
const STAT_TONES = {
  blue: "bg-[#0d6efd] text-white",
  green: "bg-[#198754] text-white",
  yellow: "bg-[#ffc107] text-[#1f2d3d]",
  red: "bg-[#dc3545] text-white",
} as const;

export function ColorStat({
  tone,
  icon: Icon,
  label,
  value,
  hint,
  link,
}: {
  tone: keyof typeof STAT_TONES;
  icon: LucideIcon;
  label: string;
  value: ReactNode;
  /** A short line under the label, e.g. "98% succeeded". */
  hint?: string;
  link: StatLink;
}) {
  return (
    <Link
      to={link.to}
      {...(link.search ? { search: link.search } : {})}
      className={cn(
        "group relative flex min-w-0 flex-col overflow-hidden rounded-[6px] shadow-[0_1px_3px_rgb(0_0_0/0.14)]",
        STAT_TONES[tone],
      )}
    >
      <div className="relative min-h-[96px] px-[14px] pb-[14px] pt-[12px]">
        <p className="numeric relative z-10 truncate pr-[64px] text-[26px] font-bold leading-[1.2]">
          {value}
        </p>
        <p className="relative z-10 mt-[10px] truncate text-[14px] font-medium">{label}</p>
        {hint ? (
          <p className="relative z-10 mt-[2px] truncate text-[12px] opacity-80">{hint}</p>
        ) : null}
        <Icon
          aria-hidden
          strokeWidth={2.2}
          className="absolute right-[14px] top-[14px] size-[60px] text-black/15 transition-transform duration-300 group-hover:scale-110"
        />
      </div>
      <span className="mt-auto flex items-center justify-center gap-[6px] bg-black/10 py-[5px] text-[14px] transition-colors group-hover:bg-black/15">
        More info <LinkIcon size={13} strokeWidth={2.2} aria-hidden />
      </span>
    </Link>
  );
}
