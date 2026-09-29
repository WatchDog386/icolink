import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Headset,
  LayoutGrid,
  Smartphone,
  Wallet,
  Zap,
} from "lucide-react";
import type { ReactNode } from "react";
import { useRef } from "react";
import {
  ArrowLink,
  fxPad,
  fxPageH1,
  fxPageH2,
  fxPageH3,
  GreenPill,
  OutlinePill,
} from "@/components/app/marketing/fx";
import { HeroTabs, type HeroTab } from "@/components/app/marketing/HeroTabs";
import { growthStages } from "@/components/app/marketing/siteNav";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_marketing/customers")({
  head: () => ({
    meta: [
      { title: "Customers — TrioPay for every business" },
      {
        name: "description",
        content:
          "From market stalls to nationwide chains, see how entrepreneurs, startups, corporates and global brands get paid with TrioPay.",
      },
    ],
  }),
  component: CustomersPage,
});

/*
 * Laid out after forex.com's "Trading accounts" page (US), section for
 * section: a centred gradient hero with icon tiles, a navy band of numbered
 * steps, three account-style promos on a raised grey panel, a boxed "more
 * options" band, a navy "Why" band with a bordered "Who we are" callout,
 * image cards, a get-started bar straddling two sections, tutorial video
 * cards, the UK page's testimonial slider for customer quotes, a VIP-style
 * promo with titled bullets, and a navy close.
 *
 * Type is the reference's: regular-weight Poppins headings in navy, black
 * body copy at 16/22, a 24/30 lead under each promo title, and 20/26 medium
 * card titles. Section ids match the growth stages in whyNav.ts, which the
 * header dropdown and the hero tiles both link to.
 */

/** Body copy on light surfaces: the reference sets it black, not navy. */
const copy = "text-[16px] leading-[22px] text-black";
/** Body copy on navy. */
const copyDark = "text-[16px] leading-[22px] text-white";
/** Card and teaser titles: 20/26 medium. */
const cardTitle = "text-[20px] font-medium leading-[26px]";
/** forex.com's two brand blues, as its gradient heroes and CTA bars use them. */
const BLUE_GRADIENT = "linear-gradient(225deg, #1e95cb 0%, #11377c 48%, #12225c 100%)";
/** Anchored sections clear the sticky header when a tile or menu link jumps to them. */
const anchorCls = "scroll-mt-[110px]";

const unsplash = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1400&q=72`;

/** A green tick in a 24px column, as the reference's bulleted list. */
function Tick() {
  return (
    <Check className="mt-[1px] size-[22px] shrink-0 text-fx-green" strokeWidth={3} aria-hidden />
  );
}

/* ───────────────────────────────────────────────────────────────── hero */

const heroTabs: HeroTab[] = [
  { icon: LayoutGrid, label: "Overview", to: "/customers", current: true },
  ...growthStages.map((s) => ({ icon: s.icon, label: s.label, to: s.to, hash: s.hash })),
];

function Hero() {
  return (
    <section style={{ background: BLUE_GRADIENT }}>
      <div className="page-container">
        <HeroTabs label="Customers" tabs={heroTabs} centered />
        <div className="mx-auto max-w-[950px] pb-[70px] pt-[50px] text-center lg:pb-[110px] lg:pt-[70px]">
          <h1 className={cn(fxPageH1, "text-white")}>TrioPay for every business</h1>
          <p className="mx-auto mt-[20px] max-w-[640px] text-[18px] leading-[1.4] text-white">
            One payments platform. Four ways to grow — trusted by 2,400+ businesses across Kenya.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────── numbered steps, navy band */

const steps = [
  { title: "Sign up", body: "for a free account" },
  { title: "Verify", body: "your business, once" },
  { title: "Get paid", body: "by M-Pesa, Airtel Money and cards" },
];

/**
 * Big numerals joined by hairlines on desktop, as the reference's horizontal
 * numbered list; on phones the steps stack with a short rule between them.
 */
function Steps() {
  return (
    <section className="bg-fx-navy">
      <div className="page-container py-[50px] lg:py-[60px]">
        <ol className="flex flex-col items-center text-center text-white lg:flex-row lg:items-start">
          {steps.map((s, i) => (
            <li key={s.title} className="flex w-full flex-col items-center lg:flex-1">
              <div className="flex w-full items-center" aria-hidden>
                <span
                  className={cn("hidden h-px flex-1 bg-white lg:block", i === 0 && "lg:invisible")}
                />
                <span className={cn(fxPageH1, "numeric px-[30px]")}>{i + 1}</span>
                <span
                  className={cn(
                    "hidden h-px flex-1 bg-white lg:block",
                    i === steps.length - 1 && "lg:invisible",
                  )}
                />
              </div>
              <p className="mt-[6px] text-[20px] leading-[26px]">
                <span className="sr-only">Step {i + 1}: </span>
                {s.title}
              </p>
              <p className={cn(copyDark, "mt-[3px]")}>{s.body}</p>
              {i < steps.length - 1 ? (
                <span className="my-[20px] block h-[40px] w-px bg-white lg:hidden" aria-hidden />
              ) : null}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ───────────────────────── three growth-stage promos on a raised grey panel */

type PromoProps = {
  id: string;
  title: string;
  lead: string;
  bullets: string[];
  primary: { to: string; label: string };
  secondary?: { to: string; label: string };
  more: { to: string; label: string };
  footnote?: string;
  img: string;
  alt: string;
  imageLeft?: boolean;
};

/**
 * The reference's account promo: a 30px title, a 24px lead, ticked bullets, a
 * solid and (optionally) an outlined button and a "read more" link, beside an
 * image. The image sits right unless `imageLeft`; on phones it follows the copy.
 */
function Promo({
  id,
  title,
  lead,
  bullets,
  primary,
  secondary,
  more,
  footnote,
  img,
  alt,
  imageLeft = false,
}: PromoProps) {
  return (
    <div id={id} className={cn(anchorCls, "py-[40px] lg:py-[60px]")}>
      <div className="flex flex-col items-center gap-[40px] lg:flex-row lg:gap-0">
        <div
          className={cn(
            "w-full max-w-[450px] lg:w-1/2 lg:max-w-none",
            imageLeft ? "lg:order-2 lg:pl-[50px]" : "lg:pr-[50px]",
          )}
        >
          <h3 className={cn(fxPageH3, "text-fx-navy")}>{title}</h3>
          <p className="mt-[20px] text-[20px] leading-[26px] text-black lg:text-[24px] lg:leading-[30px]">
            {lead}
          </p>
          <ul className="mt-[30px] space-y-[20px]">
            {bullets.map((b) => (
              <li key={b} className={cn(copy, "flex gap-[16px]")}>
                <Tick />
                {b}
              </li>
            ))}
          </ul>
          <div className="mt-[32px] flex flex-wrap gap-[10px]">
            <GreenPill to={primary.to}>{primary.label}</GreenPill>
            {secondary ? <OutlinePill to={secondary.to}>{secondary.label}</OutlinePill> : null}
          </div>
          <ArrowLink to={more.to} className="mt-[22px]">
            {more.label}
          </ArrowLink>
          {footnote ? (
            <p className="mt-[20px] text-[13px] leading-[20px] text-black/70">{footnote}</p>
          ) : null}
        </div>
        <div className="w-full max-w-[450px] lg:w-1/2 lg:max-w-none">
          <img
            src={img}
            alt={alt}
            loading="lazy"
            className="aspect-[4/3] w-full rounded-[10px] object-cover"
          />
        </div>
      </div>
    </div>
  );
}

function GrowthStages() {
  return (
    <section className="bg-white">
      <div className="page-container py-[50px] lg:py-[70px]">
        <div className="rounded-[10px] bg-fx-bg px-[20px] shadow-[0_0_10px_0_rgb(0_0_0/0.14)] sm:px-[40px] lg:px-[60px]">
          <Promo
            id="entrepreneurs"
            title="For entrepreneurs"
            lead="Ideal if you sell through a shop, a stall or WhatsApp. Start taking payments the same day, with no code and no monthly fee."
            bullets={[
              "Payment links you can share in a chat in ten seconds",
              "M-Pesa and Airtel Money at 1.5%, capped at KES 300",
              "Money in your account the next business day",
            ]}
            primary={{ to: "/register", label: "Create a free account" }}
            secondary={{ to: "/pay/ORDER-12345", label: "Try the live demo" }}
            more={{ to: "/pricing", label: "Read more on pricing" }}
            img="https://i.pinimg.com/1200x/e2/bf/1d/e2bf1dde12c7a5550bdd494327caf8b1.jpg"
            alt="Fresh produce on a grocery shelf"
          />
          <Promo
            id="startups"
            imageLeft
            title="For startups"
            lead="Built for teams shipping a product: one API for every rail, and a sandbox that behaves like production."
            bullets={[
              "Typed SDKs for Node, PHP and Python",
              "An STK simulator, so you never test on a real phone",
              "Subscriptions with retries and dunning out of the box",
            ]}
            primary={{ to: "/register", label: "Get sandbox keys" }}
            more={{ to: "/docs", label: "Read more in the docs" }}
            footnote="*Sandbox access is free and needs no card. Live keys are issued once your business is verified."
            img={unsplash("1498050108023-c5249f4df085")}
            alt="A laptop showing code"
          />
          <Promo
            id="corporates"
            title="For corporates"
            lead="Collections and payouts at volume, with settlement your finance team can reconcile to the shilling."
            bullets={[
              "Itemised T+1 settlement that matches your bank statement",
              "Bulk payouts to wallets, Paybills, Tills and banks",
              "A named integration engineer above KES 1M a month",
            ]}
            primary={{ to: "/contact", label: "Talk to sales" }}
            secondary={{ to: "/pricing", label: "See pricing" }}
            more={{ to: "/compliance", label: "Read more on compliance" }}
            img={unsplash("1454165804606-c3d57bc86b40")}
            alt="A team reviewing figures at a table"
          />
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────── more options: boxed intro beside two cards */

const moreOptions = [
  {
    id: "global",
    title: "For global brands",
    body: "Take M-Pesa, Airtel Money and cards from Kenyan customers through one integration, with international cards and settlement to your bank.",
    to: "/pricing",
    label: "See international pricing",
  },
  {
    id: "marketplaces",
    title: "Marketplaces and platforms",
    body: "Split each payment between your sellers and your platform automatically, with subaccounts and itemised settlement for each.",
    to: "/contact",
    label: "Talk to sales",
  },
];

function MoreOptions() {
  return (
    <section className="bg-fx-bg">
      <div className={cn("page-container", fxPad)}>
        <div className="grid gap-[40px] rounded-[10px] bg-white p-[24px] sm:p-[40px] lg:grid-cols-[1.2fr_1fr_1fr] lg:gap-[30px] lg:p-[50px]">
          <div>
            <h2 className={cn(fxPageH2, "text-fx-navy")}>More ways to use TrioPay</h2>
            <p className={cn(copy, "mt-[20px]")}>
              For businesses whose needs go beyond a single checkout.
            </p>
          </div>
          {moreOptions.map((o) => (
            <article
              key={o.id}
              id={o.id}
              className={cn(
                anchorCls,
                "flex flex-col rounded-[10px] border border-fx-navy p-[30px]",
              )}
            >
              <h3 className={cn(cardTitle, "text-fx-navy")}>{o.title}</h3>
              <p className={cn(copy, "mt-[10px] flex-1")}>{o.body}</p>
              <ArrowLink to={o.to} className="mt-[24px]">
                {o.label}
              </ArrowLink>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────── why TrioPay, the navy band */

const whyTeasers = [
  {
    icon: Zap,
    title: "Payments that go through",
    body: "Smart routing and retries keep more than 92%* of M-Pesa prompts completing.",
    to: "/status",
    label: "Success rates",
  },
  {
    icon: Wallet,
    title: "Money you can account for",
    body: "A double-entry ledger behind every shilling, and a settlement report that matches your bank.",
    to: "/how-it-works",
    label: "How settlement works",
  },
  {
    icon: Smartphone,
    title: "Built for Kenyan rails",
    body: "M-Pesa, Airtel Money, Pesalink and cards, with payouts to wallets, Paybills, Tills and banks.",
    to: "/pricing",
    label: "Payment methods",
  },
  {
    icon: Headset,
    title: "Support that answers",
    body: "A Nairobi team that knows Daraja error codes, and replies inside one business day.",
    to: "/contact",
    label: "Contact support",
  },
];

function WhyTrioPay() {
  return (
    <section className="bg-fx-navy">
      <div className={cn("page-container", fxPad)}>
        <div className="mx-auto max-w-[760px] text-center">
          <h2 className={cn(fxPageH2, "text-white")}>Why TrioPay?</h2>
          <p className={cn(copyDark, "mt-[20px]")}>
            Our mission is to make getting paid as easy as taking cash. Whether your customers pay
            on their phone, on your website or at your counter, every payment lands in one dashboard
            and one ledger.
          </p>
        </div>

        <div className="mt-[50px] grid gap-[40px] sm:grid-cols-2 lg:grid-cols-4 lg:gap-[30px]">
          {whyTeasers.map((t) => (
            <div key={t.title} className="flex flex-col">
              <t.icon className="size-[40px] text-white" strokeWidth={1.5} aria-hidden />
              <h3 className={cn(cardTitle, "mt-[20px] text-white")}>{t.title}</h3>
              <p className={cn(copyDark, "mt-[10px] flex-1")}>{t.body}</p>
              <ArrowLink to={t.to} tone="white" className="mt-[20px]">
                {t.label}
              </ArrowLink>
            </div>
          ))}
        </div>

        {/* "Who we are", in a bordered box as the reference's callout: copy
            left, image right; on phones the copy leads. */}
        <div className="mt-[60px] flex flex-col-reverse gap-[30px] rounded-[10px] border border-white/40 p-[24px] sm:p-[40px] lg:flex-row-reverse lg:items-center">
          <div className="lg:flex-1">
            <img
              src={unsplash("1522202176988-66273c2fd55f")}
              alt="Colleagues working together at a laptop"
              loading="lazy"
              className="aspect-[3/2] w-full rounded-[10px] object-cover"
            />
          </div>
          <div className="lg:flex-1 lg:pr-[30px]">
            <h2 className={cn(fxPageH2, "text-white")}>Who we are</h2>
            <p className={cn(copyDark, "mt-[20px]")}>
              TrioPay is a Nairobi team of engineers, finance people and support staff. Since 2023
              we&apos;ve helped more than 2,400 businesses take M-Pesa, Airtel Money and cards — KES
              48B a year — through one integration and one ledger.
            </p>
            <ArrowLink to="/about" tone="white" className="mt-[24px]">
              About us
            </ArrowLink>
          </div>
        </div>

        <p className="mt-[30px] text-[13px] leading-[20px] text-white/70">
          *Rolling 30-day M-Pesa STK success rate across all TrioPay merchants.
        </p>
      </div>
    </section>
  );
}

/* ─────────────────────────────── how customers can pay: centred image cards */

const methods = [
  {
    label: "M-Pesa",
    body: "STK push, Paybill and Till — the way most of Kenya pays.",
    link: "M-Pesa pricing",
    img: "https://i.pinimg.com/736x/ff/99/6c/ff996c7c0ad94c9bd93002b69dcd5ff0.jpg",
    alt: "Mobile payments in Kenya",
  },
  {
    label: "Airtel Money",
    body: "A payment prompt straight to your customer's Airtel line.",
    link: "Airtel Money pricing",
    img: unsplash("1512941937669-90a1b58e7e9c"),
    alt: "A phone on a desk",
  },
  {
    label: "Cards",
    body: "Visa and Mastercard, from Kenya and around the world.",
    link: "Card pricing",
    img: unsplash("1556742049-0cfed4f6a45d"),
    alt: "A customer paying at a shop counter",
  },
  {
    label: "Bank transfer",
    body: "Pesalink transfers from any Kenyan bank, matched automatically.",
    link: "Bank transfer pricing",
    img: unsplash("1554224155-6726b3ff858f"),
    alt: "Paperwork and a calculator on a desk",
  },
];

function WaysToPay() {
  return (
    <section className="bg-white">
      <div className="page-container pb-[110px] pt-[60px] lg:pb-[130px] lg:pt-[80px]">
        <div className="mx-auto max-w-[760px] text-center">
          <h2 className={cn(fxPageH2, "text-fx-navy")}>How can your customers pay?</h2>
          <p className={cn(copy, "mt-[16px]")}>
            Whether they carry M-Pesa, an Airtel line or a card, your customers pay the way they
            prefer, and it all settles to one account.
          </p>
        </div>
        <div className="mt-[40px] grid gap-[20px] sm:grid-cols-2 lg:grid-cols-4">
          {methods.map((m) => (
            <article
              key={m.label}
              className="flex flex-col overflow-hidden rounded-[10px] border border-fx-line bg-white"
            >
              <img
                src={m.img}
                alt={m.alt}
                loading="lazy"
                className="aspect-[3/2] w-full object-cover"
              />
              <div className="flex flex-1 flex-col p-[24px]">
                <h3 className={cn(cardTitle, "text-fx-navy")}>{m.label}</h3>
                <p className={cn(copy, "mt-[8px] flex-1")}>{m.body}</p>
                <ArrowLink to="/pricing" className="mt-[20px]">
                  {m.link}
                </ArrowLink>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────── get-started bar, straddling the white and the grey */

/**
 * The reference's overlapping CTA bar: half over the section above, half over
 * the grey one below, on a full-bleed gradient image with a 24/30 title.
 */
function GetStarted() {
  return (
    <div className="relative -mt-[60px] lg:-mt-[70px]">
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-fx-bg" aria-hidden />
      <div className="page-container relative">
        <div
          className="flex flex-col items-center gap-[20px] rounded-[10px] px-[20px] py-[30px] text-center text-white sm:px-[30px] lg:flex-row lg:justify-between lg:text-left"
          style={{ background: BLUE_GRADIENT }}
        >
          <div>
            <h2 className="text-[24px] font-normal leading-[30px]">
              It&apos;s easy to get started
            </h2>
            <p className={cn(copyDark, "mt-[10px]")}>
              It&apos;s quick and easy to open your account with us.
              <br />
              Apply online in minutes with our simple, secure form.
            </p>
          </div>
          <GreenPill to="/register" className="shrink-0">
            Create a free account
          </GreenPill>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────────────────── dashboard tutorials, video cards */

/** From the video tutorials page, with a still that fits each subject. */
const tutorials = [
  {
    title: "TrioPay in 5 minutes: signup to first payment",
    length: "5:12",
    chapter: "Getting started",
    img: unsplash("1559526324-4b87b5e36e44"),
  },
  {
    title: "Taking your first M-Pesa payment",
    length: "7:24",
    chapter: "Getting started",
    img: unsplash("1512941937669-90a1b58e7e9c"),
  },
  {
    title: "Reading the dashboard: payments, payouts, settlements",
    length: "6:03",
    chapter: "Dashboard",
    img: unsplash("1551288049-bebda4e38f71"),
  },
];

/** The reference's video card: a still with its running time tabbed on the corner. */
function Tutorials() {
  return (
    <section className="bg-fx-bg">
      <div className="page-container pb-[60px] pt-[60px] lg:pb-[80px] lg:pt-[80px]">
        <div className="mx-auto max-w-[760px] text-center">
          <h2 className={cn(fxPageH2, "text-fx-navy")}>TrioPay dashboard tutorials</h2>
          <p className={cn(copy, "mt-[16px]")}>
            Find out how TrioPay works with these short and informative video guides.
          </p>
        </div>
        <div className="mt-[40px] grid gap-[30px] md:grid-cols-3">
          {tutorials.map((v) => (
            <Link key={v.title} to="/video-tutorials" className="group block">
              <div className="relative overflow-hidden">
                <img
                  src={v.img}
                  alt=""
                  loading="lazy"
                  className="aspect-[378/196] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <span className="absolute bottom-0 left-0 z-[2] flex items-center gap-[10px] bg-white/80 p-[10px] text-[12px] text-fx-blue">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 20 20"
                    aria-hidden
                    className="fill-current"
                  >
                    <path d="M0 0l20 10L0 20z" />
                  </svg>
                  <span className="numeric">{v.length}</span>
                </span>
              </div>
              <h3 className="mt-[14px] text-[16px] font-medium leading-[22px] text-black group-hover:text-fx-blue">
                {v.title}
              </h3>
              <p className="mt-[4px] text-[12px] text-black/70">{v.chapter}</p>
            </Link>
          ))}
        </div>
        <div className="mt-[40px] text-center">
          <ArrowLink to="/video-tutorials">See all video tutorials</ArrowLink>
        </div>
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────── customer quotes, a slider */

const quotes = [
  {
    quote:
      "M-Pesa failures dropped from 11% to under 3% in a month. The retry logic and status polling just work, so we stopped writing our own.",
    person: "Grace Wanjiru",
    company: "Founder, Duka Fresh",
  },
  {
    quote:
      "I sell through WhatsApp. A payment link takes ten seconds to make and the money is in my till the next morning.",
    person: "Amina Hassan",
    company: "Owner, Kaskazi Foods",
  },
  {
    quote:
      "We integrated in an afternoon. The sandbox STK simulator meant we never touched a real phone until go-live.",
    person: "Faith Achieng",
    company: "CTO, Nuru Health",
  },
  {
    quote:
      "Subscriptions on M-Pesa were the blocker for our whole model. Dunning and retries came out of the box.",
    person: "Wanjiku Njoroge",
    company: "Co-founder, Somo Learning",
  },
  {
    quote:
      "Reconciliation used to take two analysts a full day. Now finance exports the settlement file and they are done before the standup.",
    person: "Brian Otieno",
    company: "CFO, Safiri Travel",
  },
  {
    quote:
      "Payouts to our 400 riders used to take three days through the bank. Now it is same-day, every day, and the ledger proves it.",
    person: "Kevin Mutiso",
    company: "Ops Lead, Boda Rides",
  },
  {
    quote:
      "We collect in Nairobi, hold dollars, and pay suppliers in London. One account replaced three banking relationships.",
    person: "Daniel Kimani",
    company: "Finance Director, Jenga Homes",
  },
];

/**
 * The UK reference's testimonial slider: white quote cards on a pale panel,
 * scrolled a card at a time by the arrows or by swiping.
 */
function Testimonials() {
  const track = useRef<HTMLDivElement>(null);

  const scroll = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: reduce ? "auto" : "smooth" });
  };

  const arrowCls =
    "grid size-[44px] place-items-center rounded-full border-2 border-fx-navy text-fx-navy transition-colors hover:bg-fx-navy hover:text-white";

  return (
    <section id="stories" className={cn(anchorCls, "bg-white")}>
      <div className={cn("page-container", fxPad)}>
        <div className="rounded-[5px] bg-fx-bg px-[20px] py-[40px] sm:px-[40px] lg:pb-[50px] lg:pl-[80px] lg:pr-[100px]">
          <div className="flex flex-col gap-[20px] sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-[640px]">
              <h2 className={cn(fxPageH2, "text-fx-navy")}>What our customers say</h2>
              <p className={cn(copy, "mt-[20px]")}>
                Don&apos;t just take our word for it. Here&apos;s what the businesses running on
                TrioPay tell us.
              </p>
            </div>
            <div className="flex shrink-0 gap-[8px]">
              <button
                type="button"
                onClick={() => scroll(-1)}
                aria-label="Previous quotes"
                className={arrowCls}
              >
                <ChevronLeft className="size-5" strokeWidth={2.5} />
              </button>
              <button
                type="button"
                onClick={() => scroll(1)}
                aria-label="Next quotes"
                className={arrowCls}
              >
                <ChevronRight className="size-5" strokeWidth={2.5} />
              </button>
            </div>
          </div>

          <div
            ref={track}
            className="-mx-[10px] mt-[30px] flex snap-x snap-mandatory gap-[20px] overflow-x-auto px-[10px] pb-[10px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {quotes.map((q) => (
              <figure
                key={q.person}
                className="flex w-[85%] shrink-0 snap-start flex-col justify-between rounded-[5px] bg-white p-[30px] shadow-[0_0_10px_rgb(0_0_0/0.08)] sm:w-[384px] sm:p-[50px]"
              >
                <blockquote className="text-center text-[16px] leading-[22px] text-fx-navy md:text-[20px] md:leading-[30px]">
                  &ldquo;{q.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-[24px] text-center">
                  <span className="block text-[14px] font-medium text-fx-navy">{q.person}</span>
                  <span className="block text-[13px] text-black/70">{q.company}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ──────────────────────── lower fees as you grow: titled bullets, image left */

const scaleBenefits: { title: string; body: ReactNode }[] = [
  {
    title: "Volume pricing",
    body: "Custom per-rail rates based on your monthly volume, reviewed as you grow.",
  },
  {
    title: "A named account manager",
    body: "One-to-one help from someone who knows your integration and your numbers.",
  },
  {
    title: "Priority support",
    body: "Your questions go to the front of the queue, by phone or by email.",
  },
];

/**
 * The reference's VIP promo: image left (first on phones too), a 40px title,
 * a lead, and bullets with 24px medium titles over their descriptions.
 */
function ScalePromo() {
  return (
    <section className="bg-white">
      <div className="page-container pb-[60px] lg:pb-[90px]">
        <div className="flex flex-col items-center gap-[40px] lg:flex-row">
          <div className="w-full max-w-[450px] lg:w-1/2 lg:max-w-none lg:pr-[50px]">
            <img
              src={unsplash("1604594849809-dfedbc827105")}
              alt="Coins stacked on a surface"
              loading="lazy"
              className="aspect-[4/3] w-full rounded-[10px] object-cover"
            />
          </div>
          <div className="w-full max-w-[450px] lg:w-1/2 lg:max-w-none">
            <h2 className={cn(fxPageH2, "text-fx-navy")}>Lower your fees as you grow</h2>
            <p className={cn(copy, "mt-[20px]")}>
              Volume pricing and a dedicated team for businesses processing at scale.
            </p>
            <ul className="mt-[30px] space-y-[28px]">
              {scaleBenefits.map((b) => (
                <li key={b.title} className="flex gap-[16px]">
                  <Tick />
                  <div>
                    <p className="text-[20px] font-medium leading-[26px] text-black lg:text-[24px] lg:leading-[30px]">
                      {b.title}
                    </p>
                    <p className={cn(copy, "mt-[8px]")}>{b.body}</p>
                  </div>
                </li>
              ))}
            </ul>
            <ArrowLink to="/contact" className="mt-[30px]">
              Talk to sales
            </ArrowLink>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────────────────────────────────── the navy close */

function Close() {
  return (
    <section className="bg-fx-navy">
      <div className="page-container py-[50px] lg:py-[60px]">
        {/* Copy left, image right; on phones the copy leads. */}
        <div className="flex flex-col-reverse gap-[30px] lg:flex-row-reverse lg:items-center">
          <div className="lg:flex-1">
            <img
              src={unsplash("1551288049-bebda4e38f71")}
              alt="An analytics dashboard of payment figures on a tablet"
              loading="lazy"
              className="aspect-[3/2] w-full rounded-[10px] object-cover"
            />
          </div>
          <div className="lg:flex-1 lg:pr-[30px]">
            <h2 className={cn(fxPageH2, "text-white")}>Low fees mean nothing if payments fail</h2>
            <p className={cn(copyDark, "mt-[20px]")}>
              We work hard to get every payment through, and for transparency we publish our success
              rates and uptime. Can your provider say that?
            </p>
            <ArrowLink to="/status" tone="white" className="mt-[24px]">
              View our stats
            </ArrowLink>
          </div>
        </div>
      </div>
    </section>
  );
}

function CustomersPage() {
  return (
    <>
      <Hero />
      <Steps />
      <GrowthStages />
      <MoreOptions />
      <WhyTrioPay />
      <WaysToPay />
      <GetStarted />
      <Tutorials />
      <Testimonials />
      <ScalePromo />
      <Close />
    </>
  );
}
