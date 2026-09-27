import { Link } from "@tanstack/react-router";
import { LogoMark } from "@/components/app/Logo";
import { cn } from "@/lib/utils";

/*
 * "Get the most out of TrioPay", laid out after enterprisedb.com's
 * resources page, in its colours and type:
 *
 *   ┌ charcoal strip ─ headline + gold link ─────────── gold link » ┐
 *   ├ navy blade ─ product shot │ light headline, list, gold pill  ┤
 *   ├ slate blade ─ light title; three columns split by hairlines  ┤
 *   │   └ navy bar ─ logo ──────────── gold "Ready to get started? »" ┤
 *   └──────────────────────────────────────────────────────────────┘
 *
 * Roboto throughout (see .edb-type), light 300 for headings and body, 600
 * for the gold links. Pixel sizes because the root font size is 14px.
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

/** Bold gold text link ending in », as the reference prints them. */
const goldLink = "font-semibold text-edb-gold transition-colors hover:text-white hover:underline";

export function PlatformBlade() {
  return (
    <div className="edb-type">
      {/* Charcoal strip */}
      <section className="bg-edb-charcoal">
        <div className="page-container flex flex-col gap-[14px] py-[32px] md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-[30px] font-normal leading-[1.1] tracking-normal text-white sm:text-[37px]">
              Start accepting payments in minutes
            </h2>
            <p className="mt-[8px] text-[16px] font-medium text-white">
              <Link to="/register" className="text-edb-gold hover:underline">
                Create a free account
              </Link>{" "}
              and get your test keys straight away.
            </p>
          </div>
          <Link to="/integration" className={cn(goldLink, "shrink-0 text-[16px]")}>
            Integration guide »
          </Link>
        </div>
      </section>

      {/* Navy blade: product shot and pitch */}
      <section className="overflow-hidden bg-edb-navy px-0 py-[24px] text-white">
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
            <h2 className="text-[28px] font-light leading-[1.2] tracking-normal text-white sm:text-[32px]">
              Get the most out of TrioPay
            </h2>
            <p className="my-[16px] text-[16px] font-light leading-[1.5] text-white">
              Grow faster with the payments platform built for Kenyan businesses. TrioPay gives you
              everything you need to get paid by anyone, anywhere, offering:
            </p>
            <ul className="list-disc space-y-[8px] pl-[18px] text-[16px] font-light leading-[1.5]">
              {highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
            <Link
              to="/how-it-works"
              className="mt-[50px] inline-flex rounded-[24px] bg-edb-gold px-[36px] py-[10px] text-[17.6px] font-semibold leading-[1.4] text-edb-slate transition-[filter] hover:brightness-90"
            >
              Explore how TrioPay works
            </Link>
          </div>
        </div>
      </section>

      {/* Slate blade: proof in three columns, then the docs bar */}
      <section className="bg-edb-slate pb-[50px] text-white">
        <div className="page-container">
          <h2 className="pt-[50px] text-[28px] font-light leading-[1.2] tracking-normal text-white sm:text-[32px]">
            See why growing businesses trust TrioPay
          </h2>
          <ul className="mb-[50px] mt-[24px] flex flex-col gap-[28px] pb-[50px] md:flex-row md:gap-[64px]">
            {proof.map((p, i) => (
              <li
                key={p.title}
                className={cn(
                  "relative flex-1 pt-[12px] md:pr-[20px]",
                  // A white hairline between columns, 40% tall, from 20% down.
                  i < proof.length - 1 &&
                    "md:after:absolute md:after:right-0 md:after:top-[20%] md:after:h-[40%] md:after:w-px md:after:bg-white",
                )}
              >
                <h3 className="mb-[4px] text-[20px] font-light leading-[28px] tracking-normal text-white">
                  {p.title}
                </h3>
                <p className="mb-[8px] text-[16px] font-light leading-[1.5]">{p.body}</p>
                <Link to={p.to} className={cn(goldLink, "text-[16px] leading-[24px]")}>
                  {p.link} »
                </Link>
              </li>
            ))}
          </ul>

          <Link
            to="/docs"
            className="group flex items-center justify-between gap-[24px] bg-edb-navy px-[24px] pb-[14px] pt-[18px] md:px-[50px] md:pb-[10px] md:pt-[20px]"
          >
            <span className="mb-[8px] hidden shrink-0 items-center gap-[10px] md:flex">
              <LogoMark className="h-[44px]" />
              <span className="text-[26px] font-light tracking-[0.02em] text-white">
                TRIO<span className="font-medium">PAY</span>
              </span>
            </span>
            <span className="text-[24px] font-light leading-[1.3] text-edb-gold group-hover:underline md:text-right">
              Ready to get started? Dive deep into our API documentation.{" "}
              <span className="text-[30px] leading-none">»</span>
            </span>
          </Link>
        </div>
      </section>
    </div>
  );
}
