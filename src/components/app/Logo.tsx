import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <img
      src="/icolink-logo.png"
      alt="ICOLINK Technologies Limited"
      className={cn("h-12 w-auto shrink-0 object-contain", className)}
    />
  );
}
