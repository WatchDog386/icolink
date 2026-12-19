import { Link } from "@tanstack/react-router";
import { LogoMark } from "@/components/app/Logo";
import { DottedWorld } from "@/components/app/WorldMap";
import { ActionPill, OutlinePill } from "@/components/app/marketing/fx";

type FooterLink = { label: string; to: string };
type FooterCol = { title: string; titleTo?: string; links: FooterLink[] };

const cols: FooterCol[] = [
  {
    title: "ICOLINK",
    titleTo: "/about",
    links: [
      { label: "About ICOLINK", to: "/about" },
      { label: "Projects", to: "/customers" },
      { label: "Contact us", to: "/contact" },
    ],
  },
  {
    title: "Internet packages",
    titleTo: "/pricing",
    links: [
      { label: "Nyahururu", to: "/pricing" },
      { label: "Maralal", to: "/pricing" },
      { label: "Ol Kalou", to: "/pricing" },
      { label: "Ma4", to: "/pricing" },
    ],
  },
  {
    title: "Services",
    titleTo: "/customers",
    links: [
      { label: "Home internet", to: "/customers" },
      { label: "Business internet", to: "/customers" },
      { label: "Internet installation", to: "/customers" },
      { label: "CCTV installation", to: "/customers" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Check availability", to: "/contact" },
      { label: "Contact us", to: "/contact" },
      { label: "WhatsApp ICOLINK", to: "/contact" },
    ],
  },
];

const steps = [
  { n: "1", title: "Check", body: "your service area" },
  { n: "2", title: "Choose", body: "an internet package" },
  { n: "3", title: "Connect", body: "with our team" },
];

/** The homepage's numbered account strip: three steps beside "Open your
    account today" and its two pills. */
function OpenAccountBand() {
  return (
    <div className="page-container grid gap-[34px] border-b border-white/10 py-[56px] lg:grid-cols-2 lg:items-center">
      <ol className="flex items-start justify-between gap-[12px] sm:justify-start sm:gap-[26px]">
        {steps.map((s, i) => (
          <li key={s.n} className="flex items-start gap-[12px] sm:gap-[26px]">
            <div className="text-center text-white">
              <p className="fs-38 font-light leading-none sm:fs-46">{s.n}</p>
              <p className="mt-[10px] fs-17 font-medium">{s.title}</p>
              <p className="fs-14 text-white/80">{s.body}</p>
            </div>
            {i < steps.length - 1 ? (
              <span className="mt-[24px] hidden h-px w-[60px] bg-white/40 sm:block" aria-hidden />
            ) : null}
          </li>
        ))}
      </ol>
      <div className="lg:text-right">
        {/* Sized to stay on one line beside the three numbered steps. */}
        <p className="whitespace-nowrap fs-24 font-light leading-[1.2] text-white sm:fs-30 lg:fs-34">
          Connect with ICOLINK
        </p>
        <div className="mt-[16px] flex flex-nowrap items-center gap-2 sm:flex-wrap sm:gap-[12px] lg:justify-end">
          <ActionPill
            to="/pricing"
            className="h-9 gap-1 whitespace-nowrap px-3 sm:h-[44px] sm:gap-[8px] sm:px-[24px]"
          >
            View internet packages
          </ActionPill>
          <OutlinePill
            to="/contact"
            tone="white"
            className="h-9 whitespace-nowrap px-3 sm:h-[44px] sm:px-[24px]"
          >
            Contact our team
          </OutlinePill>
        </div>
      </div>
    </div>
  );
}

/**
 * Set on the sign-in panel's background (AuthLayout.tsx): the deep teal-navy
 * radial gradient with the hero's dotted world map over it. With
 * `openAccount` (the homepage), the numbered account strip opens the footer,
 * so the two share one continuous background.
 */
export function SiteFooter({ openAccount = false }: { openAccount?: boolean }) {
  return (
    <footer className="relative overflow-hidden bg-[#082b57]">
      <DottedWorld className="absolute left-1/2 top-1/2 w-[135%] max-w-none -translate-x-1/2 -translate-y-1/2 text-white/[0.09] md:w-[110%]" />
      {openAccount ? (
        <div className="relative">
          <OpenAccountBand />
        </div>
      ) : null}
      <div className="relative page-container py-10 md:py-16">
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-[1.2fr_repeat(4,1fr)] md:gap-12">
          <div className="col-span-2 md:col-span-1">
            {/* Wordmark set like the header's: Poppins regular, tracking tight. */}
            <span className="flex items-center gap-2.5">
              <LogoMark />
              <span className="fs-26 font-normal leading-[1.2] tracking-tight">
                <span className="text-white">ICO</span>
                <span className="text-brand-soft">LINK</span>
              </span>
            </span>
            <p className="mt-5 max-w-[230px] fs-15 lh-24 text-white/55">
              Fast, reliable and affordable internet for homes, businesses and communities.
            </p>
            <a
              href="mailto:icolinktechnologies@gmail.com"
              className="mt-5 inline-block fs-15 text-brand-soft hover:underline"
            >
              icolinktechnologies@gmail.com
            </a>
          </div>
          {cols.map((c) => (
            <div key={c.title}>
              {c.titleTo ? (
                <Link
                  to={c.titleTo}
                  className="fs-13 uppercase tracking-[0.12em] text-white transition-colors hover:text-brand-soft"
                >
                  {c.title}
                </Link>
              ) : (
                <p className="fs-13 uppercase tracking-[0.12em] text-white">{c.title}</p>
              )}
              <ul className="mt-3 space-y-2 md:mt-4 md:space-y-3">
                {c.links.map((l) => (
                  <li key={l.label}>
                    <Link
                      to={l.to}
                      className="fs-15 text-white/55 transition-colors hover:text-brand-soft"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 fs-15 text-white/45 md:mt-14 md:pt-7">
          <p>© 2026 ICOLINK Technologies Limited</p>
          <nav className="flex flex-wrap gap-6">
            <Link to="/" className="transition-colors hover:text-white">
              Home
            </Link>
            <Link to="/pricing" className="transition-colors hover:text-white">
              Packages
            </Link>
            <Link to="/customers" className="transition-colors hover:text-white">
              Services
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 transition-colors hover:text-white"
            >
              <span className="size-1.5 rounded-full bg-brand-soft" />
              Contact ICOLINK
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
