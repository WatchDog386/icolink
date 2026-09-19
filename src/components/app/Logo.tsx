import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <img src="/logo.png" alt="PesaFlow logo" className={cn("h-12 w-auto shrink-0", className)} />
  );
}
