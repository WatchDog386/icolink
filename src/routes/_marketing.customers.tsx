import { createFileRoute } from "@tanstack/react-router";
import { Building2, Globe, Quote, Rocket, Store } from "lucide-react";
import { useState } from "react";
import { PageHero } from "@/components/app/marketing/PageHero";
import { fxH2 } from "@/components/app/marketing/fx";
import {
  CtaBand,
  Eyebrow,
  PrimaryLink,
  SecondaryLink,
  Section,
  Stat,
} from "@/components/app/marketing/ui";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_marketing/customers")({
  head: () => ({
    meta: [
      { title: "Customers — TrioPay" },
      {
        name: "description",
        content:
          "From kiosks going online to enterprises reconciling millions, see how businesses at every growth stage use TrioPay to get paid.",
      },
    ],
  }),
  component: CustomersPage,
});

const segments = [
  { id: "all", icon: Store, label: "All stories" },
  { id: "entrepreneurs", icon: Store, label: "Entrepreneurs" },
  { id: "corporates", icon: Building2, label: "Corporates" },
  { id: "global", icon: Globe, label: "Global brands" },
  { id: "startups", icon: Rocket, label: "Startups" },
] as const;

type SegmentId = (typeof segments)[number]["id"];

const featured = {
  quote:
    "M-Pesa failures dropped from 11% to under 3% in a month. The retry logic and status polling just work, so we stopped writing our own.",
  name: "Grace Wanjiru",
  role: "Founder, Duka Fresh",
  initials: "GW",
  img: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=200&q=70",
  metrics: [
    ["11% → 3%", "failed checkouts"],
    ["4 days", "to full migration"],
    ["2.1x", "repeat purchase rate"],
  ] as [string, string][],
};

const stories = [
  {
    segment: "corporates" as SegmentId,
    company: "Safiri Travel · Travel",
    headline: "Reconciliation went from a full day to minutes",
    quote:
      "Reconciliation used to take two analysts a full day. Now finance exports the settlement file and they are done before the standup.",
    person: "Brian Otieno, CFO",
    img: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=70",
    alt: "A travel map, camera and backpack",
  },
  {
    segment: "startups" as SegmentId,
    company: "Nuru Health · Healthcare",
    headline: "Integrated in an afternoon, live the same week",
    quote:
      "We integrated in an afternoon. The sandbox STK simulator meant we never touched a real phone until go-live.",
    person: "Faith Achieng, CTO",
    img: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=70",
    alt: "A clinician using a phone",
  },
  {
    segment: "corporates" as SegmentId,
    company: "Boda Rides · Mobility",
    headline: "Payouts to 400 riders now same-day, every day",
    quote:
      "Payouts to our 400 riders used to take three days through the bank. Now it is same-day, every day, and the ledger proves it.",
    person: "Kevin Mutiso, Ops Lead",
    img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=70",
    alt: "A rider on a motorcycle",
  },
  {
    segment: "entrepreneurs" as SegmentId,
    company: "Kaskazi Foods · Food",
    headline: "Payment links in 10 seconds, money in till next morning",
    quote:
      "I sell through WhatsApp. A payment link takes ten seconds to make and the money is in my till the next morning.",
    person: "Amina Hassan, Owner",
    img: "https://images.unsplash.com/photo-1554151228-14d9def656e4?auto=format&fit=crop&w=200&q=70",
    alt: "Food products on a counter",
  },
  {
    segment: "global" as SegmentId,
    company: "Jenga Homes · Real Estate",
    headline: "One account replaced three banking relationships",
    quote:
      "We collect in Nairobi, hold dollars, and pay suppliers in London. One account replaced three banking relationships.",
    person: "Daniel Kimani, Finance Director",
    img: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=200&q=70",
    alt: "A modern building exterior",
  },
  {
    segment: "startups" as SegmentId,
    company: "Somo Learning · EdTech",
    headline: "92% subscription renewal success on M-Pesa",
    quote:
      "Subscriptions on M-Pesa were the blocker for our whole model. Dunning and retries came out of the box.",
    person: "Wanjiku Njoroge, Co-founder",
    img: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=200&q=70",
    alt: "Students learning on tablets",
  },
];

function Avatar({
  src,
  alt,
  initials,
  className,
}: {
  src: string;
  alt: string;
  initials: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span
        className={cn(
          "grid shrink-0 place-items-center rounded-full bg-ink text-xs font-bold text-white",
          className ?? "size-12",
        )}
      >
        {initials}
      </span>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={cn("shrink-0 rounded-full object-cover", className ?? "size-12")}
    />
  );
}

/** Stories filtered by growth stage, so a visitor sees peers rather than a wall. */
function StoryWall() {
  const [active, setActive] = useState<SegmentId>("all");
  const shown = active === "all" ? stories : stories.filter((s) => s.segment === active);

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {segments.map((s) => {
          const count =
            s.id === "all" ? stories.length : stories.filter((t) => t.segment === s.id).length;
          return (
            <button
              key={s.id}
              onClick={() => setActive(s.id)}
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold transition-colors",
                active === s.id
                  ? "bg-ink text-white"
                  : "bg-white text-gray-600 ring-1 ring-gray-900/[0.08] hover:bg-gray-900/[0.04]",
              )}
            >
              <s.icon className="size-4" />
              {s.label}
              <span
                className={cn(
                  "numeric rounded-full px-1.5 text-xs",
                  active === s.id
                    ? "bg-white/15 text-white/70"
                    : "bg-gray-900/[0.06] text-gray-500",
                )}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {shown.map((t) => (
          <article key={t.company} className="overflow-hidden rounded-none bg-[#f1f1f3]">
            <img src={t.img} alt={t.alt} loading="lazy" className="h-[190px] w-full object-cover" />
            <div className="px-[22px] py-[22px]">
              <p className="text-[14px] uppercase tracking-[0.04em] text-fx-navy/70">{t.company}</p>
              <h3 className="mt-[10px] text-[17px] font-bold leading-[24px] text-fx-navy">
                {t.headline}
              </h3>
              <p className="mt-[10px] text-[15px] leading-[23px] text-fx-navy">“{t.quote}”</p>
              <p className="mt-[12px] text-[14px] text-fx-navy/70">{t.person}</p>
            </div>
          </article>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="mt-10 text-center text-sm text-fx-navy/70">
          No stories in this segment yet. Try another.
        </p>
      ) : null}
    </div>
  );
}

function CustomersPage() {
  return (
    <>
      <PageHero
        eyebrow="Customers"
        title="Powering growth for"
        highlight="amazing businesses"
        description="From market stalls to nationwide chains, 2,400+ businesses run their collections and payouts on TrioPay."
      >
        <div className="mt-10 flex flex-wrap gap-3">
          <PrimaryLink to="/register">Create a free account</PrimaryLink>
          <SecondaryLink to="/contact">Talk to sales</SecondaryLink>
        </div>
      </PageHero>

      {/* Featured story carries the page instead of a row of equal cards, and
          stands in its own section rather than butting into the one below. */}
      <Section id="corporates">
        <div className="rounded-3xl bg-ink p-8 sm:p-12 lg:p-16">
          <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr] lg:items-center">
            <div>
              <Eyebrow dark>Featured story</Eyebrow>
              <Quote className="mt-6 size-8 text-brand" />
              <blockquote className="display-tight mt-4 max-w-2xl text-2xl text-white sm:text-3xl">
                {featured.quote}
              </blockquote>
              <figcaption className="mt-8 flex items-center gap-4">
                <Avatar src={featured.img} alt={featured.name} initials={featured.initials} />
                <span>
                  <span className="block text-sm font-bold text-white">{featured.name}</span>
                  <span className="block text-sm text-white/55">{featured.role}</span>
                </span>
              </figcaption>
            </div>
            <div className="grid gap-8 sm:grid-cols-3 lg:grid-cols-1 lg:border-l lg:border-white/10 lg:pl-12">
              {featured.metrics.map(([value, label]) => (
                <Stat key={label} dark value={value} label={label} />
              ))}
            </div>
          </div>
        </div>
      </Section>

      <Section id="entrepreneurs" tone="mist">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Eyebrow>Story wall</Eyebrow>
            <h2 className={cn(fxH2, "mt-5 max-w-xl text-fx-navy")}>
              Find a business that looks like yours
            </h2>
          </div>
          <p className="max-w-sm text-base leading-relaxed text-fx-navy">
            Every merchant here moved from a direct provider integration or a competing gateway.
          </p>
        </div>
        <div className="mt-12">
          <StoryWall />
        </div>
      </Section>

      <Section tone="ink">
        <div className="grid gap-10 sm:grid-cols-3">
          <Stat dark value="2,400+" label="businesses live" />
          <Stat dark value="KES 48B" label="processed yearly" />
          <Stat dark value="99.95%" label="payment success" />
        </div>
      </Section>

      <CtaBand
        title="Join them"
        lead="Start in sandbox today, go live whenever you are ready."
        secondary={{ to: "/why", label: "Why TrioPay" }}
      />
    </>
  );
}
