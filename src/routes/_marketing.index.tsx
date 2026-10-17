import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";
import { HeroFlow } from "@/components/app/marketing/HeroFlow";
import { PlatformBlade } from "@/components/app/marketing/PlatformBlade";
import { cn } from "@/lib/utils";
import {
  CtaBanner,
  CustomerStories,
  DeveloperSection,
  FaqSection,
  LatestArticles,
  NewsletterBand,
  PricingFeature,
  RateTable,
  StartQuestions,
  StatsPanel,
  StepsBand,
  SupportGuidance,
  TailoredContent,
  ToolsGrid,
  TrustSection,
  WhyTrioPay,
  WithoutCompromise,
} from "@/components/app/marketing/HomeSections";

export const Route = createFileRoute("/_marketing/")({
  head: () => ({
    meta: [
      { title: "TrioPay — Moving Money for the Businesses Building Africa" },
      {
        name: "description",
        content:
          "Accept M-Pesa, Airtel Money and cards through one integration. TrioPay collects, reconciles and settles every payment for Kenyan businesses.",
      },
      {
        property: "og:title",
        content: "TrioPay — Moving money for the businesses building Africa",
      },
      {
        property: "og:description",
        content: "Accept M-Pesa, Airtel Money and cards with one integration.",
      },
    ],
  }),
  component: Home,
});

/** Businesses shown in the hero trust strip, with their real logos. */
const heroLogos = [
  { name: "Shevify", url: "https://shevify.com", logo: "https://shevify.com/favicon.png" },
  {
    name: "Optimas Fiber",
    url: "https://optimaswifi.co.ke",
    logo: "https://optimaswifi.co.ke/favicon.jpeg",
  },
  { name: "Postpidia", url: "https://postpidia.com", logo: "https://postpidia.com/logo.png" },
];

/** The rails named in the eyebrow, each with its colour from the hero diagram. */
const heroRails = [
  { name: "M-Pesa", dot: "bg-rail-mpesa" },
  { name: "Airtel Money", dot: "bg-rail-airtel" },
  { name: "Cards", dot: "bg-rail-card" },
];

/** Terms from the pricing page, repeated under the calls to action. */
const heroTerms = ["No setup fees", "No monthly minimums", "Settles T+1"];

function Hero() {
  return (
    <section className="hero-type relative overflow-hidden border-b border-paper-line bg-paper">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="hero-grid absolute inset-0" />
        <div className="absolute hidden rounded-full bg-brand/[0.08] blur-3xl lg:block lg:right-[-8%] lg:top-[12%] lg:size-[680px]" />
      </div>

      <div className="relative page-container grid items-center gap-14 pb-14 pt-12 lg:grid-cols-[1.08fr_1fr] lg:gap-12 lg:pb-20 lg:pt-20">
        <div>
          <p className="inline-flex flex-wrap items-center gap-x-3 gap-y-1 rounded-full bg-white px-3.5 py-1.5 fs-14 font-medium text-gray-700 shadow-sm ring-1 ring-paper-line">
            {heroRails.map((r) => (
              <span key={r.name} className="inline-flex items-center gap-1.5">
                <span className={cn("size-2 rounded-full", r.dot)} aria-hidden />
                {r.name}
              </span>
            ))}
          </p>

          <h1 className="mt-6 font-display fs-44 font-bold lh-48 tracking-[-0.035em] text-ink text-balance sm:fs-60 sm:lh-64 lg:fs-76 lg:lh-80">
            Get paid{" "}
            <span className="relative inline-block whitespace-nowrap">
              every way
              <svg
                viewBox="0 0 300 18"
                preserveAspectRatio="none"
                className="absolute inset-x-0 -bottom-[0.16em] h-[0.22em] w-full text-brand"
                aria-hidden
              >
                <path
                  d="M3 12 C 60 3, 120 3, 170 9 S 260 15, 297 5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
              </svg>
            </span>{" "}
            Kenya pays.
          </h1>

          <p className="mt-6 max-w-[540px] fs-19 lh-30 text-gray-600">
            M-Pesa, Airtel Money and cards through a single integration. TrioPay collects every
            payment, reconciles every shilling and settles it to your account, with payouts and
            fraud checks built in.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link
              to="/register"
              className="group inline-flex h-[52px] items-center gap-3 rounded-full bg-ink pl-6 pr-2 fs-16 font-semibold text-white transition-colors hover:bg-ink-raised"
            >
              Create a free account
              <span className="grid size-9 place-items-center rounded-full bg-brand transition-transform group-hover:translate-x-0.5">
                <ArrowRight className="size-4" strokeWidth={2.5} />
              </span>
            </Link>
            <Link
              to="/contact"
              className="inline-flex h-[52px] items-center rounded-full bg-white px-6 fs-16 font-semibold text-ink ring-1 ring-gray-900/15 transition-colors hover:ring-gray-900/40"
            >
              Talk to sales
            </Link>
          </div>

          <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 fs-14 text-gray-600">
            {heroTerms.map((t) => (
              <li key={t} className="inline-flex items-center gap-1.5">
                <Check className="size-4 text-brand" strokeWidth={2.5} aria-hidden />
                {t}
              </li>
            ))}
          </ul>
        </div>

        <HeroFlow className="lg:ml-auto" />
      </div>

      {/* Trust strip, set off from the hero by a hairline. */}
      <div className="relative border-t border-paper-line">
        <div className="page-container flex flex-col gap-5 py-8 lg:flex-row lg:items-center lg:gap-12">
          <p className="shrink-0 fs-15 text-gray-600">
            Trusted by <span className="font-semibold text-ink">2,400+ businesses</span> across
            Kenya
          </p>
          <div className="flex flex-wrap items-center gap-x-10 gap-y-4">
            {heroLogos.map(({ name, url, logo }) => (
              <a
                key={name}
                href={url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2.5 text-gray-500 opacity-80 grayscale transition hover:text-ink hover:opacity-100 hover:grayscale-0"
              >
                <img
                  src={logo}
                  alt=""
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                  className="h-7 w-auto shrink-0 rounded object-contain"
                />
                <span className="whitespace-nowrap font-display fs-20 font-bold tracking-tight">
                  {name}
                </span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * The hero is TrioPay's own; everything under it follows forex.com's homepage —
 * see HomeSections.tsx, where the sections are defined in this order.
 */
function Home() {
  return (
    <>
      <Hero />
      <WithoutCompromise />
      <WhyTrioPay />
      <PricingFeature />
      <CustomerStories />
      <ToolsGrid />
      <StatsPanel />
      <DeveloperSection />
      <RateTable />
      <TailoredContent />
      <SupportGuidance />
      <CtaBanner
        text="Not sure which integration fits your business?"
        label="Compare integrations"
        to="/integration"
      />
      <StartQuestions />
      <LatestArticles />
      <TrustSection />
      <PlatformBlade />
      <FaqSection />
      <NewsletterBand />
      <StepsBand />
    </>
  );
}
