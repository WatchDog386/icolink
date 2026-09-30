import { createFileRoute } from "@tanstack/react-router";
import {
  BellRing,
  CircleCheck,
  type LucideIcon,
  PlayCircle,
  UserRound,
  Wrench,
} from "lucide-react";
import type { ReactNode } from "react";
import { LogoMark } from "@/components/app/Logo";
import {
  ArrowLink,
  fxCardTitle,
  fxCopy,
  fxCopyDark,
  fxPageH1,
  fxPageH2,
  GreenPill,
  OutlinePill,
} from "@/components/app/marketing/fx";
import { HeroTabs } from "@/components/app/marketing/HeroTabs";
import { developerMenu, menuTiles } from "@/components/app/marketing/siteNav";
import { WindowFrame } from "@/components/app/marketing/ui";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_marketing/developers")({
  head: () => ({
    meta: [
      { title: "Developers — TrioPay" },
      {
        name: "description",
        content:
          "Versioned REST API, sandbox keys, signed webhooks and idempotency-first design. Merchant-scoped data, no cross-tenant access, ever.",
      },
    ],
  }),
  component: DevelopersPage,
});

/*
 * Laid out after forex.com's "Why us" page, component for component:
 *
 *   navy hero, photo behind the copy, the Developers menu as tiles
 *   grey band — centred title over ticked 24px bullets, two columns from xl
 *   "five reasons", each a two-column callout (copy left, media right) whose
 *   copy is led by a 75px numeral:
 *     1  white — beside a code sample
 *     2  grey  — beside navy "boxed" bars, label left and 40px figure right
 *     3  navy  — beside white boxed bars, with a 12px footnote
 *     4  a #0954b5 panel straddling the navy and the white, beside the logo
 *     5  white — beside a photo, then three-up icon teasers and an FAQ link
 */

const unsplash = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1400&q=72`;

const HERO_IMG = unsplash("1498050108023-c5249f4df085");

const REQUEST = `curl https://api.triopay.io/api/v1/payments \\
  -H "Authorization: Bearer $TRIOPAY_SECRET" \\
  -H "Idempotency-Key: ORDER-12345" \\
  -d '{
    "amount": 500000,
    "currency": "KES",
    "reference": "ORDER-12345",
    "payment_method": "mpesa"
  }'`;

/* ───────────────────────────────────────────────────────────────── hero */

function Hero() {
  return (
    <section className="relative overflow-hidden bg-fx-navy">
      <img
        src={HERO_IMG}
        alt=""
        className="absolute inset-0 hidden h-full w-full object-cover lg:block"
      />
      <div
        className="absolute inset-0 hidden lg:block"
        style={{
          background:
            "linear-gradient(90deg, #12225c 0%, #12225c 38%, rgb(18 34 92 / 0.6) 64%, rgb(18 34 92 / 0.15) 100%)",
        }}
        aria-hidden
      />
      <div className="page-container relative">
        <HeroTabs label="Developers" tabs={menuTiles(developerMenu, "/developers")} />
        <div className="max-w-[600px] py-[50px] lg:py-[90px]">
          <h1 className={cn(fxPageH1, "text-white")}>See why developers build on TrioPay</h1>
          <p className={cn(fxCopyDark, "mt-[20px]")}>
            As a payments platform offering one API for every rail, a sandbox that behaves like
            production, transparent pricing and more, we&apos;re here to support you every step of
            the way.
          </p>
          <div className="mt-[28px] flex flex-wrap gap-[10px]">
            <GreenPill to="/register">Get sandbox keys</GreenPill>
            <OutlinePill to="/docs" tone="white">
              Read the docs
            </OutlinePill>
          </div>
        </div>
      </div>
      <img
        src={HERO_IMG}
        alt="A laptop showing code"
        className="block aspect-[3/2] w-full object-cover lg:hidden"
      />
    </section>
  );
}

/* ─────────────────────── safe by design: ticked 24px bullets, on grey */

const guarantees = [
  [
    "Merchant-scoped data — no cross-tenant access, ever",
    "Every mutating endpoint takes an Idempotency-Key, so a retry never charges twice",
    "HMAC-signed webhooks you verify with a constant-time comparison",
  ],
  [
    "Sandbox keys that never move real money",
    "The same response envelope on every call, with a request_id you can quote to support",
    "An OpenAPI spec for generating a client in any language",
  ],
];

/**
 * The reference's bulleted list: a 24px tick in its own column and the line
 * beside it set as a 24/30 medium bullet title, 36px apart.
 */
function Guarantees() {
  return (
    <section className="bg-fx-bg">
      <div className="page-container py-[60px] lg:py-[90px]">
        <h2 className={cn(fxPageH2, "text-center text-fx-navy")}>
          Your integration is safe by design
        </h2>
        <div className="mx-auto mt-[35px] grid max-w-[1140px] gap-x-[60px] xl:grid-cols-2">
          {guarantees.map((col, i) => (
            <ul key={i}>
              {col.map((g) => (
                <li key={g} className="mb-[36px] flex gap-[16px]">
                  <CircleCheck
                    className="mt-[4px] size-[24px] shrink-0 text-fx-green"
                    strokeWidth={2}
                    aria-hidden
                  />
                  <p className="text-[20px] font-medium leading-[26px] text-black md:text-[24px] md:leading-[30px]">
                    {g}
                  </p>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────── the five reasons, numbered callouts */

type Tone = "white" | "grey" | "navy" | "blue";

/**
 * The reference's numbered two-column callout: copy left, media right (copy
 * first on phones), the copy led by a numeral in a 75px column. Every numeral
 * is the same light grey, on white, grey, navy and blue alike.
 */
function NumberedCallout({
  n,
  tone,
  title,
  media,
  cta,
  children,
}: {
  n: number;
  tone: Tone;
  title: string;
  media: ReactNode;
  cta?: { to: string; label: string };
  children: ReactNode;
}) {
  const dark = tone === "navy" || tone === "blue";
  return (
    <div className="flex flex-col-reverse gap-[40px] lg:flex-row-reverse lg:items-center lg:gap-[50px]">
      <div className="lg:flex-1">{media}</div>
      <div className="flex gap-[20px] lg:flex-1">
        <span
          aria-hidden
          className="numeric w-[56px] shrink-0 text-[84px] font-semibold leading-[0.9] text-[#b1b8ba] md:w-[75px] md:text-[112px]"
        >
          {n}
        </span>
        <div className="min-w-0 pt-[6px]">
          <h3 className={cn(fxPageH2, dark ? "text-white" : "text-fx-navy")}>
            <span className="sr-only">{n}. </span>
            {title}
          </h3>
          <div className={cn(dark ? fxCopyDark : fxCopy, "mt-[16px] space-y-[12px]")}>
            {children}
          </div>
          {cta ? (
            <ArrowLink to={cta.to} tone={dark ? "white" : "navy"} className="mt-[24px]">
              {cta.label}
            </ArrowLink>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/**
 * The reference's boxed tiles: full-width bars stacked 10px apart, the label
 * left and a 40px figure right. Navy bars with white type on a light surface;
 * white bars with navy type on navy.
 */
function BoxedBars({
  bars,
  onNavy = false,
}: {
  bars: { label: string; value: string }[];
  onNavy?: boolean;
}) {
  return (
    <dl className="space-y-[10px]">
      {bars.map((b) => (
        <div
          key={b.label}
          className={cn(
            "flex items-center gap-[15px] p-[20px]",
            onNavy ? "border border-white bg-white text-fx-navy" : "bg-fx-navy text-white",
          )}
        >
          <dt className="flex-1 text-[16px] leading-[22px]">{b.label}</dt>
          <dd className="numeric text-right text-[32px] leading-none md:text-[40px]">{b.value}</dd>
        </div>
      ))}
    </dl>
  );
}

const supportTeasers: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: Wrench,
    title: "Receive help reviewing your integration",
    body: "An integration engineer checks your build against the pre-launch checklist before you swap to live keys.",
  },
  {
    icon: PlayCircle,
    title: "Get walkthroughs and tutorials",
    body: "Short videos on webhooks, idempotency and going live, from the people who answer your tickets.",
  },
  {
    icon: UserRound,
    title: "A named engineer at scale",
    body: "Processing above KES 1M a month? You get a named engineer who knows your integration.",
  },
  {
    icon: BellRing,
    title: "Always be in the loop",
    body: "We email you about breaking changes 90 days ahead, and every release lands in the changelog.",
  },
];

function FiveReasons() {
  return (
    <>
      {/* 1 — white, beside a code sample */}
      <section className="bg-white">
        <div className="page-container py-[60px] lg:py-[90px]">
          <h2 className={cn(fxPageH2, "text-center text-fx-navy")}>
            Five reasons to build on TrioPay
          </h2>
          <div className="mt-[50px]">
            <NumberedCallout
              n={1}
              tone="white"
              title="A powerful API and tools"
              cta={{ to: "/docs", label: "Read the quickstart" }}
              media={
                <WindowFrame label="POST /api/v1/payments">
                  <pre className="overflow-x-auto p-6 font-mono text-[13px] leading-relaxed text-gray-200">
                    {REQUEST}
                  </pre>
                  <div className="flex items-center justify-between border-t border-white/[0.07] px-6 py-3.5">
                    <span className="font-mono text-xs text-white/40">201 Created · 284ms</span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/15 px-2.5 py-1 text-xs font-bold text-brand-soft">
                      <span className="size-1.5 rounded-full bg-brand-soft" /> Sandbox
                    </span>
                  </div>
                </WindowFrame>
              }
            >
              <p>
                One API for M-Pesa, Airtel Money, cards and bank transfer, with typed SDKs for Node,
                PHP and Python and an OpenAPI spec for everything else.
              </p>
              <p>
                And when you start in the sandbox, an STK push simulator lets you take a full M-Pesa
                payment without touching a real phone.
              </p>
            </NumberedCallout>
          </div>
        </div>
      </section>

      {/* 2 — grey, beside navy boxed bars */}
      <section className="bg-fx-bg">
        <div className="page-container py-[50px] lg:py-[70px]">
          <NumberedCallout
            n={2}
            tone="grey"
            title="Straightforward pricing"
            cta={{ to: "/pricing", label: "Our pricing explained" }}
            media={
              <BoxedBars
                bars={[
                  { label: "M-Pesa, per successful payment", value: "1.5%" },
                  { label: "Airtel Money, per successful payment", value: "1.5%" },
                  { label: "Local cards, per successful payment", value: "2.9%" },
                  { label: "M-Pesa and Airtel Money fees capped at", value: "KES 300" },
                ]}
              />
            }
          >
            <p>
              We pride ourselves on one flat rate per rail and pricing that&apos;s fully
              transparent: no setup fee, no monthly minimum, and nothing at all on a failed payment.
              With us, you&apos;ll always know what a payment costs.
            </p>
          </NumberedCallout>
        </div>
      </section>

      {/* 3 — navy, beside white boxed bars */}
      <section className="bg-fx-navy">
        <div className="page-container pb-[150px] pt-[60px] lg:pb-[200px] lg:pt-[90px]">
          <NumberedCallout
            n={3}
            tone="navy"
            title="Built for things going wrong"
            cta={{ to: "/status", label: "Our uptime and incidents" }}
            media={
              <BoxedBars
                onNavy
                bars={[
                  { label: "M-Pesa STK prompts completing*", value: "92%" },
                  { label: "Mutating endpoints taking an Idempotency-Key", value: "100%" },
                  { label: "Webhook deliveries replayable from the dashboard", value: "100%" },
                ]}
              />
            }
          >
            <p>
              Networks drop, phones time out and customers double-tap. The API is built around those
              facts rather than the happy path, so a retry returns the original payment, never a
              second charge.
            </p>
            <p>
              What&apos;s more, signed webhooks are retried with exponential backoff until your
              server says it has them, so a slow afternoon never costs you an event.
            </p>
          </NumberedCallout>
          <p className="mt-[30px] text-[12px] leading-[18px] text-white">
            *Rolling 30-day M-Pesa STK success rate across all TrioPay merchants. Many factors can
            affect whether a prompt completes, including the customer&apos;s network and handset.
          </p>
        </div>
      </section>

      {/* 4 — a blue panel straddling the navy above and the white below */}
      <div className="relative">
        <div className="absolute inset-x-0 top-0 h-1/2 bg-fx-navy" aria-hidden />
        <div className="page-container relative -mt-[100px] lg:-mt-[140px]">
          <div className="rounded-[10px] bg-fx-blue px-[20px] py-[40px] sm:px-[40px] lg:px-[60px] lg:py-[70px]">
            <NumberedCallout
              n={4}
              tone="blue"
              title="Secure, compliant and accountable"
              cta={{ to: "/compliance", label: "Security and compliance" }}
              media={
                <div className="flex items-center justify-center gap-[18px] py-[20px]">
                  <LogoMark className="h-[96px] brightness-0 invert lg:h-[130px]" />
                  <span className="text-[44px] font-normal leading-none text-white lg:text-[60px]">
                    TrioPay
                  </span>
                </div>
              }
            >
              <p>
                When you take payments, you should have peace of mind that the money is safe. Every
                shilling sits in segregated settlement accounts with licensed Kenyan banks, separate
                from TrioPay&apos;s own funds.
              </p>
              <p>
                Our compliance program is built around the Central Bank of Kenya&apos;s guidelines
                for payment service providers, and every change to your data is written to an audit
                log.
              </p>
            </NumberedCallout>
          </div>
        </div>
      </div>

      {/* 5 — white, beside a photo, then the support teasers */}
      <section className="bg-white">
        <div className="page-container pb-[60px] pt-[70px] lg:pb-[90px] lg:pt-[90px]">
          <NumberedCallout
            n={5}
            tone="white"
            title="Dedicated support"
            cta={{ to: "/contact", label: "Get in touch with us" }}
            media={
              <img
                src={unsplash("1522202176988-66273c2fd55f")}
                alt="Colleagues working together at a laptop"
                loading="lazy"
                className="aspect-[3/2] w-full object-cover"
              />
            }
          >
            <p>
              Our Nairobi team knows Daraja error codes and settlement timings, and is on hand to
              help with your integration — replying inside one business day, and faster for anything
              blocking payments.
            </p>
          </NumberedCallout>

          <div className="mt-[70px] grid gap-x-[5%] gap-y-[50px] sm:grid-cols-2 lg:grid-cols-3">
            {supportTeasers.map((t) => (
              <div key={t.title} className="max-w-[400px]">
                <t.icon className="h-[40px] w-auto text-fx-blue" strokeWidth={1.5} aria-hidden />
                <h3 className={cn(fxCardTitle, "mt-[20px] text-fx-navy")}>{t.title}</h3>
                <p className={cn(fxCopy, "mt-[12px]")}>{t.body}</p>
              </div>
            ))}
          </div>
          <ArrowLink to="/help" className="mt-[40px]">
            See our FAQs
          </ArrowLink>
        </div>
      </section>
    </>
  );
}

function DevelopersPage() {
  return (
    <>
      <Hero />
      <Guarantees />
      <FiveReasons />
    </>
  );
}
