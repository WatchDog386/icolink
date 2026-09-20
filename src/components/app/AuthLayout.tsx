import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Check, Lock, ShieldCheck } from "lucide-react";
import { LogoMark } from "@/components/app/Logo";

export function AuthLayout({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <div className="min-h-screen relative bg-[#011b33] flex items-center justify-center px-4 py-12">
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage: "radial-gradient(rgb(255 255 255 / 0.14) 1px, transparent 1px)",
          backgroundSize: "22px 22px",
        }}
      />
      <div className="relative w-full max-w-[400px] z-10">
        <Link to="/" className="mb-8 flex items-center justify-center gap-2">
          <LogoMark />
          <span className="text-[17px] font-semibold text-white">PesaFlow</span>
        </Link>
        <h1 className="text-center text-[24px] font-semibold tracking-tight text-white">{title}</h1>
        <p className="mt-1.5 text-center text-[13.5px] leading-relaxed text-white/70">{subtitle}</p>
        <div className="mt-7 space-y-4">{children}</div>
        <div className="mt-6 border-t border-white/10 pt-5 text-center text-[13.5px] text-white/60">
          {footer}
        </div>
        <p className="mt-4 flex items-center justify-center gap-1.5 text-[11.5px] text-white/50">
          <Lock className="size-3" /> 256-bit TLS · Rate-limited · Audit-logged
        </p>
      </div>
    </div>
  );
}

export function TextField({
  label,
  type = "text",
  placeholder,
  hint,
}: {
  label: string;
  type?: string;
  placeholder?: string;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="text-[13px] font-semibold text-white/90">{label}</span>
      <input
        type={type}
        placeholder={placeholder}
        className="mt-1.5 h-11 w-full rounded-2xl border border-white/20 bg-white px-4 text-[14px] text-[#011b33] outline-none transition-all placeholder:text-white/40 focus:border-white/40 focus:ring-2 focus:ring-white/20"
      />
      {hint ? <span className="mt-1.5 block text-[12px] text-white/60">{hint}</span> : null}
    </label>
  );
}
