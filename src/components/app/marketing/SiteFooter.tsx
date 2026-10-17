import { Link } from "@tanstack/react-router";
import { LogoMark } from "@/components/app/Logo";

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

export function SiteFooter() {
  return (
    <footer className="bg-ink">
      <div className="page-container py-16">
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
