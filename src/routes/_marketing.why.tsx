import { createFileRoute } from "@tanstack/react-router";
import { MapPin, Zap } from "lucide-react";
import type { ReactNode } from "react";
import { fxPad, fxPageH1, fxPageH2, ActionPill, OutlinePill } from "@/components/app/marketing/fx";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_marketing/why")({
  head: () => ({
    meta: [
      { title: "Why ICOLINK — Internet and CCTV for Kenya" },
      {
        name: "description",
        content:
          "Fast, reliable and affordable internet and CCTV installation for homes, businesses and communities in Nyahururu, Maralal, Ol Kalou and Ma4.",
      },
    ],
  }),
  component: WhyPage,
});

/*
 * A navy hero with a photo behind the copy, then alternating pale-grey
 * and white bands of two-column callouts, one navy band, and a navy close.
 *
 * Type follows the site's page scale (fxPageH1/H2/H3 in fx.tsx) with 16/22 body.
 */
const h1Cls = fxPageH1;
const h2Cls = fxPageH2;
const bodyCls = "fs-16 lh-22";

const img = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1400&q=72`;

/* ───────────────────────────────────────────────────────────────── hero */

const HERO_IMG = img("1551288049-bebda4e38f71");

function Hero() {
  return (
    <section className="relative overflow-hidden bg-fx-navy">
      {/* From lg the photo fills the band behind the copy, as on the
          reference, with a navy wash from the left keeping the copy legible. */}
      <img
        src={HERO_IMG}
        alt=""
        className="absolute inset-0 hidden h-full w-full object-cover lg:block"
      />
      <div
        className="absolute inset-0 hidden lg:block"
        style={{
          background:
            "linear-gradient(90deg, #12225c 0%, #12225c 36%, rgb(18 34 92 / 0.6) 62%, rgb(18 34 92 / 0.15) 100%)",
        }}
        aria-hidden
      />

      <div className="page-container relative">
        <div className="max-w-[600px] py-[110px] lg:py-[150px]">
          <h1 className={cn(h1Cls, "text-white")}>Internet and CCTV you can rely on</h1>
          <p className={cn(bodyCls, "mt-[20px] text-white")}>
            ICOLINK Technologies Limited provides fast, reliable and affordable internet and CCTV
            installation for homes, businesses and communities in Kenya.
          </p>
          <div className="mt-[24px] flex flex-wrap gap-[10px]">
            <ActionPill to="/contact">Request installation</ActionPill>
            <OutlinePill to="/pricing" tone="white">
              View packages
            </OutlinePill>
          </div>
        </div>
      </div>

      {/* Below lg the photo sits under the copy instead of behind it. */}
      <img
        src={HERO_IMG}
        alt="A family using the internet at home"
        className="block aspect-[3/2] w-full object-cover lg:hidden"
      />
    </section>
  );
}

/* ─────────────────────────────────────────────────── shared building blocks */

/** A centred section heading with its lead, as the reference opens a band. */
function SectionTitle({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mx-auto max-w-[990px] text-center">
      <h2 className={cn(h2Cls, "text-fx-navy")}>{title}</h2>
      {children ? (
        <div className={cn(bodyCls, "mt-[16px] space-y-[16px] text-fx-navy")}>{children}</div>
      ) : null}
    </div>
  );
}

/**
 * The reference's two-column callout: media on one side, copy on the other,
 * each half the row. By default the media leads (left on desktop, on top on
 * phones); `reverse` puts the copy first on both, and `textFirstOnMobile`
 * keeps the media left on desktop but moves the copy above it on phones.
 */
function Callout({
  title,
  media,
  reverse = false,
  textFirstOnMobile = false,
  cta,
  children,
}: {
  title?: string;
  media: ReactNode;
  reverse?: boolean;
  textFirstOnMobile?: boolean;
  cta?: { to: string; label: string };
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex gap-[30px] py-[12px] lg:items-center lg:py-[50px]",
        reverse || textFirstOnMobile ? "flex-col-reverse" : "flex-col",
        reverse ? "lg:flex-row-reverse" : "lg:flex-row",
      )}
    >
      <div className="lg:flex-1">{media}</div>
      <div className="lg:flex-1">
        {title ? <h2 className={cn(h2Cls, "text-fx-navy")}>{title}</h2> : null}
        <div
          className={cn(
            bodyCls,
            "space-y-[16px] text-fx-navy [&_li]:mb-[16px] [&_ul]:ml-[20px] [&_ul]:list-disc",
            title && "mt-[20px]",
          )}
        >
          {children}
        </div>
        {cta ? (
          <OutlinePill to={cta.to} className="mt-[28px]">
            {cta.label}
          </OutlinePill>
        ) : null}
      </div>
    </div>
  );
}

function Photo({ id, alt }: { id: string; alt: string }) {
  return (
    <img
      src={img(id)}
      alt={alt}
      loading="lazy"
      className="aspect-[3/2] w-full rounded-[10px] object-cover"
    />
  );
}

/* ──────────────────────────────────────────── 1. coverage and speeds */

const coverage = [
  { label: "Service areas", value: "4" },
  { label: "Mbps options", value: "8–35" },
  { label: "Monthly plans", value: "5" },
];

const coverageTeasers = [
  {
    icon: Zap,
    title: "Speeds for every need",
    body: "Choose from 8 Mbps up to 35 Mbps depending on your area, for streaming, learning, working and business.",
  },
  {
    icon: MapPin,
    title: "Local support",
    body: "Our team is based in the communities we serve, ready to help with installation, packages and connection questions.",
  },
];

function Coverage() {
  return (
    <section className="bg-fx-bg">
      <div className={cn("page-container", fxPad)}>
        <div className="grid gap-[50px] rounded-[10px] bg-white p-[24px] sm:p-[40px] lg:grid-cols-[1.3fr_1fr_1fr] lg:gap-[30px] lg:p-[50px]">
          <div>
            <h2 className={cn(h2Cls, "text-fx-navy")}>Coverage that fits your area</h2>
            <p className={cn(bodyCls, "mt-[20px] text-fx-navy")}>
              Packages are tailored to each service area, so you get speeds and pricing that match
              where you live or work.
            </p>
            <dl className="mt-[28px] grid grid-cols-3 gap-[16px] border-t border-fx-line pt-[20px]">
              {coverage.map((r) => (
                <div key={r.label} className="flex flex-col-reverse">
                  <dt className="fs-13 lh-20 text-fx-navy/70">{r.label}</dt>
                  <dd className="numeric fs-30 font-light lh-40 text-fx-navy">{r.value}</dd>
                </div>
              ))}
            </dl>
            <ActionPill to="/pricing" className="mt-[28px]">
              See internet packages
            </ActionPill>
            <p className="mt-[24px] fs-13 lh-20 text-fx-navy/70">
              Speeds and prices vary by service area. Contact us to confirm what is available for
              your location.
            </p>
          </div>

          {coverageTeasers.map((t) => (
            <article
              key={t.title}
              className="flex flex-col rounded-[10px] border border-fx-line p-[30px]"
            >
              <t.icon className="size-[40px] text-fx-blue" strokeWidth={1.5} aria-hidden />
              <h3 className="mt-[24px] fs-24 font-medium lh-30 text-fx-navy lg:fs-20 lg:lh-26">
                {t.title}
              </h3>
              <p className={cn(bodyCls, "mt-[10px] text-fx-navy")}>{t.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────── 2. service areas and installation */

function ServiceAndInstallation() {
  return (
    <section className="bg-white">
      <div className="page-container py-[44px] lg:py-[30px]">
        <Callout
          reverse
          title="Where we provide service"
          media={<Photo id="1556742049-0cfed4f6a45d" alt="A home connected to the internet" />}
          cta={{ to: "/contact", label: "Check availability" }}
        >
          <p>
            ICOLINK serves Nyahururu, Maralal, Ol Kalou and Ma4, with internet for homes and
            businesses and CCTV installation for both.
          </p>
          <p>
            Packages differ by area. Nyahururu, Ol Kalou and Ma4 offer speeds from 8 Mbps to 30
            Mbps, while Maralal offers speeds from 12 Mbps to 35 Mbps.
          </p>
          <p>Contact us and we will confirm what is available where you are.</p>
        </Callout>

        <Callout
          textFirstOnMobile
          title="Installation and support"
          media={<Photo id="1512941937669-90a1b58e7e9c" alt="A phone on a desk" />}
          cta={{ to: "/contact", label: "Arrange installation" }}
        >
          <p>Whether you need internet at home, at work or CCTV for your property, we can help:</p>
          <ul>
            <li>Home internet installation</li>
            <li>Business internet setup</li>
            <li>CCTV installation for homes and businesses</li>
            <li>Customer support by phone, email and WhatsApp</li>
          </ul>
          <p>
            Tell us your location and what you need. We will help you choose a package and arrange
            installation.
          </p>
        </Callout>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────── 3. reliable connectivity */

function ReliableConnectivity() {
  return (
    <section className="bg-fx-navy">
      <div className={cn("page-container", fxPad)}>
        <div className="grid gap-[40px] md:grid-cols-2 md:items-center md:gap-[30px]">
          <div>
            <h2 className={cn(h2Cls, "text-white")}>Reliable connectivity, close to home</h2>
            <div className={cn(bodyCls, "mt-[16px] space-y-[16px] text-white")}>
              <p>
                A stable connection matters for work, school and entertainment. We help keep yours
                running so you can stay connected to what matters.
              </p>
              <p>
                When something needs attention, our local team is a call, email or WhatsApp message
                away.
              </p>
            </div>
          </div>

          {/* The reference's large-image tile: a short photo under a faint
              blue gradient, then the title and a line of copy. */}
          <article className="p-[20px]">
            <div className="relative h-[150px] overflow-hidden rounded-[10px]">
              <img
                src={img("1559526324-4b87b5e36e44")}
                alt="A laptop on a desk"
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <span
                className="absolute inset-0 opacity-15"
                style={{ background: "linear-gradient(225deg, #1e95cb 0%, #11377c 100%)" }}
                aria-hidden
              />
            </div>
            <h3 className="mt-[30px] fs-24 font-normal lh-30 text-white">
              Support when you need it
            </h3>
            <p className="mt-[10px] fs-14 lh-20 text-white">
              Reach our team by phone, email or WhatsApp for help with your connection, package or
              installation.
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────────────────── 4. the advantage, two text-only teasers */

const advantages = [
  {
    title: "Internet built for everyday life",
    body: "Home and business packages for streaming, learning, working and staying in touch, with speeds from 8 Mbps to 35 Mbps depending on your area.",
  },
  {
    title: "CCTV installation for peace of mind",
    body: "We install CCTV for homes and businesses, so you can keep an eye on what matters. Contact us to discuss what your property needs.",
  },
];

function Advantage() {
  return (
    <section className="bg-fx-bg">
      <div className={cn("page-container", fxPad)}>
        <h2 className={cn(h2Cls, "text-fx-navy lg:text-center")}>The ICOLINK advantage</h2>
        <div className="mt-[25px] grid gap-[50px] lg:mt-[50px] lg:grid-cols-2 lg:gap-[30px]">
          {advantages.map((a) => (
            <div key={a.title}>
              <h3 className="fs-27 font-medium lh-40 text-fx-navy md:fs-28 md:lh-36 min-[1440px]:fs-30 min-[1440px]:lh-40">
                {a.title}
              </h3>
              <p className={cn(bodyCls, "mt-[10px] text-fx-navy")}>{a.body}</p>
            </div>
          ))}
        </div>
        <div className="mt-[50px] text-center">
          <ActionPill to="/contact">Talk to ICOLINK</ActionPill>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────────────────── 5. pricing, then CCTV services */

function PricingAndCctv() {
  return (
    <section className="bg-white">
      <div className={cn("page-container", fxPad)}>
        <SectionTitle title="Simple monthly pricing">
          <p>
            ICOLINK charges a straightforward monthly price for internet, listed by service area. In
            Nyahururu, Ol Kalou and Ma4, packages run from KSh 1,500 to KSh 3,500 per month. In
            Maralal, they run from KSh 2,000 to KSh 4,000 per month.
          </p>
          <p>
            The price depends on the speed you choose and the area you are in. Contact us to confirm
            the package that fits your location.
          </p>
        </SectionTitle>

        <div className="mt-[20px] lg:mt-[30px]">
          <Callout
            reverse
            title="CCTV for homes and businesses"
            media={<Photo id="1604594849809-dfedbc827105" alt="A security camera on a building" />}
            cta={{ to: "/contact", label: "Ask about CCTV" }}
          >
            <p>
              Alongside internet, ICOLINK installs CCTV for homes and businesses. It is a simple way
              to keep an eye on your property and the people and things that matter to you.
            </p>
            <p>
              Tell us about your property and what you want to cover, and we will discuss the
              installation with you.
            </p>
          </Callout>
        </div>
      </div>
    </section>
  );
}

/* ──────────────────────────────── 6. how packages work, with an example */

/**
 * Stands in for the reference's spread diagram: one example package with its
 * monthly price and the service areas it covers.
 */
function PackageExample() {
  return (
    <div className="rounded-[10px] bg-white p-[24px] ring-1 ring-fx-line sm:p-[40px]">
      <p className="fs-13 font-medium uppercase tracking-[0.03em] text-fx-navy/70">
        Example package
      </p>
      <p className="numeric mt-[8px] fs-40 font-light lh-50 text-fx-navy">20 Mbps</p>
      <p className={cn(bodyCls, "mt-[4px] text-fx-navy/70")}>KSh 2,500 per month</p>

      <dl className={cn(bodyCls, "mt-[24px] divide-y divide-fx-line text-fx-navy")}>
        <div className="flex items-baseline justify-between gap-4 pb-[14px]">
          <dt className="flex items-center gap-[10px]">
            <span className="size-[10px] rounded-full bg-fx-navy" aria-hidden />
            Nyahururu · Ol Kalou · Ma4
          </dt>
          <dd className="numeric font-medium">KSh 2,500</dd>
        </div>
        <div className="flex items-baseline justify-between gap-4 pt-[14px]">
          <dt className="flex items-center gap-[10px]">
            <span className="size-[10px] rounded-full bg-fx-green" aria-hidden />
            Maralal
          </dt>
          <dd className="numeric font-medium text-fx-green">KSh 3,000</dd>
        </div>
      </dl>
    </div>
  );
}

function PackagesWork() {
  return (
    <section className="bg-fx-bg">
      <div className={cn("page-container", fxPad)}>
        <SectionTitle title="How our packages work">
          <p>
            Every package is a simple monthly price. Choose the speed that suits you and your area,
            and contact us to arrange installation.
          </p>
        </SectionTitle>

        <div className="mt-[20px] lg:mt-[30px]">
          <Callout
            media={<PackageExample />}
            cta={{ to: "/pricing", label: "See internet packages" }}
          >
            <p>
              For example, a 20 Mbps package is KSh 2,500 per month in Nyahururu, Ol Kalou and Ma4,
              and KSh 3,000 per month in Maralal.
            </p>
            <p>
              Speeds range from 8 Mbps to 35 Mbps depending on your area. Tell us what you need and
              we will help you choose.
            </p>
          </Callout>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────────────────────────── 7. support, one callout */

function Support() {
  return (
    <section className="bg-white">
      <div className="page-container py-[44px] lg:py-[30px]">
        <Callout
          reverse
          title="Support that keeps you connected"
          media={
            <Photo id="1454165804606-c3d57bc86b40" alt="A team helping a customer at a table" />
          }
          cta={{ to: "/help", label: "Visit the help centre" }}
        >
          <p>
            Our local team is here when you need help with your connection, package or installation.
            We aim to make getting and staying online as easy as possible.
          </p>
          <p>
            Reach us by phone on 0703 126 213, by email at icolinktechnologies@gmail.com, or on
            WhatsApp at ICOLINK.
          </p>
          <p>
            Whether you are setting up a new connection or need a hand with an existing one, we are
            happy to help.
          </p>
        </Callout>
      </div>
    </section>
  );
}

/* ────────────────────────────────────────────────────── 8. the navy close */

function Close() {
  return (
    <section className="bg-fx-navy">
      <div className="page-container flex flex-col gap-[24px] py-[40px] sm:flex-row sm:items-center sm:justify-between">
        <p className="fs-24 font-light lh-30 text-white">It&apos;s your connection. Get started.</p>
        <div className="flex flex-wrap gap-[10px]">
          <OutlinePill to="/pricing" tone="white">
            View packages
          </OutlinePill>
          <ActionPill to="/contact">Contact ICOLINK</ActionPill>
        </div>
      </div>
    </section>
  );
}

function WhyPage() {
  return (
    <>
      <Hero />
      <Coverage />
      <ServiceAndInstallation />
      <ReliableConnectivity />
      <Advantage />
      <PricingAndCctv />
      <PackagesWork />
      <Support />
      <Close />
    </>
  );
}
