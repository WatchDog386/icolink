import { Link } from "@tanstack/react-router";
import { LogoMark } from "@/components/app/Logo";
import { DottedWorld } from "@/components/app/WorldMap";
import { ActionPill, OutlinePill } from "@/components/app/marketing/fx";

type FooterLink = { label: string; to: string };
type FooterCol = { title: string; titleTo?: string; links: FooterLink[] };

const cols: FooterCol[] = [
  {
    title: "Why TrioPay",
    titleTo: "/why",
    links: [
      { label: "Why choose TrioPay", to: "/why" },
      { label: "Success rates", to: "/why" },
      { label: "For entrepreneurs", to: "/customers" },
      { label: "For corporates", to: "/customers" },
    ],
  },
  {
    title: "Pricing",
    titleTo: "/pricing",
    links: [
      { label: "Kenya", to: "/pricing" },
      { label: "M-Pesa", to: "/pricing" },
      { label: "Airtel Money", to: "/pricing" },
      { label: "Cards", to: "/pricing" },
    ],
  },
  {
    title: "Developers",
    titleTo: "/developers",
    links: [
      { label: "Overview", to: "/developers" },
      { label: "Documentation", to: "/docs" },
      { label: "Integration", to: "/integration" },
      { label: "API status", to: "/status" },
      { label: "Changelog", to: "/changelog" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Help desk", to: "/help" },
      { label: "Contact us", to: "/contact" },
      { label: "Why was I debited?", to: "/help" },
      { label: "Compliance", to: "/compliance" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", to: "/about" },
      { label: "Careers", to: "/careers" },
      { label: "Media kit", to: "/media-kit" },
      { label: "Privacy Policy", to: "/privacy" },
      { label: "Terms of Service", to: "/terms" },
      { label: "AML Policy", to: "/aml" },
      { label: "Data Processing Agreement", to: "/data-processing" },
    ],
  },
];

const steps = [
  { n: "1", title: "Apply", body: "for a free account" },
  { n: "2", title: "Integrate", body: "in an afternoon" },
  { n: "3", title: "Get paid", body: "on every rail" },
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
          Open your account today
        </p>
        <div className="mt-[16px] flex flex-wrap gap-[12px] lg:justify-end">
          <ActionPill to="/register">Create a free account</ActionPill>
          <OutlinePill to="/contact" tone="white">
            Contact sales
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
    <footer className="relative overflow-hidden bg-ink bg-[radial-gradient(120%_90%_at_0%_0%,#1d464f_0%,#092a36_55%,#071f28_100%)]">
      <DottedWorld className="absolute left-1/2 top-1/2 w-[135%] max-w-none -translate-x-1/2 -translate-y-1/2 text-white/[0.09] md:w-[110%]" />
      {openAccount ? (
        <div className="relative">
          <OpenAccountBand />
        </div>
      ) : null}
      <div className="relative page-container py-16">
        <div className="grid gap-12 md:grid-cols-[1.2fr_repeat(5,1fr)]">
          <div>
            {/* Wordmark set like the header's: Poppins regular, tracking tight. */}
            <span className="flex items-center gap-2.5">
              <LogoMark />
              <span className="fs-26 font-normal leading-[1.2] tracking-tight">
                <span className="text-white">Trio</span>
                <span className="text-brand-soft">Pay</span>
              </span>
            </span>
            <p className="mt-5 max-w-[230px] fs-15 lh-24 text-white/55">
              Modern payments for Kenya. The Pavilion, Lower Kabete Road, Westlands, Nairobi.
            </p>
            <a
              href="mailto:hello@triopay.io"
              className="mt-5 inline-block fs-15 text-brand-soft hover:underline"
            >
              hello@triopay.io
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
              <ul className="mt-4 space-y-3">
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
        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-7 fs-15 text-white/45">
          <p>© 2026 TrioPay Technologies Ltd · Nairobi, Kenya</p>
          <nav className="flex flex-wrap gap-6">
            <Link to="/dashboard" className="transition-colors hover:text-white">
              Dashboard
            </Link>
            <Link to="/login" preload={false} className="transition-colors hover:text-white">
              Sign in
            </Link>
            <Link to="/docs" className="transition-colors hover:text-white">
              Docs
            </Link>
            <Link
              to="/status"
              className="inline-flex items-center gap-2 transition-colors hover:text-white"
            >
              <span className="size-1.5 rounded-full bg-brand-soft" />
              All systems live
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
