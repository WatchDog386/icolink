import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, ChevronRight, GraduationCap, Newspaper, Play } from "lucide-react";
import { SubscribeForm } from "@/components/app/marketing/Newsletter";
import { CtaBand, Section } from "@/components/app/marketing/ui";
import { fxH2, fxH3, heroLead, heroTitle } from "@/components/app/marketing/fx";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_marketing/learn")({
  head: () => ({
    meta: [
      { title: "Learn — ICOLINK" },
      {
        name: "description",
        content:
          "The ICOLINK blog, guides, video tutorials and ICOLINK Explains — everything we publish about internet, Wi-Fi and CCTV in Kenya.",
      },
    ],
  }),
  component: LearnPage,
});

/**
 * Hub for the four things we publish. Each one is its own page; this exists so
 * the Learn item in the top nav has somewhere to land, and so the four are
 * discoverable from one another.
 */
const channels = [
  {
    icon: BookOpen,
    title: "Blog",
    body: "Connectivity tips, local internet news and CCTV advice from Team ICOLINK for homes, businesses and communities in Kenya.",
    to: "/blog",
    cta: "Read the blog",
  },
  {
    icon: GraduationCap,
    title: "Guides",
    body: "Practical guides in plain English — choosing an internet speed, preparing for installation, improving Wi-Fi and planning CCTV coverage.",
    to: "/guides",
    cta: "Browse the guides",
  },
  {
    icon: Play,
    title: "Video tutorials",
    body: "Short walkthroughs of ICOLINK internet and CCTV, from installation day and Wi-Fi setup to simple router checks and contacting support.",
    to: "/video-tutorials",
    cta: "Watch the tutorials",
  },
  {
    icon: Newspaper,
    title: "ICOLINK Explains",
    body: "Plain-English explainers on internet speeds, home Wi-Fi, CCTV and staying connected in Kenya, delivered as a weekly email.",
    to: "/decode-fintech",
    cta: "Read the explainers",
  },
] as const;

function LearnPage() {
  return (
    <>
      <section className="bg-white">
        <div className="page-container pb-6 pt-16 lg:pt-20">
          <h1 className={cn(heroTitle, "text-fx-navy")}>Learn with ICOLINK</h1>
          <p className={cn(heroLead, "text-fx-navy/70")}>
            Everything we publish about internet, Wi-Fi and CCTV in Kenya — written for homes,
            businesses and communities.
          </p>
        </div>
      </section>

      <Section innerClassName="pt-6 lg:pt-8">
        <div className="grid gap-5 sm:grid-cols-2">
          {channels.map((c) => (
            <Link
              key={c.title}
              to={c.to}
              className="group flex flex-col rounded-2xl p-8 ring-1 ring-gray-900/[0.07] transition-shadow hover:shadow-float"
            >
              <span className="grid size-11 place-items-center rounded-xl bg-brand/10 text-brand-ink">
                <c.icon className="size-5" />
              </span>
              <h2 className={cn(fxH3, "mt-5 text-fx-navy")}>{c.title}</h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-fx-navy">{c.body}</p>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-brand-ink">
                {c.cta} <ChevronRight className="size-4" />
              </span>
            </Link>
          ))}
        </div>
      </Section>

      <Section tone="mist">
        <div className="max-w-xl">
          <h2 className={cn(fxH2, "text-fx-navy")}>Internet notes, once a month</h2>
          <p className="mt-4 text-base leading-relaxed text-fx-navy">
            One email a month with practical tips for better Wi-Fi, choosing a package and getting
            the most from your CCTV. No sales pitches.
          </p>
          <SubscribeForm className="mt-7" />
        </div>
      </Section>

      <CtaBand
        title="Ready to get connected?"
        lead="Talk to our team about internet or CCTV installation at your home or business."
        secondary={{ to: "/pricing", label: "See internet packages" }}
      />
    </>
  );
}
