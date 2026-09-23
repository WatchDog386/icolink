import { createFileRoute } from "@tanstack/react-router";
import { ListVideo, Play } from "lucide-react";
import { useState } from "react";
import { CtaBand, Section } from "@/components/app/marketing/ui";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_marketing/video-tutorials")({
  head: () => ({
    meta: [
      { title: "Video tutorials — TrioPay" },
      {
        name: "description",
        content:
          "Short video walkthroughs of TrioPay — signup to first payment, webhooks, payouts, settlements and the dashboard.",
      },
    ],
  }),
  component: VideoTutorials,
});

type Video = { title: string; body: string; length: string; chapter: string };

const videos: Video[] = [
  {
    title: "TrioPay in 5 minutes: signup to first payment",
    body: "Create an account, grab your sandbox keys and take a test payment end to end without writing a line of production code.",
    length: "5:12",
    chapter: "Getting started",
  },
  {
    title: "Taking your first M-Pesa payment",
    body: "Initialize a payment, send the customer to checkout, and watch the STK prompt resolve in the dashboard in real time.",
    length: "7:24",
    chapter: "Getting started",
  },
  {
    title: "Building a webhook handler with signature verification",
    body: "Verify the HMAC signature with a constant-time comparison, return a 2xx fast, and process asynchronously so a slow job never costs you a retry.",
    length: "8:47",
    chapter: "Developers",
  },
  {
    title: "Idempotency keys in practice",
    body: "Why a timeout is not a failure, and how one header turns a nervous retry into a safe no-op.",
    length: "6:31",
    chapter: "Developers",
  },
  {
    title: "Reading the dashboard: payments, payouts, settlements",
    body: "A tour of the three screens your finance team will live in, and how the numbers on each one relate.",
    length: "6:03",
    chapter: "Dashboard",
  },
  {
    title: "Sending payouts to wallets, Paybills and banks",
    body: "Single and bulk payouts from the dashboard and the API, including the flat banded fees and what to expect on settlement day.",
    length: "9:15",
    chapter: "Dashboard",
  },
  {
    title: "Handling refunds and disputes",
    body: "Issue a refund, respond to a chargeback, and assemble the evidence pack that actually wins a dispute.",
    length: "7:58",
    chapter: "Operations",
  },
  {
    title: "Going live: the pre-launch checklist",
    body: "Everything to check before you swap test keys for live ones, walked through screen by screen.",
    length: "10:22",
    chapter: "Operations",
  },
];

function VideoTutorials() {
  const [active, setActive] = useState(0);
  const current = videos[active] ?? videos[0];
  const totalMinutes = videos.reduce((sum, v) => {
    const [m, s] = v.length.split(":").map(Number);
    return sum + (m ?? 0) + (s ?? 0) / 60;
  }, 0);

  if (!current) return null;

  return (
    <>
      <section className="bg-white">
        <div className="page-container pb-6 pt-16 lg:pt-20">
          <h1 className="display max-w-3xl text-4xl text-gray-900 sm:text-5xl">Video tutorials</h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-gray-600">
            Short walkthroughs of how to use TrioPay, from your first test payment to going live.
          </p>
          <p className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-gray-500">
            <ListVideo className="size-4" /> {videos.length} videos · {Math.round(totalMinutes)}{" "}
            minutes total
          </p>
        </div>
      </section>

      {/* Playlist layout: the selected video plays on the left, the queue sits
          on the right the way the reference playlist is arranged. */}
      <Section innerClassName="pt-6 lg:pt-8">
        <div className="grid gap-8 lg:grid-cols-[1.35fr_0.65fr] lg:items-start">
          <div>
            <div className="relative aspect-video overflow-hidden rounded-2xl bg-ink">
              <div className="absolute inset-0 grid place-items-center">
                <span className="grid size-16 place-items-center rounded-full bg-white/10 ring-1 ring-white/20">
                  <Play className="size-7 translate-x-0.5 text-white" fill="currentColor" />
                </span>
              </div>
              <span className="numeric absolute bottom-3 right-3 rounded-md bg-black/60 px-2 py-0.5 font-mono text-xs text-white/80">
                {current.length}
              </span>
            </div>
            <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.14em] text-brand-ink">
              {current.chapter}
            </p>
            <h2 className="display-tight mt-2 text-2xl text-gray-900 sm:text-3xl">
              {current.title}
            </h2>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-gray-600">{current.body}</p>
          </div>

          <div className="overflow-hidden rounded-2xl ring-1 ring-gray-900/[0.07]">
            <p className="border-b border-gray-100 bg-mist px-5 py-3.5 text-sm font-bold text-gray-900">
              All tutorials
            </p>
            <ol className="max-h-[520px] divide-y divide-gray-100 overflow-y-auto">
              {videos.map((v, i) => (
                <li key={v.title}>
                  <button
                    onClick={() => setActive(i)}
                    aria-current={i === active}
                    className={cn(
                      "flex w-full items-start gap-3 px-5 py-4 text-left transition-colors",
                      i === active ? "bg-brand/[0.07]" : "hover:bg-mist",
                    )}
                  >
                    <span
                      className={cn(
                        "numeric mt-0.5 w-5 shrink-0 text-xs font-bold",
                        i === active ? "text-brand-ink" : "text-gray-400",
                      )}
                    >
                      {i + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={cn(
                          "block text-sm font-semibold leading-snug",
                          i === active ? "text-brand-ink" : "text-gray-900",
                        )}
                      >
                        {v.title}
                      </span>
                      <span className="numeric mt-1 block font-mono text-xs text-gray-400">
                        {v.length}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Section>

      <CtaBand
        title="Start free in sandbox"
        lead="Watched enough? Take a test payment in the next thirty minutes."
        secondary={{ to: "/docs", label: "Read the docs" }}
      />
    </>
  );
}
