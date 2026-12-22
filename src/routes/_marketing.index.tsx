import { createFileRoute } from "@tanstack/react-router";
import { PaystackHeroMap } from "@/components/app/WorldMap";
import { heroLead, heroTitle } from "@/components/app/marketing/fx";

import { PrimaryLink } from "@/components/app/marketing/ui";
import { PackagesSection } from "@/components/app/marketing/PackagesSection";
import { cn } from "@/lib/utils";
import {
  CtaBanner,
  CustomerStories,
  FaqSection,
  LatestArticles,
  NewsletterBand,
  PricingFeature,
  StartQuestions,
  StatsPanel,
  TailoredContent,
  Testimonials,
  TrustSection,
  WhyICOLINK,
  WithoutCompromise,
} from "@/components/app/marketing/HomeSections";

export const Route = createFileRoute("/_marketing/")({
  head: () => ({
    meta: [
      { title: "ICOLINK Technologies Limited | Fast, Reliable Internet" },
      {
        name: "description",
        content:
          "Fast, reliable and affordable internet solutions for homes, businesses and communities. Explore ICOLINK packages and services.",
      },
      {
        property: "og:title",
        content: "ICOLINK Technologies Limited | Fast, Reliable Internet",
      },
      {
        property: "og:description",
        content: "Internet packages and installation for homes, businesses and communities.",
      },
    ],
  }),
  component: Home,
});

/** Stats shown in the hero trust strip. */
const heroStats = [
  { value: "1,200+", label: "Clients connected" },
  { value: "4", label: "Locations served" },
  { value: "24/7", label: "Local support" },
];

function Hero() {
  // Parked on Africa: the map holds still, showing the continent and the
  // pointers to its right rather than panning between regions.
  const region = "africa" as const;

  return (
    <section className="hero-type relative overflow-hidden bg-[#082b57]">
      <div className="pointer-events-none absolute inset-0 overflow-x-hidden lg:overflow-x-visible" aria-hidden>
        <div className="hero-map-container absolute inset-x-[-30%] top-[17%] h-[66%] overflow-hidden rounded-[50%] sm:inset-x-[-20%] lg:inset-x-auto lg:left-[44%] lg:top-20 lg:h-[calc(100%-5rem)] lg:w-[56%] lg:rounded-full">
          <PaystackHeroMap region={region} />
        </div>
        {/* Fades the map into the copy below it on small screens. From lg the
            map sits beside the copy with its Americas clipped off, so the fade
            is dropped and the copy side stays one solid ink. */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#082b57]/30 via-transparent to-[#082b57] lg:hidden" />
      </div>
      {/* The grid does not take the mouse, so the empty half of the hero lets
          hover through to the map pins painted beneath it. The copy column
          turns pointer events back on for its own links and buttons. */}
      <div className="pointer-events-none relative page-container grid items-center gap-8 pb-10 pt-10 lg:min-h-[620px] lg:grid-cols-2 lg:gap-12 lg:pb-36 lg:pt-14">
        <div className="pointer-events-auto">
          <h1
            className={cn(heroTitle, "text-balance text-white")}
            style={{ fontFamily: "'Poppins', sans-serif" }}
          >
            Connect your world with{" "}
            <span className="text-[0.82em] tracking-normal">ICOLINK</span>
          </h1>
          <p className={cn(heroLead, "text-white/65")}>
            Fast, reliable and affordable internet solutions for homes, businesses and
            communities. Contact ICOLINK to check service availability in your area.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            {/* The sign-up green (cta), as on the header's button. */}
            <PrimaryLink
              to="/pricing"
              hideArrow
              className="rounded bg-cta px-8 fs-13 font-medium uppercase shadow-none hover:translate-y-0 hover:bg-cta-hover hover:shadow-none"
            >
              View internet packages
            </PrimaryLink>
            <PrimaryLink
              to="/contact"
              hideArrow
              className="rounded bg-white px-8 fs-13 font-medium uppercase text-black shadow-none hover:translate-y-0 hover:bg-gray-100 hover:text-black hover:shadow-none"
            >
              Contact ICOLINK
            </PrimaryLink>
          </div>
        </div>

        {/* Layout spacer for the map column. It must not take the mouse,
            or it would swallow hover on the map pins beneath it. */}
        <div className="pointer-events-none relative hidden min-h-[340px] lg:block" aria-hidden />
      </div>

      {/* The reference anchors a trust strip to the bottom edge of the hero
          rather than nesting it in the copy column: a line of copy over a row
          of key stats, pinned bottom on desktop and in normal flow on mobile. */}
      <div className="relative z-10 pb-10 lg:absolute lg:inset-x-0 lg:bottom-0 lg:pb-10">
        <div className="page-container">
          <p
            className="fs-26 max-sm:fs-22 font-normal leading-[1.2] tracking-tight text-white"
            style={{ fontFamily: "'Poppins', sans-serif" }}
          >
            Internet for <span className="text-cta">homes, businesses and communities</span>
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-x-9 gap-y-4 max-sm:mt-4 max-sm:flex-nowrap max-sm:justify-between max-sm:gap-x-2">
            {heroStats.map(({ value, label }) => (
              <div
                key={label}
                className="flex items-baseline gap-2 whitespace-nowrap text-white max-sm:gap-1"
              >
                <span
                  className="text-2xl font-semibold max-sm:text-lg"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {value}
                </span>
                <span className="fs-13 uppercase tracking-wide text-white/65 max-sm:fs-11 max-sm:tracking-normal">
                  {label}
                </span>
              </div>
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
      <WhyICOLINK />
      <PricingFeature />
      <PackagesSection />
      <CustomerStories />
      <Testimonials />
      <StatsPanel />
      <TailoredContent />
      <CtaBanner
        text="Need internet service in your area?"
        label="Contact ICOLINK"
        to="/contact"
      />
      <StartQuestions />
      <LatestArticles />
      <TrustSection />
      <FaqSection />
      <NewsletterBand />
    </>
  );
}
