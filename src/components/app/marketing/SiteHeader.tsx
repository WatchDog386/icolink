import { Link } from "@tanstack/react-router";
import { Gift, Lock, Menu, X } from "lucide-react";
import { useState } from "react";
import { LogoMark } from "@/components/app/Logo";

const navLinks: { label: string; to: string }[] = [
  { label: "Home", to: "/" },
  { label: "Services", to: "/customers" },
  { label: "Packages", to: "/pricing" },
  { label: "About us", to: "/about" },
  { label: "Support", to: "/help" },
  { label: "Contact", to: "/contact" },
];

/** The header link: Outfit, uppercase 15px, with a lime underline on hover. */
const navLink =
  "relative px-[6px] py-1 text-[15px] font-medium uppercase leading-[1.2] text-hp-navy transition-colors after:absolute after:inset-x-[6px] after:bottom-0 after:h-px after:origin-left after:scale-x-0 after:bg-hp-green after:transition-transform after:duration-200 hover:text-hp-green hover:after:scale-x-100";

/**
 * Site header, after hostpinnacle.co.ke: white bar with a drop shadow, the
 * full ICOLINK logo on the left with the tagline under it, uppercase Outfit
 * nav links, and a lime "Offers" button at the far right.
 */
export function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="hp-type sticky top-0 z-50 bg-white shadow-[0_10px_11px_-7px_rgba(0,0,0,0.41)]">
      <div className="mx-auto flex w-full max-w-[1920px] items-center gap-3 px-4 py-[10px] sm:px-6 lg:px-[90px] lg:py-[15px] lg:pr-[115px]">
        <Link to="/" className="flex shrink-0 flex-col items-start" aria-label="ICOLINK home">
          <LogoMark className="h-12 w-auto sm:h-[56px] lg:h-[72px]" />
          <span className="mt-1 text-[11px] leading-[1.3] text-hp-navy sm:text-[12px] lg:text-[13px]">
            Fast, reliable internet for homes and businesses
          </span>
        </Link>

        <div className="ml-auto flex items-center gap-3 lg:gap-5">
          <nav className="hidden items-center gap-x-[10px] xl:flex 2xl:gap-x-[18px]">
            {navLinks.map((l) => (
              <Link key={l.label} to={l.to} className={navLink}>
                {l.label}
              </Link>
            ))}
          </nav>

          <Link
            to="/pricing"
            className="inline-flex shrink-0 items-center gap-2 bg-hp-green px-[22px] py-[10px] text-[15px] font-normal leading-[1.4] text-white transition-colors hover:bg-hp-navy sm:px-[35px] sm:text-[16px]"
          >
            <Gift className="size-[17px]" aria-hidden />
            Offers
          </Link>

          <button
            className="grid size-10 place-items-center text-hp-navy ring-1 ring-gray-900/12 transition-colors hover:bg-gray-100 xl:hidden"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div className="border-t border-gray-100 bg-white px-4 pb-6 pt-3 xl:hidden">
          <nav className="grid gap-1 text-[15px] font-medium uppercase text-hp-navy">
            {navLinks.map((l) => (
              <Link
                key={l.label}
                to={l.to}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 transition-colors hover:bg-gray-100"
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Link
              to="/pricing"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-center gap-2 bg-hp-green px-4 py-3 text-[14px] uppercase text-white transition-colors hover:bg-hp-navy"
            >
              <Gift className="size-4" aria-hidden />
              Offers
            </Link>
            <Link
              to="/login"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-center gap-2 bg-hp-navy px-4 py-3 text-[14px] uppercase text-white transition-colors hover:bg-hp-green"
            >
              <Lock className="size-4" aria-hidden />
              Client Login
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
