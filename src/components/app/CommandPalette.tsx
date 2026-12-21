import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { CreditCard, Layers, Receipt, Search, UserPlus } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@/components/ui/command";
import { bottomNav, merchantNav } from "@/components/app/Shell";
import { useEnvMode } from "@/components/app/EnvMode";
import { toPayment } from "@/lib/classic-data";
import { liveApi } from "@/lib/live-api";
import { customerName, formatMoney } from "@/lib/mock";
import { StatusText } from "@/components/app/StatusPill";

const ACTIONS = [
  {
    id: "plan",
    label: "Create an internet plan",
    hint: "Fibre, wireless or hotspot",
    icon: Layers,
    to: "/dashboard/plans",
  },
  {
    id: "subscriber",
    label: "Add a subscriber",
    hint: "Assign an internet plan",
    icon: UserPlus,
    to: "/dashboard/subscribers",
  },
  {
    id: "payments",
    label: "Review bill payments",
    hint: "M-Pesa and bank",
    icon: CreditCard,
    to: "/dashboard/transactions",
  },
] as const;
/** ⌘K palette: navigate, add plans and subscribers, and jump to a bill payment. */
export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { mode, setMode } = useEnvMode();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    const onEvent = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("pf:open-palette", onEvent);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pf:open-palette", onEvent);
    };
  }, []);

  const go = useCallback(
    (to: string) => {
      setOpen(false);
      navigate({ to });
    },
    [navigate],
  );

  const openPayment = useCallback(
    (id: string) => {
      try {
        sessionStorage.setItem("pf:open-payment", id);
      } catch {
        /* noop */
      }
      go("/dashboard/transactions");
    },
    [go],
  );

  // The latest payments, fetched only while the palette is open.
  const recent = useQuery({
    queryKey: ["live", "payments", "palette"],
    queryFn: () => liveApi.payments({ per_page: 6 }),
    enabled: open,
  });
  const payments = (recent.data?.data ?? []).map(toPayment);

  // Everything in the sidebar, including account pages.
  const pages = [...merchantNav.flatMap((g) => g.items), ...bottomNav];

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Search plans, subscribers, bill payments…" />
      <CommandList>
        <CommandEmpty>No results. Try a page name or a bill payment reference.</CommandEmpty>

        <CommandGroup heading="Actions">
          {ACTIONS.map((a) => (
            <CommandItem key={a.id} onSelect={() => go(a.to)}>
              <a.icon className="size-4 text-gray-400" />
              <span className="font-medium">{a.label}</span>
              <span className="ml-auto hidden text-xs text-gray-400 sm:inline">{a.hint}</span>
            </CommandItem>
          ))}
          <CommandItem
            onSelect={() => {
              setMode(mode === "test" ? "live" : "test");
              setOpen(false);
            }}
          >
            <Receipt className="size-4 text-gray-400" />
            <span className="font-medium">Switch to {mode === "test" ? "Live" : "Test"} mode</span>
            <CommandShortcut>⇧⌘M</CommandShortcut>
          </CommandItem>
        </CommandGroup>

        <CommandGroup heading="Go to">
          {pages.map((p) => (
            <CommandItem key={p.to} onSelect={() => go(p.to!)}>
              <p.icon className="size-4 text-gray-400" />
              <span className="font-medium">{p.label}</span>
              <span className="numeric ml-auto text-[11px] text-gray-400">{p.to}</span>
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandGroup heading="Bill payments">
          {payments.map((p) => (
            <CommandItem key={p.id} onSelect={() => openPayment(p.id)}>
              <CreditCard className="size-4 text-gray-400" />
              <span className="numeric font-medium">{p.reference}</span>
              <span className="hidden text-xs text-gray-400 sm:inline">
                {customerName(p.customer)}
              </span>
              <span className="numeric ml-auto mr-2 text-xs font-medium">
                {formatMoney(p.amount, p.currency)}
              </span>
              <span className="text-xs">
                <StatusText status={p.status} />
              </span>
            </CommandItem>
          ))}
          <CommandItem onSelect={() => go("/dashboard/transactions")}>
            <Search className="size-4 text-gray-400" />
            <span className="font-medium">See all bill payments…</span>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}

export function openPalette() {
  window.dispatchEvent(new CustomEvent("pf:open-palette"));
}
