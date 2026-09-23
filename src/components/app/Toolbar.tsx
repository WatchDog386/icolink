import { Check, ChevronDown, Filter, LayoutGrid, List, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

/*
 * Toolbar controls for <Page filters>, after Paystack's list pages:
 * "All Accounts ⌄  All Time ⌄  ⏷ Filters | [Search reference]".
 */

export interface Option<T extends string = string> {
  value: T;
  label: string;
}

const menuCls =
  "min-w-[200px] rounded-[4px] border-dash-line p-[6px] shadow-[0_8px_24px_rgb(0_0_0/0.08)]";
const itemCls =
  "flex cursor-pointer items-center justify-between gap-3 rounded-[3px] px-[12px] py-[9px] text-[14px] text-dash-text focus:bg-[#f5f5f5] focus:text-dash-text";
/** The grey boxed trigger Paystack uses for "Filter ▾" on newer pages. */
const boxCls =
  "inline-flex h-[36px] items-center gap-[8px] rounded-[4px] border border-dash-line bg-[#f7f7f7] px-[14px] text-[14px] font-medium text-dash-text transition-colors hover:bg-[#efefef]";

/** "All Time ⌄" — a plain-text dropdown. `prefix` renders "Sort By: Date Created ⌄". */
export function ToolbarSelect<T extends string>({
  value,
  options,
  onChange,
  prefix,
  label,
  variant = "text",
}: {
  value: T;
  options: Option<T>[];
  onChange: (value: T) => void;
  prefix?: string;
  /** Accessible name when the visible text alone is ambiguous. */
  label?: string;
  variant?: "text" | "box";
}) {
  const current = options.find((o) => o.value === value);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={label}
        className={cn(
          variant === "box"
            ? boxCls
            : "inline-flex h-[36px] items-center gap-[6px] text-[15px] font-medium text-dash-text outline-none transition-colors hover:text-black focus-visible:underline",
        )}
      >
        {prefix ? <span className="font-semibold">{prefix}</span> : null}
        <span className={prefix ? "font-normal text-dash-muted" : undefined}>
          {current?.label ?? value}
        </span>
        <ChevronDown size={15} strokeWidth={2} aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className={menuCls}>
        {options.map((o) => (
          <DropdownMenuItem key={o.value} onSelect={() => onChange(o.value)} className={itemCls}>
            {o.label}
            {o.value === value ? <Check size={15} className="text-dash-green" /> : null}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export interface FilterField {
  id: string;
  label: string;
  /** The first option should be the "any" choice with value "". */
  options: Option[];
}

/**
 * "⏷ Filters" — opens a panel of selects with Clear / Apply, like Paystack's.
 * Once something is applied the trigger turns green and names it
 * ("Filtered by Status"), which is how Paystack signals an active filter.
 */
export function FilterMenu({
  fields,
  values,
  onApply,
  variant = "text",
}: {
  fields: FilterField[];
  values: Record<string, string>;
  onApply: (values: Record<string, string>) => void;
  variant?: "text" | "box";
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(values);
  const active = fields.filter((f) => values[f.id]);
  // The boxed trigger sits in tight list columns, so it only counts active
  // filters; the text trigger names them, as Paystack's toolbar does.
  const label =
    variant === "box"
      ? active.length
        ? `Filter (${active.length})`
        : "Filter"
      : active.length
        ? `Filtered by ${active.map((f) => f.label).join(", ")}`
        : "Filters";

  return (
    <Popover
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (o) setDraft(values);
      }}
    >
      <PopoverTrigger
        className={cn(
          variant === "box"
            ? boxCls
            : "inline-flex h-[36px] items-center gap-[8px] text-[15px] outline-none transition-colors focus-visible:underline",
          variant === "text" && (active.length ? "text-dash-green" : "text-dash-muted"),
          variant === "text" && "hover:text-dash-text",
        )}
      >
        {variant === "text" ? <Filter size={15} strokeWidth={0} fill="currentColor" /> : null}
        <span className="max-w-[220px] truncate">{label}</span>
        {variant === "box" ? <ChevronDown size={15} aria-hidden /> : null}
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-[300px] rounded-[4px] border-dash-line p-0 shadow-[0_8px_24px_rgb(0_0_0/0.08)]"
      >
        <div className="space-y-[16px] p-[20px]">
          {fields.map((f) => (
            <label key={f.id} className="block">
              <span className="text-[13px] text-dash-muted">{f.label}</span>
              <select
                value={draft[f.id] ?? ""}
                onChange={(e) => setDraft((d) => ({ ...d, [f.id]: e.target.value }))}
                className="mt-[6px] h-[38px] w-full rounded-[4px] border border-[#dedede] bg-white px-[10px] text-[14px] text-dash-text outline-none focus:border-dash-blue"
              >
                {f.options.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
        <div className="flex items-center justify-between border-t border-dash-line px-[20px] py-[14px]">
          <button
            type="button"
            onClick={() => {
              const cleared = Object.fromEntries(fields.map((f) => [f.id, ""]));
              setDraft(cleared);
              onApply(cleared);
              setOpen(false);
            }}
            className="text-[14px] text-dash-muted transition-colors hover:text-dash-text"
          >
            Clear filters
          </button>
          <button
            type="button"
            onClick={() => {
              onApply(draft);
              setOpen(false);
            }}
            className="h-[34px] rounded-[4px] bg-dash-action px-[16px] text-[14px] font-medium text-white transition-colors hover:bg-dash-action-hover"
          >
            Apply filter
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

/** The bordered search box. Search applies as you type. */
export function SearchField({
  value,
  onChange,
  placeholder,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  className?: string;
}) {
  return (
    <label className={cn("block w-full sm:w-[260px]", className)}>
      <span className="sr-only">{placeholder}</span>
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-[36px] w-full rounded-[3px] border border-[#e3e3e3] bg-white px-[12px] text-[14px] text-dash-text outline-none transition-colors placeholder:text-dash-faint focus:border-dash-blue/60"
      />
    </label>
  );
}

/** The hairline between filters and search. */
export function ToolbarDivider() {
  return <span aria-hidden className="hidden h-[40px] w-px bg-dash-line sm:block" />;
}

/** "Status: Active ×" — an applied filter you can drop with one click. */
export function FilterChip({ label, onClear }: { label: string; onClear: () => void }) {
  return (
    <button
      type="button"
      onClick={onClear}
      aria-label={`Remove filter ${label}`}
      className="inline-flex h-[34px] items-center gap-[10px] rounded-full border border-[#e0e0e0] bg-white px-[16px] text-[14px] font-medium text-dash-text transition-colors hover:border-dash-muted"
    >
      {label}
      <X size={13} strokeWidth={2.2} className="text-dash-muted" aria-hidden />
    </button>
  );
}

export function FilterChips({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-[10px]">{children}</div>;
}

/** Grid / list switch, as on Products. */
export function ViewToggle({
  value,
  onChange,
}: {
  value: "grid" | "list";
  onChange: (value: "grid" | "list") => void;
}) {
  return (
    <div
      role="group"
      aria-label="Layout"
      className="inline-flex h-[36px] overflow-hidden rounded-[4px] border border-dash-line"
    >
      {(
        [
          ["grid", LayoutGrid, "Grid view"],
          ["list", List, "List view"],
        ] as const
      ).map(([v, Icon, name]) => (
        <button
          key={v}
          type="button"
          onClick={() => onChange(v)}
          aria-label={name}
          aria-pressed={value === v}
          className={cn(
            "grid w-[40px] place-items-center transition-colors",
            value === v ? "bg-white text-dash-text" : "bg-[#f3f3f3] text-dash-faint",
          )}
        >
          <Icon size={18} strokeWidth={1.8} />
        </button>
      ))}
    </div>
  );
}

/**
 * A button that opens a short menu, e.g. the green "Export CSV ▾".
 * `trigger` is rendered as the menu's trigger, so pass a <Button>.
 */
export function MenuButton({
  trigger,
  items,
  align = "end",
}: {
  trigger: ReactNode;
  items: { label: string; onSelect: () => void; danger?: boolean }[];
  align?: "start" | "end";
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent align={align} className={menuCls}>
        {items.map((i) => (
          <DropdownMenuItem
            key={i.label}
            onSelect={i.onSelect}
            className={cn(itemCls, i.danger && "text-dash-red focus:text-dash-red")}
          >
            {i.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** The small filled "▾" Paystack puts after "Export CSV" and the account icon. */
export function Caret({ className }: { className?: string }) {
  return (
    <svg
      width="9"
      height="5"
      viewBox="0 0 9 5"
      aria-hidden
      className={cn("shrink-0 fill-current", className)}
    >
      <path d="M0 0h9L4.5 5z" />
    </svg>
  );
}
