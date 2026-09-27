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
 * White strip so the very top of the page reads light before the dark
 * header and hero below it. Gutter matches the header row; from sm up the
 * content sits a further 3cm in so it ends over the "Create free account"
 * button rather than the country picker. Text is 17px, matching the nav
 * links in the header row below.
 */
export function TopBanner() {
  return (
    <div className="mx-auto max-w-[1680px] bg-white px-[16px] py-2 text-[17px] lg:px-[48px]">
      <div className="flex items-center justify-end gap-3 sm:mr-[3cm]">
        <div className="flex items-center gap-1">
          {socialLinks.map((s) => (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`TrioPay on ${s.label}`}
              className="grid size-8 place-items-center rounded-full text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900"
            >
              <s.icon className="size-[18px]" />
            </a>
          ))}
        </div>
        <span className="h-4 w-px bg-gray-200" aria-hidden="true" />
        <Link
          to="/login"
          preload={false}
          className="font-semibold text-gray-700 transition-colors hover:text-gray-900"
        >
          Login
        </Link>
        <Link
          to="/register"
          className="font-semibold text-gray-700 transition-colors hover:text-gray-900"
        >
          Sign Up
        </Link>
      </div>
    </div>
  );
}
