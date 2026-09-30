import { Link } from "@tanstack/react-router";
import { LogoMark } from "@/components/app/Logo";
import {
  OutlinePill,
  fxCardTitle,
  fxCopyDark,
  fxH3,
  fxPageH2,
  fxPageH3,
} from "@/components/app/marketing/fx";
import { cn } from "@/lib/utils";

/*
 * "Get the most out of TrioPay", laid out after enterprisedb.com's
 * resources page but on ink, the same navy as the SiteFooter below it, with
 * brand-green links and a white pill:
 *
 *   ┌ strip ─ headline + green link ────────────────── green link » ┐
 *   ├ blade ─ product shot │ headline, list, white pill             ┤
 *   ├ blade ─ title; three columns                                 ┤
 *   │   └ raised bar ─ logo ────────── green "Ready to get started? »" ┤
 *   └──────────────────────────────────────────────────────────────┘
 *
 * Type is the rest of the site's forex.com scale (see fx.tsx): Poppins, 16/22
 * body, regular-weight headings. Pixel sizes because the root font size is
 * 14px.
 */

const highlights = [
  "M-Pesa, Airtel Money and cards behind one API",
  "One dashboard and one double-entry ledger",
  "Payouts to your bank or M-Pesa the next business day",
  "Payment pages, subscriptions and split payments",
];

const proof = [
  {
    title: "Customer stories",
    body: "Read how Kenyan businesses grow with TrioPay.",
    link: "Browse customers",
    to: "/customers",
  },
  {
    title: "Security and compliance",
    body: "See how we protect every shilling and every customer.",
    link: "Review our compliance",
    to: "/compliance",
  },
  {
    title: "Live system status",
    body: "Check uptime across M-Pesa, Airtel Money and cards.",
    link: "See system status",
    to: "/status",
  },
];

/** Green text link ending in », as the reference prints them. */
const greenLink =
  "text-[16px] font-medium leading-[22px] text-brand transition-colors hover:text-white hover:underline";

export function PlatformBlade() {
  return (
    <>
      {/* Strip */}
      <section className="bg-ink">
        <div className="page-container flex flex-col gap-[14px] py-[32px] md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className={cn(fxPageH3, "text-white")}>Start accepting payments in minutes</h2>
            <p className={cn(fxCopyDark, "mt-[8px]")}>
              <Link to="/register" className="font-medium text-brand hover:underline">
                Create a free account
              </Link>{" "}
              and get your test keys straight away.
            </p>
          </div>
          <Link to="/integration" className={cn(greenLink, "shrink-0")}>
            Integration guide »
          </Link>
        </div>
      </section>

      {/* Product shot and pitch */}
      <section className="overflow-hidden bg-ink px-0 py-[24px] text-white">
        <div className="page-container flex items-center gap-[40px] py-[32px]">
          <div className="hidden w-1/2 sm:block">
            <img
              src="/triopay-laptop.webp"
              alt="The TrioPay website on a laptop"
              width={854}
              height={532}
              loading="lazy"
              className="h-auto w-full"
            />
          </div>
          <div className="w-full sm:w-1/2">
            <h2 className={cn(fxPageH2, "text-white")}>Get the most out of TrioPay</h2>
            <p className={cn(fxCopyDark, "my-[16px]")}>
              Grow faster with the payments platform built for Kenyan businesses. TrioPay gives you
              everything you need to get paid by anyone, anywhere, offering:
            </p>
            <ul className={cn(fxCopyDark, "list-disc space-y-[8px] pl-[18px]")}>
              {highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
            <OutlinePill
              to="/how-it-works"
              tone="white"
              className="mt-[40px] bg-white text-ink hover:bg-gray-100"
            >
              Explore how TrioPay works
            </OutlinePill>
          </div>
        </div>
      </section>

      {/* Proof in three columns, then the docs bar */}
      <section className="bg-ink pb-[50px] text-white">
        <div className="page-container">
          <h2 className={cn(fxPageH2, "pt-[50px] text-white")}>
            See why growing businesses trust TrioPay
          </h2>
          <ul className="mb-[50px] mt-[24px] flex flex-col gap-[28px] pb-[50px] md:flex-row md:gap-[64px]">
            {proof.map((p) => (
              <li key={p.title} className="flex-1 pt-[12px] md:pr-[20px]">
                <h3 className={cn(fxCardTitle, "mb-[6px] text-white")}>{p.title}</h3>
                <p className={cn(fxCopyDark, "mb-[10px]")}>{p.body}</p>
                <Link to={p.to} className={greenLink}>
                  {p.link} »
                </Link>
              </li>
            ))}
          </ul>

          <Link
            to="/docs"
            className="group flex items-center justify-between gap-[24px] bg-white/10 px-[24px] pb-[14px] pt-[18px] md:px-[50px] md:pb-[10px] md:pt-[20px]"
          >
            <span className="mb-[8px] hidden shrink-0 items-center gap-[10px] md:flex">
              <LogoMark className="h-[44px]" />
              <span className="text-[26px] font-light tracking-[0.02em] text-white">
                TRIO<span className="font-medium">PAY</span>
              </span>
            </span>
            <span className={cn(fxH3, "text-brand group-hover:underline md:text-right")}>
              Ready to get started? Dive deep into our API documentation.{" "}
              <span className="text-[30px] leading-none">»</span>
            </span>
          </Link>
        </div>
      </section>
    </>
  );
}
