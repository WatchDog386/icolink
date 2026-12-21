import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, ChevronLeft, ChevronRight, Headset, Smartphone, Wifi, Zap } from "lucide-react";
import type { ReactNode } from "react";
import { useRef } from "react";
import {
  ArrowLink,
  fxPad,
  fxPageH1,
  fxPageH2,
  fxPageH3,
  ActionPill,
  OutlinePill,
} from "@/components/app/marketing/fx";
import { publicApi } from "@/lib/api";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_marketing/customers")({
  head: () => ({
    meta: [
      { title: "Internet Services | ICOLINK Technologies Limited" },
      {
        name: "description",
        content:
          "Explore ICOLINK home internet, business internet, installation, customer support and CCTV installation services.",
      },
    ],
  }),
  component: CustomersPage,
});

/*
 * Laid out after forex.com's "Trading accounts" page (US), section for
 * section: a centred gradient hero, a navy band of numbered
 * steps, three account-style promos on a raised grey panel, a boxed "more
 * options" band, a navy "Why" band with a bordered "Who we are" callout,
 * image cards, a get-started bar straddling two sections, tutorial video
 * cards, the UK page's testimonial slider for customer quotes, a VIP-style
 * promo with titled bullets, and a navy close.
 *
 * Type is the reference's: regular-weight Poppins headings in navy, black
 * body copy at 16/22, a 24/30 lead under each promo title, and 20/26 medium
 * card titles. Section ids match the growth stages in siteNav.ts, which the
 * header dropdown links to.
 */

/** Body copy on light surfaces: the reference sets it black, not navy. */
const copy = "fs-16 lh-22 text-black";
/** Body copy on navy. */
const copyDark = "fs-16 lh-22 text-white";
/** Card and teaser titles: 20/26 medium. */
const cardTitle = "fs-20 font-medium lh-26";
/** forex.com's two brand blues, as its gradient heroes and CTA bars use them. */
const BLUE_GRADIENT = "linear-gradient(225deg, #1e95cb 0%, #11377c 48%, #12225c 100%)";
/** Anchored sections clear the sticky header when a menu link jumps to them. */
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

function Hero() {
  return (
    <section style={{ background: BLUE_GRADIENT }}>
      <div className="page-container">
        <div className="mx-auto max-w-[950px] pb-[130px] pt-[110px] text-center lg:pb-[161px] lg:pt-[121px]">
          <h1 className={cn(fxPageH1, "text-white")}>Internet services for homes and businesses</h1>
          <p className="mx-auto mt-[20px] max-w-[640px] fs-18 leading-[1.4] text-white">
            Home internet, business internet, installation and CCTV services from ICOLINK.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────── numbered steps, navy band */

const steps = [
  { title: "Choose", body: "your service area" },
  { title: "Explore", body: "monthly internet plans" },
  { title: "Connect", body: "with the ICOLINK team" },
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
              <p className="mt-[6px] fs-20 lh-26">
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
          <p className="mt-[20px] fs-20 lh-26 text-black lg:fs-24 lg:lh-30">{lead}</p>
          <ul className="mt-[30px] space-y-[20px]">
            {bullets.map((b) => (
              <li key={b} className={cn(copy, "flex gap-[16px]")}>
                <Tick />
                {b}
              </li>
            ))}
          </ul>
          <div className="mt-[32px] flex flex-wrap gap-[10px]">
            <ActionPill to={primary.to}>{primary.label}</ActionPill>
            {secondary ? <OutlinePill to={secondary.to}>{secondary.label}</OutlinePill> : null}
          </div>
          <ArrowLink to={more.to} className="mt-[22px]">
            {more.label}
          </ArrowLink>
          {footnote ? <p className="mt-[20px] fs-13 lh-20 text-black/70">{footnote}</p> : null}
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
            title="Home internet"
            lead="Internet packages for households, entertainment, learning and everyday online activities."
            bullets={[
              "Monthly plans listed by service area",
              "Options from 8 Mbps to 35 Mbps across listed areas",
              "Contact ICOLINK to confirm availability at your address",
            ]}
            primary={{ to: "/pricing", label: "View internet packages" }}
            secondary={{ to: "/contact", label: "Ask about availability" }}
            more={{ to: "/pricing", label: "See service areas and prices" }}
            img="/icolinkimage.jpg.jpeg"
            alt="ICOLINK team member helping a customer with internet services"
          />
          <Promo
            id="startups"
            imageLeft
            title="Business internet"
            lead="Connectivity solutions for businesses that depend on reliable internet access."
            bullets={[
              "Internet service for business needs",
              "Contact our team to ask about local availability",
              "Installation enquiries handled by ICOLINK support",
            ]}
            primary={{ to: "/contact", label: "Contact ICOLINK" }}
            more={{ to: "/pricing", label: "Explore internet packages" }}
            img="/project1.jpg.jpeg"
            alt="ICOLINK technicians working on a connectivity project"
          />
          <Promo
            id="corporates"
            title="Internet installation"
            lead="Contact ICOLINK to ask about installation and service availability in your area."
            bullets={[
              "Ask about service availability at your location",
              "Get in touch with our team about installation",
              "Discuss the right package for your needs",
            ]}
            primary={{ to: "/contact", label: "Ask about installation" }}
            secondary={{ to: "/pricing", label: "See packages" }}
            more={{ to: "/contact", label: "Contact our team" }}
            img="/project3.jpg.jpeg"
            alt="ICOLINK technicians installing network equipment"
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
    title: "CCTV installation",
    body: "CCTV installation solutions for homes and businesses.",
    to: "/contact",
    label: "Ask about CCTV installation",
  },
  {
    id: "marketplaces",
    title: "Customer support",
    body: "Get in touch with ICOLINK about packages, availability and services.",
    to: "/contact",
    label: "Contact ICOLINK",
  },
];

function MoreOptions() {
  return (
    <section className="bg-fx-bg">
      <div className={cn("page-container", fxPad)}>
        <div className="grid gap-[40px] rounded-[10px] bg-white p-[24px] sm:p-[40px] lg:grid-cols-[1.2fr_1fr_1fr] lg:gap-[30px] lg:p-[50px]">
          <div>
            <h2 className={cn(fxPageH2, "text-fx-navy")}>More ways ICOLINK can help</h2>
            <p className={cn(copy, "mt-[20px]")}>
              Explore internet, installation, CCTV and customer support services.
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

/* ──────────────────────────────────────────── why ICOLINK, the navy band */

const whyTeasers = [
  {
    icon: Zap,
    title: "Reliable connectivity",
    body: "ICOLINK provides internet solutions for homes, businesses and communities.",
    to: "/about",
    label: "About ICOLINK",
  },
  {
    icon: Wifi,
    title: "Packages by area",
    body: "Browse the monthly internet plans listed for each service area.",
    to: "/pricing",
    label: "See internet packages",
  },
  {
    icon: Smartphone,
    title: "Services for everyday needs",
    body: "Home internet, business internet, installation and CCTV installation.",
    to: "/pricing",
    label: "Explore our services",
  },
  {
    icon: Headset,
    title: "Support that answers",
    body: "Contact our team for help with packages, availability and services.",
    to: "/contact",
    label: "Contact support",
  },
];

function WhyICOLINK() {
  return (
    <section className="bg-fx-navy">
      <div className={cn("page-container", fxPad)}>
        <div className="mx-auto max-w-[760px] text-center">
          <h2 className={cn(fxPageH2, "text-white")}>Why ICOLINK?</h2>
          <p className={cn(copyDark, "mt-[20px]")}>
            ICOLINK connects homes, businesses and communities with reliable internet, affordable
            packages and customer support.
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
              src="/gettoknowicolink.jpg.jpeg"
              alt="ICOLINK technicians working on a network connection"
              loading="lazy"
              className="aspect-[3/2] w-full rounded-[10px] object-cover"
            />
          </div>
          <div className="lg:flex-1 lg:pr-[30px]">
            <h2 className={cn(fxPageH2, "text-white")}>ICOLINK Technologies Limited</h2>
            <p className={cn(copyDark, "mt-[20px]")}>
              We provide internet solutions designed to help homes, businesses and communities stay
              connected. Our focus is reliable connectivity, affordable packages and customer
              support.
            </p>
            <ArrowLink to="/about" tone="white" className="mt-[24px]">
              About us
            </ArrowLink>
          </div>
        </div>

        <p className="mt-[30px] fs-13 lh-20 text-white/70">
          Contact ICOLINK to confirm service availability in your area.
        </p>
      </div>
    </section>
  );
}

/* ─────────────────────────────── the services we offer: centred image cards */

const methods = [
  {
    label: "Home internet",
    body: "Monthly packages for households, entertainment, learning and everyday browsing.",
    link: "See home packages",
    to: "/pricing",
    img: "/icolinkimage.jpg.jpeg",
    alt: "ICOLINK team member helping a customer",
  },
  {
    label: "Business internet",
    body: "Reliable connectivity for businesses that depend on being online.",
    link: "Ask about business internet",
    to: "/contact",
    img: "/project1.jpg.jpeg",
    alt: "ICOLINK technicians working on a connectivity project",
  },
  {
    label: "CCTV installation",
    body: "Camera systems installed for homes and businesses by our field team.",
    link: "Ask about CCTV installation",
    to: "/contact",
    img: "/project3.jpg.jpeg",
    alt: "ICOLINK technicians installing equipment",
  },
  {
    label: "Customer support",
    body: "Help with packages, availability, faults and the services we install.",
    link: "Contact support",
    to: "/contact",
    img: "/gettoknowicolink.jpg.jpeg",
    alt: "ICOLINK team at work",
  },
];

function WaysToPay() {
  return (
    <section className="bg-white">
      <div className="page-container pb-[110px] pt-[60px] lg:pb-[130px] lg:pt-[80px]">
        <div className="mx-auto max-w-[760px] text-center">
          <h2 className={cn(fxPageH2, "text-fx-navy")}>What we can set up for you</h2>
          <p className={cn(copy, "mt-[16px]")}>
            From home internet to CCTV installation, ICOLINK covers the services homes and
            businesses ask us for.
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
                <ArrowLink to={m.to} className="mt-[20px]">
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
            <h2 className="fs-24 font-normal lh-30">It&apos;s easy to get started</h2>
            <p className={cn(copyDark, "mt-[10px]")}>
              Tell us where you are and we&apos;ll confirm availability.
              <br />
              We&apos;ll recommend a package and arrange installation.
            </p>
          </div>
          <ActionPill to="/contact" className="shrink-0">
            Check availability
          </ActionPill>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────────────────── dashboard tutorials, video cards */

/** From the video tutorials page, with a still that fits each subject. */
const tutorials = [
  {
    title: "Getting connected: from enquiry to installation",
    length: "5:12",
    chapter: "Getting started",
    img: unsplash("1559526324-4b87b5e36e44"),
  },
  {
    title: "Setting up your home Wi-Fi",
    length: "7:24",
    chapter: "Installation",
    img: unsplash("1512941937669-90a1b58e7e9c"),
  },
  {
    title: "Caring for your CCTV system",
    length: "6:03",
    chapter: "CCTV",
    img: unsplash("1551288049-bebda4e38f71"),
  },
];

/** The reference's video card: a still with its running time tabbed on the corner. */
function Tutorials() {
  return (
    <section className="bg-fx-bg">
      <div className="page-container pb-[60px] pt-[60px] lg:pb-[80px] lg:pt-[80px]">
        <div className="mx-auto max-w-[760px] text-center">
          <h2 className={cn(fxPageH2, "text-fx-navy")}>ICOLINK service guides</h2>
          <p className={cn(copy, "mt-[16px]")}>
            Short guides to getting connected and looking after your service.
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
                <span className="absolute bottom-0 left-0 z-[2] flex items-center gap-[10px] bg-white/80 p-[10px] fs-12 text-fx-blue">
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
              <h3 className="mt-[14px] fs-16 font-medium lh-22 text-black group-hover:text-fx-blue">
                {v.title}
              </h3>
              <p className="mt-[4px] fs-12 text-black/70">{v.chapter}</p>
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
      "The team checked our area, installed the connection and had us online quickly. The signal has been steady ever since.",
    person: "Grace Wanjiru",
    company: "Homeowner, Nyahururu",
  },
  {
    quote:
      "We rely on the internet all day for orders. Since ICOLINK installed our business connection, the team has been quick to help whenever we call.",
    person: "Amina Hassan",
    company: "Owner, Kaskazi Foods",
  },
  {
    quote:
      "Installation was clean and the technicians explained everything. Our CCTV system has given us real peace of mind.",
    person: "Faith Achieng",
    company: "Manager, Nuru Health",
  },
  {
    quote:
      "Our learners need reliable internet for lessons. The connection has held up well, and support answers when we need them.",
    person: "Wanjiku Njoroge",
    company: "Director, Somo Learning",
  },
  {
    quote:
      "We moved to ICOLINK and the difference is noticeable. Availability checks and installation were straightforward.",
    person: "Brian Otieno",
    company: "Operations, Safiri Travel",
  },
  {
    quote:
      "The CCTV cameras were installed neatly and the team showed us how to review footage. We feel safer.",
    person: "Kevin Mutiso",
    company: "Operations, Boda Rides",
  },
  {
    quote:
      "From the first call to the installation, everything was clear. The package fits our budget and the connection is reliable.",
    person: "Daniel Kimani",
    company: "Homeowner, Ol Kalou",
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
                Don&apos;t just take our word for it. Here&apos;s what homes and businesses running
                on ICOLINK tell us.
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
                <blockquote className="text-center fs-16 lh-22 text-fx-navy md:fs-20 md:lh-30">
                  &ldquo;{q.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-[24px] text-center">
                  <span className="block fs-14 font-medium text-fx-navy">{q.person}</span>
                  <span className="block fs-13 text-black/70">{q.company}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────────────────── recent projects from the portfolio API */

function Projects() {
  const { data, isLoading } = useQuery({
    queryKey: ["public", "portfolio"],
    queryFn: () => publicApi.portfolio({ per_page: 6 }),
  });
  const items = data?.data ?? [];

  return (
    <section id="projects" className={cn(anchorCls, "bg-white")}>
      <div className="page-container pb-[60px] lg:pb-[80px]">
        <div className="mx-auto max-w-[760px] text-center">
          <h2 className={cn(fxPageH2, "text-fx-navy")}>Recent projects</h2>
          <p className={cn(copy, "mt-[16px]")}>
            A look at installations completed by the ICOLINK team across our service areas.
          </p>
        </div>
        {isLoading ? (
          <p className="mt-[32px] text-center fs-14 text-black/60">Loading projects…</p>
        ) : items.length > 0 ? (
          <div className="mt-[40px] grid gap-[20px] sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <article
                key={item.id}
                className="flex flex-col overflow-hidden rounded-[10px] border border-fx-line bg-white"
              >
                <img
                  src={item.image_url ?? "/project1.jpg.jpeg"}
                  alt={item.title}
                  loading="lazy"
                  className="aspect-[3/2] w-full object-cover"
                />
                <div className="flex flex-1 flex-col p-[24px]">
                  <span className="fs-13 font-medium uppercase tracking-[0.04em] text-fx-blue">
                    {item.category}
                  </span>
                  <h3 className={cn(cardTitle, "mt-[8px] text-fx-navy")}>{item.title}</h3>
                  <p className={cn(copy, "mt-[8px] flex-1")}>{item.description}</p>
                  <ArrowLink to="/contact" className="mt-[20px]">
                    Ask about a similar setup
                  </ArrowLink>
                </div>
              </article>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}

/* ──────────────────────── support as you grow: titled bullets, image left */

const scaleBenefits: { title: string; body: ReactNode }[] = [
  {
    title: "Packages by area",
    body: "Choose from the monthly internet packages listed for your service area.",
  },
  {
    title: "A named support contact",
    body: "One-to-one help from someone who knows your connection and your area.",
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
              src="/project1.jpg.jpeg"
              alt="ICOLINK technicians working on a connection"
              loading="lazy"
              className="aspect-[4/3] w-full rounded-[10px] object-cover"
            />
          </div>
          <div className="w-full max-w-[450px] lg:w-1/2 lg:max-w-none">
            <h2 className={cn(fxPageH2, "text-fx-navy")}>Support that grows with you</h2>
            <p className={cn(copy, "mt-[20px]")}>
              Packages for homes and businesses, with a team that knows your area.
            </p>
            <ul className="mt-[30px] space-y-[28px]">
              {scaleBenefits.map((b) => (
                <li key={b.title} className="flex gap-[16px]">
                  <Tick />
                  <div>
                    <p className="fs-20 font-medium lh-26 text-black lg:fs-24 lg:lh-30">
                      {b.title}
                    </p>
                    <p className={cn(copy, "mt-[8px]")}>{b.body}</p>
                  </div>
                </li>
              ))}
            </ul>
            <ArrowLink to="/contact" className="mt-[30px]">
              Talk to our team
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
              alt="A network operations dashboard on a tablet"
              loading="lazy"
              className="aspect-[3/2] w-full rounded-[10px] object-cover"
            />
          </div>
          <div className="lg:flex-1 lg:pr-[30px]">
            <h2 className={cn(fxPageH2, "text-white")}>
              A connection is only as good as its uptime
            </h2>
            <p className={cn(copyDark, "mt-[20px]")}>
              We work hard to keep every connection running, and we keep customers informed when
              something goes wrong. Ask us about the service in your area.
            </p>
            <ArrowLink to="/status" tone="white" className="mt-[24px]">
              View service status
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
      <WhyICOLINK />
      <WaysToPay />
      <GetStarted />
      <Tutorials />
      <Testimonials />
      <Projects />
      <ScalePromo />
      <Close />
    </>
  );
}
