import { createFileRoute } from "@tanstack/react-router";
import { PaystackHeroMap } from "@/components/app/WorldMap";
import { fxH2 } from "@/components/app/marketing/fx";
import { PrimaryLink } from "@/components/app/marketing/ui";
import { cn } from "@/lib/utils";
import {
  Advantage,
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
      { title: "TrioPay — Modern Online and Offline Payments for Kenya" },
      {
        name: "description",
        content:
          "TrioPay helps businesses in Kenya get paid by anyone, anywhere. M-Pesa, Airtel Money and cards behind one API, one dashboard and one ledger.",
      },
      { property: "og:title", content: "TrioPay — Modern Payments for Kenya" },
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

function Hero() {
  // Parked on Africa: the map holds still, showing the continent and the
  // pointers to its right rather than panning between regions.
  const region = "africa" as const;

  return (
    <section className="hero-type relative overflow-hidden bg-ink">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute inset-x-[-30%] top-[-48%] h-[66%] overflow-hidden rounded-[50%] sm:inset-x-[-20%] lg:inset-x-auto lg:left-[44%] lg:top-20 lg:h-[calc(100%-5rem)] lg:w-[56%] lg:rounded-full">
          <PaystackHeroMap region={region} />
        </div>
        {/* Fades the map into the copy below it on small screens. From lg the
            map sits beside the copy with its Americas clipped off, so the fade
            is dropped and the copy side stays one solid ink. */}
        <div className="absolute inset-0 bg-gradient-to-b from-ink/30 via-transparent to-ink lg:hidden" />
      </div>
      {/* The grid does not take the mouse, so the empty half of the hero lets
          hover through to the map pins painted beneath it. The copy column
          turns pointer events back on for its own links and buttons. */}
      <div className="pointer-events-none relative page-container grid items-center gap-12 pb-14 pt-16 lg:min-h-[800px] lg:grid-cols-2 lg:pb-48 lg:pt-24">
        <div className="pointer-events-auto">
          <h1
            className={cn(fxH2, "max-w-[560px] text-white lg:text-[44px]")}
            style={{ fontFamily: "'Poppins', sans-serif" }}
          >
            Modern online and offline
            <br />
            payments{" "}
            <span className="relative whitespace-nowrap">
              for Africa
              <svg
                className="absolute -bottom-1.5 left-0 w-full"
                viewBox="0 0 220 10"
                preserveAspectRatio="none"
                aria-hidden
              >
                <path
                  d="M3 7 C 60 2, 160 2, 217 6"
                  fill="none"
                  stroke="#00b87a"
                  strokeWidth="5"
                  strokeLinecap="round"
                  opacity="0.85"
                />
              </svg>
            </span>
          </h1>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-white/65">
            TrioPay helps businesses get paid by anyone, anywhere in the world. One integration for
            M-Pesa, Airtel Money and cards — with reconciliation, payouts and fraud tools built in.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            {/* Same green as the header CTA and the pricing section. */}
            <PrimaryLink
              to="/register"
              hideArrow
              className="rounded bg-fx-green px-8 text-[13px] font-medium uppercase shadow-none hover:translate-y-0 hover:bg-fx-green-hover hover:shadow-none"
            >
              Create a free account
            </PrimaryLink>
            <PrimaryLink
              to="/contact"
              hideArrow
              className="rounded bg-white px-8 text-[13px] font-medium uppercase text-black shadow-none hover:translate-y-0 hover:bg-gray-100 hover:text-black hover:shadow-none"
            >
              Contact sales
            </PrimaryLink>
          </div>
        </div>

        {/* Layout spacer for the map column. It must not take the mouse,
            or it would swallow hover on the map pins beneath it. */}
        <div className="pointer-events-none relative hidden min-h-[440px] lg:block" aria-hidden />
      </div>

      {/* The reference anchors a trust strip to the bottom edge of the hero
          rather than nesting it in the copy column: a line of copy over a row
          of merchant wordmarks, pinned bottom on desktop and in normal flow on
          mobile. The fourth name drops off on the narrowest screens. */}
      <div className="relative z-10 pb-14 lg:absolute lg:inset-x-0 lg:bottom-0 lg:pb-12">
        <div className="page-container">
          <p className="text-lg font-semibold text-white">Trusted by 2,400+ businesses</p>
          <div className="mt-5 flex flex-wrap items-center gap-x-9 gap-y-5">
            {heroLogos.map(({ name, url, logo }) => (
              <a
                key={name}
                href={url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2.5 text-white"
              >
                <img
                  src={logo}
                  alt={`${name} logo`}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                  className="h-7 w-auto shrink-0 rounded bg-white object-contain px-1 py-0.5"
                />
                <span
                  className="whitespace-nowrap text-2xl font-normal"
                  style={{ fontFamily: "var(--font-display)" }}
                >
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
 * The hero is unchanged; everything under it follows forex.com's homepage —
 * see HomeSections.tsx, where the sections are defined in this order.
 */
function Home() {
  return (
    <>
      <Hero />
      <WithoutCompromise />
      <PricingFeature />
      <CustomerStories />
      <WhyTrioPay />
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
      <Advantage />
      <LatestArticles />
      <TrustSection />
      <FaqSection />
      <NewsletterBand />
      <StepsBand />
    </>
  );
}
