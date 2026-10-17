import { Link } from "@tanstack/react-router";
import { Facebook, Linkedin, Twitter } from "lucide-react";

/** Placeholder profile URLs — swap for TrioPay's real accounts. */
const socialLinks: { label: string; href: string; icon: typeof Facebook }[] = [
  { label: "Facebook", href: "https://www.facebook.com/triopay", icon: Facebook },
  { label: "X", href: "https://x.com/triopay", icon: Twitter },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/triopay", icon: Linkedin },
];

/**
 * Utility strip above the header: social links, then Login and Sign Up.
 *
 * Navy strip, as on forex.com, so the brand colour caps the page above the
 * white header. The band runs the full width; its content keeps the header
 * row's 1680px column and gutter, and from sm up sits a further 3cm in so it
 * ends over the "Create free account" button rather than the country picker.
 * Text is 13px, forex.com's utility strip size.
 */
export function TopBanner() {
  return (
    <div className="bg-fx-navy text-[13px] leading-[20px] text-white">
      <div className="mx-auto flex max-w-[1680px] items-center justify-end gap-3 px-[16px] py-2 lg:px-[48px]">
        <div className="flex items-center gap-3 sm:mr-[3cm]">
          <div className="flex items-center gap-1">
            {socialLinks.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`TrioPay on ${s.label}`}
                className="grid size-8 place-items-center rounded-full text-white/75 transition-colors hover:bg-white/10 hover:text-white"
              >
                <s.icon className="size-[15px]" />
              </a>
            ))}
          </div>
          <span className="h-4 w-px bg-white/25" aria-hidden="true" />
          <Link
            to="/login"
            preload={false}
            className="font-medium text-white/90 transition-colors hover:text-white"
          >
            Login
          </Link>
          <Link
            to="/register"
            className="font-medium text-white/90 transition-colors hover:text-white"
          >
            Sign Up
          </Link>
        </div>
      </div>
    </div>
  );
}
