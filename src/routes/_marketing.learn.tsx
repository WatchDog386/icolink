import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, ChevronRight, GraduationCap, Newspaper, Play } from "lucide-react";
import { SubscribeForm } from "@/components/app/marketing/Newsletter";
import { CtaBand, Section } from "@/components/app/marketing/ui";

export const Route = createFileRoute("/_marketing/learn")({
  head: () => ({
    meta: [
      { title: "Learn — TrioPay" },
      {
        name: "description",
        content:
          "The TrioPay blog, guides, video tutorials and the Decode Fintech newsletter — everything we publish about payments in Kenya.",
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
    body: "Updates and announcements from Team TrioPay — product news, engineering write-ups and lessons on running an online business in Kenya.",
    to: "/blog",
    cta: "Read the blog",
  },
  {
    icon: GraduationCap,
    title: "Guides",
    body: "Big ideas in payments, explained in plain English. How money actually moves, what chargebacks cost you, and how to sell over WhatsApp.",
    to: "/guides",
    cta: "Browse the guides",
  },
  {
    icon: Play,
    title: "Video tutorials",
    body: "Short walkthroughs of how to use TrioPay, from your first test payment through webhooks, payouts and going live.",
    to: "/video-tutorials",
    cta: "Watch the tutorials",
  },
  {
    icon: Newspaper,
    title: "Decode Fintech",
    body: "A weekly email of curated news and original commentary on the who, what, when, why and how of African fintech.",
    to: "/decode-fintech",
    cta: "Subscribe",
  },
] as const;

function LearnPage() {
  return (
    <>
      <section className="bg-white">
        <div className="page-container pb-6 pt-16 lg:pt-20">
          <h1 className="display max-w-3xl text-4xl text-gray-900 sm:text-5xl">
            Learn with TrioPay
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-gray-600">
            Everything we publish about payments in Kenya — written for the people who have to make
            them work.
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
              <h2 className="display-tight mt-5 text-xl text-gray-900">{c.title}</h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-gray-600">{c.body}</p>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-brand-ink">
                {c.cta} <ChevronRight className="size-4" />
              </span>
            </Link>
          ))}
        </div>
      </Section>

      <Section tone="mist">
        <div className="max-w-xl">
          <h2 className="display text-2xl text-gray-900 sm:text-3xl">
            Payments notes, once a month
          </h2>
          <p className="mt-4 text-base leading-relaxed text-gray-600">
            One email a month with what changed on the rails, what broke, and what we learned fixing
            it. No product pitches.
          </p>
          <SubscribeForm className="mt-7" />
        </div>
      </Section>

      <CtaBand
        title="Ready to build?"
        lead="Sandbox keys are instant, free, and never move real money."
        secondary={{ to: "/docs", label: "Read the docs" }}
      />
    </>
  );
}
