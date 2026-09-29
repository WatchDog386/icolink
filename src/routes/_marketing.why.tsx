import { createFileRoute } from "@tanstack/react-router";
import { RefreshCw, Zap } from "lucide-react";
import type { ReactNode } from "react";
import { fxPad, fxPageH1, fxPageH2, GreenPill, OutlinePill } from "@/components/app/marketing/fx";
import { HeroTabs } from "@/components/app/marketing/HeroTabs";
import { growthStages, whyMenu } from "@/components/app/marketing/siteNav";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_marketing/why")({
  head: () => ({
    meta: [
      { title: "Why TrioPay — How your payments and your money move" },
      {
        name: "description",
        content:
          "See exactly how TrioPay routes your M-Pesa, Airtel Money and card payments, what we charge, how we pay you out and how we keep your funds safe.",
      },
    ],
  }),
  component: WhyPage,
});

/*
 * Laid out after forex.com's "Financial transparency" page: a navy hero with
 * a photo behind the copy and a row of icon tabs, then alternating pale-grey
 * and white bands of two-column callouts, one navy band, and a navy close.
 *
 * Type follows that page's scale (fxPageH1/H2/H3 in fx.tsx) with 16/22 body.
 */
const h1Cls = fxPageH1;
const h2Cls = fxPageH2;
const bodyCls = "text-[16px] leading-[22px]";

const img = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1400&q=72`;

/* ───────────────────────────────────────────────────────────────── hero */

/**
 * The header's "Why TrioPay" dropdown, repeated across the top of the hero as
 * the reference repeats its own section's menu: the two pages first, then the
 * growth stages after a hairline, as the dropdown splits them.
 */
const heroTabs = [
  ...whyMenu.map((m) => ({
    icon: m.icon,
    label: m.title,
    to: m.to,
    params: m.params,
    current: m.to === "/why",
  })),
  ...growthStages.map((s, i) => ({
    icon: s.icon,
    label: s.label,
    to: s.to,
    hash: s.hash,
    groupStart: i === 0,
  })),
];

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
        <HeroTabs label="Why TrioPay" tabs={heroTabs} />

        <div className="max-w-[600px] py-[50px] lg:py-[90px]">
          <h1 className={cn(h1Cls, "text-white")}>We&apos;re open about how your money moves</h1>
          <p className={cn(bodyCls, "mt-[20px] text-white")}>
            We always aim to be as clear as possible. On this page you can see exactly how TrioPay
            routes your payments, what we charge, and what happens to your funds between checkout
            and your bank.
          </p>
          <div className="mt-[24px] flex flex-wrap gap-[10px]">
            <GreenPill to="/register">Create a free account</GreenPill>
            <OutlinePill to="/pay/ORDER-12345" tone="white">
              Try the live demo
            </OutlinePill>
          </div>
        </div>
      </div>

      {/* Below lg the photo sits under the copy instead of behind it. */}
      <img
        src={HERO_IMG}
        alt="An analytics dashboard of payment figures on a tablet"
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

/* ──────────────────────────────────────────── 1. success rates, boxed beside cards */

const rails = [
  { label: "M-Pesa STK", value: "92%" },
  { label: "Airtel Money", value: "78%" },
  { label: "Cards", value: "71%" },
];

const successTeasers = [
  {
    icon: Zap,
    title: "Fast prompts, consistent routing",
    body: "We've automated every step between checkout and confirmation, so STK prompts reach your customer's phone in seconds, on the healthiest provider route.",
  },
  {
    icon: RefreshCw,
    title: "Retries that recover failed payments",
    body: "When a prompt times out or a provider drops the request, we try again on a safe route — with an idempotency key, so no customer is ever charged twice.",
  },
];

function SuccessRates() {
  return (
    <section className="bg-fx-bg">
      <div className={cn("page-container", fxPad)}>
        <div className="grid gap-[50px] rounded-[10px] bg-white p-[24px] sm:p-[40px] lg:grid-cols-[1.3fr_1fr_1fr] lg:gap-[30px] lg:p-[50px]">
          <div>
            <h2 className={cn(h2Cls, "text-fx-navy")}>Consistently high success rates</h2>
            <p className={cn(bodyCls, "mt-[20px] text-fx-navy")}>
              We route every payment to the rail most likely to complete it at that moment, so more
              of your customers finish paying on the first try.
            </p>
            <dl className="mt-[28px] grid grid-cols-3 gap-[16px] border-t border-fx-line pt-[20px]">
              {rails.map((r) => (
                <div key={r.label} className="flex flex-col-reverse">
                  <dt className="text-[13px] leading-[20px] text-fx-navy/70">{r.label}</dt>
                  <dd className="numeric text-[30px] font-light leading-[40px] text-fx-navy">
                    {r.value}*
                  </dd>
                </div>
              ))}
            </dl>
            <GreenPill to="/status" className="mt-[28px] bg-fx-orange hover:bg-fx-orange-hover">
              View live status
            </GreenPill>
            <p className="mt-[24px] text-[13px] leading-[20px] text-fx-navy/70">
              *Success rate is the share of payment prompts that complete, as a rolling 30-day
              average across all TrioPay merchants. It does not count payments a customer cancels
              before approving.
            </p>
          </div>

          {successTeasers.map((t) => (
            <article
              key={t.title}
              className="flex flex-col rounded-[10px] border border-fx-line p-[30px]"
            >
              <t.icon className="size-[40px] text-fx-blue" strokeWidth={1.5} aria-hidden />
              <h3 className="mt-[24px] text-[24px] font-medium leading-[30px] text-fx-navy lg:text-[20px] lg:leading-[26px]">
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

/* ─────────────────────────────────────── 2. routing and payouts, two callouts */

function RoutingAndPayouts() {
  return (
    <section className="bg-white">
      <div className="page-container py-[44px] lg:py-[30px]">
        <Callout
          reverse
          title="Where we route your payments"
          media={<Photo id="1556742049-0cfed4f6a45d" alt="A customer paying at a shop counter" />}
          cta={{ to: "/how-it-works", label: "Read how it works" }}
        >
          <p>
            M-Pesa, Airtel Money and cards don&apos;t share one pipe. We keep direct connections to
            Safaricom&apos;s Daraja API, Airtel Money and licensed card acquirers, and send each
            payment down the rail most likely to succeed.
          </p>
          <p>
            We also watch provider performance continuously, moving traffic away from a route the
            moment its success rate slips.
          </p>
        </Callout>

        <Callout
          textFirstOnMobile
          title="How we pay you out"
          media={<Photo id="1512941937669-90a1b58e7e9c" alt="A phone on a desk" />}
        >
          <p>
            Whether you run a market stall or a nationwide chain, we have several ways to get your
            money to you. They include:
          </p>
          <ul>
            <li>Next-business-day settlement to your bank account</li>
            <li>Instant payouts to M-Pesa, Paybill and Till numbers</li>
            <li>Pesalink transfers to any Kenyan bank</li>
            <li>The payouts API for automated disbursements</li>
          </ul>
          <p>
            Every settlement batch is itemised to the shilling, and the report matches your bank
            statement line for line.
          </p>
          <p>
            We aim to settle every business day. On a bank holiday or during a provider outage,
            settlement can move to the next working day — and we tell you before it does.
          </p>
        </Callout>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────── 3. provider uptime, navy band */

function ProviderUptime() {
  return (
    <section className="bg-fx-navy">
      <div className={cn("page-container", fxPad)}>
        <div className="grid gap-[40px] md:grid-cols-2 md:items-center md:gap-[30px]">
          <div>
            <h2 className={cn(h2Cls, "text-white")}>How provider uptime affects your payments</h2>
            <div className={cn(bodyCls, "mt-[16px] space-y-[16px] text-white")}>
              <p>
                Safaricom, Airtel and the card networks each have busy hours and the occasional
                outage. Most of the time you will never notice, because we route around them.
              </p>
              <p>
                When every route to a provider is down, we pass that on honestly: your checkout
                offers the rails that are working, rather than a prompt that will never arrive.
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
            <h3 className="mt-[30px] text-[24px] font-normal leading-[30px] text-white">
              Smart routing
            </h3>
            <p className="mt-[10px] text-[14px] leading-[20px] text-white">
              When one provider slows down, payments shift to the healthiest route automatically —
              and move back once it recovers.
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
    title: "We process your payments quickly and accurately",
    body: "Automated routing, retries and reconciliation mean fewer failed checkouts, and a ledger that agrees with your bank at the end of every day.",
  },
  {
    title: "We stand behind every payment",
    body: "If a payment posts incorrectly because of us, we fix it. Every shilling is a balanced double-entry in an immutable ledger, so there is always a trail to follow.",
  },
];

function Advantage() {
  return (
    <section className="bg-fx-bg">
      <div className={cn("page-container", fxPad)}>
        <h2 className={cn(h2Cls, "text-fx-navy lg:text-center")}>The TrioPay advantage</h2>
        <div className="mt-[25px] grid gap-[50px] lg:mt-[50px] lg:grid-cols-2 lg:gap-[30px]">
          {advantages.map((a) => (
            <div key={a.title}>
              <h3 className="text-[27px] font-medium leading-[40px] text-fx-navy md:text-[28px] md:leading-[36px] min-[1440px]:text-[30px] min-[1440px]:leading-[40px]">
                {a.title}
              </h3>
              <p className={cn(bodyCls, "mt-[10px] text-fx-navy")}>{a.body}</p>
            </div>
          ))}
        </div>
        <div className="mt-[50px] text-center">
          <GreenPill to="/register">Create a free account</GreenPill>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────── 5. fees compared, then how funds are held */

function FeesAndFunds() {
  return (
    <section className="bg-white">
      <div className={cn("page-container", fxPad)}>
        <SectionTitle title="How our fees compare">
          <p>
            We&apos;re a Kenyan company connected directly to every major payment rail, so there is
            no middleman taking a second cut. That lets us charge one flat rate per rail: 1.5% on
            M-Pesa and Airtel Money, and 2.9% on local cards.
          </p>
          <p>
            Pricing across the market changes often, so we review ours regularly to make sure you
            are getting good value.
          </p>
        </SectionTitle>

        <div className="mt-[20px] lg:mt-[30px]">
          <Callout
            reverse
            title="Securing your funds is our priority"
            media={<Photo id="1604594849809-dfedbc827105" alt="Coins stacked on a surface" />}
            cta={{ to: "/compliance", label: "Read why you can trust us" }}
          >
            <p>
              All merchant money is held in segregated settlement accounts with licensed Kenyan
              banks, separate from TrioPay&apos;s own funds. We never use your balance to run our
              business.
            </p>
            <p>
              Every movement is written to an audit trail, and our compliance program is built
              around the Central Bank of Kenya&apos;s guidelines for payment service providers.
            </p>
          </Callout>
        </div>
      </div>
    </section>
  );
}

/* ──────────────────────────────── 6. how TrioPay makes money, with the sum */

/**
 * Stands in for the reference's spread diagram: one M-Pesa sale split into
 * the fee and what is settled to the merchant, at the pricing page's rate.
 */
function FeeBreakdown() {
  return (
    <div className="rounded-[10px] bg-white p-[24px] ring-1 ring-fx-line sm:p-[40px]">
      <p className="text-[13px] font-medium uppercase tracking-[0.03em] text-fx-navy/70">
        One M-Pesa sale
      </p>
      <p className="numeric mt-[8px] text-[40px] font-light leading-[50px] text-fx-navy">
        KES 2,500.00
      </p>

      {/* 98.5 / 1.5 split. The fee sliver keeps a minimum width so it shows. */}
      <div className="mt-[24px] flex h-[14px] overflow-hidden rounded-full" aria-hidden>
        <span className="h-full bg-fx-green" style={{ width: "98.5%" }} />
        <span className="h-full min-w-[6px] flex-1 bg-fx-navy" />
      </div>

      <dl className={cn(bodyCls, "mt-[24px] divide-y divide-fx-line text-fx-navy")}>
        <div className="flex items-baseline justify-between gap-4 pb-[14px]">
          <dt className="flex items-center gap-[10px]">
            <span className="size-[10px] rounded-full bg-fx-navy" aria-hidden />
            TrioPay fee · 1.5%
          </dt>
          <dd className="numeric">− KES 37.50</dd>
        </div>
        <div className="flex items-baseline justify-between gap-4 pt-[14px]">
          <dt className="flex items-center gap-[10px]">
            <span className="size-[10px] rounded-full bg-fx-green" aria-hidden />
            Settled to you, next business day
          </dt>
          <dd className="numeric font-medium text-fx-green">KES 2,462.50</dd>
        </div>
      </dl>
    </div>
  );
}

function HowWeMakeMoney() {
  return (
    <section className="bg-fx-bg">
      <div className={cn("page-container", fxPad)}>
        <SectionTitle title="How does TrioPay make money?">
          <p>
            TrioPay is paid through a fee on each successful payment. There is no setup fee, no
            monthly minimum, and nothing at all on a payment that fails.
          </p>
        </SectionTitle>

        <div className="mt-[20px] lg:mt-[30px]">
          <Callout media={<FeeBreakdown />} cta={{ to: "/pricing", label: "See our pricing" }}>
            <p>
              If a customer pays KES 2,500 by M-Pesa, our 1.5% fee comes to KES 37.50, so KES
              2,462.50 is settled to your account the next business day.
            </p>
            <p>
              Fees on M-Pesa and Airtel Money are capped at KES 300 per payment, however large the
              sale.
            </p>
          </Callout>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────────────────────────── 7. managing risk, one callout */

function ManagingRisk() {
  return (
    <section className="bg-white">
      <div className="page-container py-[44px] lg:py-[30px]">
        <Callout
          reverse
          title="Managing risk on every payment"
          media={
            <Photo id="1454165804606-c3d57bc86b40" alt="A team reviewing figures at a table" />
          }
        >
          <p>
            As we make our money from fees, we don&apos;t profit when a payment fails or a dispute
            goes against you. Our incentive is the same as yours: payments that complete.
          </p>
          <p>
            Fraud checks score every card payment before it is authorised, and velocity limits catch
            unusual patterns on mobile money.
          </p>
          <p>
            Internal risk limits keep each merchant&apos;s exposure contained, so an issue with one
            business never puts another&apos;s money at risk.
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
        <p className="text-[24px] font-light leading-[30px] text-white">
          It&apos;s your business. Get paid.
        </p>
        <div className="flex flex-wrap gap-[10px]">
          <OutlinePill to="/login" tone="white">
            Log in
          </OutlinePill>
          <GreenPill to="/register">Create a free account</GreenPill>
        </div>
      </div>
    </section>
  );
}

function WhyPage() {
  return (
    <>
      <Hero />
      <SuccessRates />
      <RoutingAndPayouts />
      <ProviderUptime />
      <Advantage />
      <FeesAndFunds />
      <HowWeMakeMoney />
      <ManagingRisk />
      <Close />
    </>
  );
}
