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
    <div className="grid min-h-screen bg-white lg:grid-cols-[1fr_1fr]">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-[#011b33] p-10 lg:flex">
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            backgroundImage: "radial-gradient(rgb(255 255 255 / 0.14) 1px, transparent 1px)",
            backgroundSize: "22px 22px",
          }}
        />
        <Link to="/" className="relative flex items-center gap-2.5">
          <LogoMark />
          <span className="font-display text-[17px] font-extrabold text-white">PesaFlow</span>
        </Link>
        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-emerald-300">
            <span className="size-1.5 rounded-full bg-emerald-400" /> Trusted by 2,000+ Kenyan
            businesses
          </span>
          <h2 className="mt-5 max-w-md text-[34px] font-extrabold leading-[1.1] text-white">
            Payments infrastructure built for Kenyan businesses.
          </h2>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/70">
            M-Pesa, Airtel Money and cards behind one API — with a ledger your auditors will love.
          </p>
          <ul className="mt-7 space-y-2.5 text-[14px] text-white/80">
            {[
              "T+1 settlement to M-Pesa or bank",
              "Signed webhooks with delivery logs",
              "Sandbox keys in under 2 minutes",
            ].map((t) => (
              <li key={t} className="flex items-center gap-2.5">
                <Check className="size-4 text-emerald-400" strokeWidth={3} /> {t}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative inline-flex items-center gap-2 text-[13px] text-white/60">
          <ShieldCheck className="size-4 text-emerald-400" /> Secrets stay server-side. Always.
        </p>
      </div>

      <div className="flex items-center justify-center bg-[#f8fafc] px-4 py-12">
        <div className="w-full max-w-[400px]">
          <Link to="/" className="mb-6 flex items-center justify-center gap-2 lg:hidden">
            <LogoMark />
            <span className="font-display text-[16px] font-extrabold text-[#011b33]">PesaFlow</span>
          </Link>
          <div className="rounded-2xl border border-[#e3e9f1] bg-white p-8 shadow-[0_12px_32px_rgb(1_27_51/0.08)]">
            <h1 className="text-[24px] font-extrabold tracking-tight text-[#011b33]">{title}</h1>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#5b6b82]">{subtitle}</p>
            <div className="mt-7 space-y-4">{children}</div>
            <div className="mt-6 border-t border-[#eef2f7] pt-5 text-center text-[13.5px] text-[#5b6b82]">
              {footer}
            </div>
            <p className="mt-4 flex items-center justify-center gap-1.5 text-[11.5px] text-[#8a9bb0]">
              <Lock className="size-3" /> 256-bit TLS · Rate-limited · Audit-logged
            </p>
          </div>
        </div>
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
      <span className="text-[13px] font-bold text-[#011b33]">{label}</span>
      <input
        type={type}
        placeholder={placeholder}
        className="mt-1.5 h-11 w-full rounded-lg border border-[#dbe2ec] bg-white px-3.5 text-[14px] text-[#011b33] outline-none transition-all placeholder:text-[#8a9bb0] focus:border-[#00b87a] focus:ring-2 focus:ring-[#00b87a]/20"
      />
      {hint ? <span className="mt-1.5 block text-[12px] text-[#8a9bb0]">{hint}</span> : null}
    </label>
  );
}
