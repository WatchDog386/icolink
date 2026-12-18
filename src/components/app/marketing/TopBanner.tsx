import { Link } from "@tanstack/react-router";
import { Lock, MessageCircle } from "lucide-react";

/**
 * Utility strip above the header, after hostpinnacle.co.ke: navy #0C293A,
 * Outfit, with the white/green rectangle actions on the right.
 */
export function TopBanner() {
  return (
    <div className="hp-type bg-[#082b57] text-white">
      <div className="mx-auto flex max-w-[1920px] items-center justify-between gap-x-4 px-4 py-2.5 sm:px-6 lg:px-[95px]">
        <p className="text-[13px] leading-[20px] text-white/90">High speed internet solutions</p>
        <div className="hidden items-center gap-6 sm:flex lg:gap-8">
          <Link
            to="/pricing"
            className="hidden items-center gap-2 text-[13px] leading-[20px] text-white/90 transition-colors hover:text-white lg:inline-flex"
          >
            <span className="size-[9px] shrink-0 rounded-full bg-hp-green" aria-hidden />
            View Internet Packages
          </Link>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 bg-white px-[25px] py-[6px] text-[13px] uppercase leading-[1.4] text-hp-navy transition-colors hover:bg-hp-green hover:text-white"
          >
            <MessageCircle className="size-[14px]" aria-hidden />
            Contact Support
          </Link>
          <Link
            to="/login"
            className="inline-flex items-center gap-2 bg-hp-green px-[25px] py-[6px] text-[13px] uppercase leading-[1.4] text-white transition-colors hover:bg-white hover:text-[#242424]"
          >
            <Lock className="size-[14px]" aria-hidden />
            Client Login
          </Link>
        </div>
      </div>
    </div>
  );
}
