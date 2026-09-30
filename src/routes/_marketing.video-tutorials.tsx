import { createFileRoute } from "@tanstack/react-router";
import {
  Calculator,
  Code2,
  Headset,
  ListVideo,
  type LucideIcon,
  Play,
  ShieldCheck,
} from "lucide-react";
import { useState } from "react";
import {
  ArrowLink,
  fxCardTitle,
  fxCopy,
  fxCopyDark,
  fxPageH1,
  fxPageH2,
  GreenPill,
} from "@/components/app/marketing/fx";
import { HeroTabs } from "@/components/app/marketing/HeroTabs";
import { learnMenu, menuTiles } from "@/components/app/marketing/siteNav";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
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

/*
 * Laid out after forex.com's "Webinars" page: a navy hero with the Learn menu
 * as tiles, then the sessions grouped under centred titles (here by chapter),
 * and a grey "meet our team" band whose row of round avatars picks the member
 * shown in full beneath it (here the teams behind TrioPay, not named people).
 */

const CHAPTERS = ["Getting started", "Developers", "Dashboard", "Operations"] as const;
type Chapter = (typeof CHAPTERS)[number];

type Video = { title: string; body: string; length: string; chapter: Chapter; img: string };

const unsplash = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1000&q=72`;

const videos: Video[] = [
  {
    title: "TrioPay in 5 minutes: signup to first payment",
    body: "Create an account, grab your sandbox keys and take a test payment end to end without writing a line of production code.",
    length: "5:12",
    chapter: "Getting started",
    img: unsplash("1559526324-4b87b5e36e44"),
  },
  {
    title: "Taking your first M-Pesa payment",
    body: "Initialize a payment, send the customer to checkout, and watch the STK prompt resolve in the dashboard in real time.",
    length: "7:24",
    chapter: "Getting started",
    img: unsplash("1512941937669-90a1b58e7e9c"),
  },
  {
    title: "Building a webhook handler with signature verification",
    body: "Verify the HMAC signature with a constant-time comparison, return a 2xx fast, and process asynchronously so a slow job never costs you a retry.",
    length: "8:47",
    chapter: "Developers",
    img: unsplash("1498050108023-c5249f4df085"),
  },
  {
    title: "Idempotency keys in practice",
    body: "Why a timeout is not a failure, and how one header turns a nervous retry into a safe no-op.",
    length: "6:31",
    chapter: "Developers",
    img: unsplash("1522202176988-66273c2fd55f"),
  },
  {
    title: "Reading the dashboard: payments, payouts, settlements",
    body: "A tour of the three screens your finance team will live in, and how the numbers on each one relate.",
    length: "6:03",
    chapter: "Dashboard",
    img: unsplash("1551288049-bebda4e38f71"),
  },
  {
    title: "Sending payouts to wallets, Paybills and banks",
    body: "Single and bulk payouts from the dashboard and the API, including the flat banded fees and what to expect on settlement day.",
    length: "9:15",
    chapter: "Dashboard",
    img: unsplash("1604594849809-dfedbc827105"),
  },
  {
    title: "Handling refunds and disputes",
    body: "Issue a refund, respond to a chargeback, and assemble the evidence pack that actually wins a dispute.",
    length: "7:58",
    chapter: "Operations",
    img: unsplash("1554224155-6726b3ff858f"),
  },
  {
    title: "Going live: the pre-launch checklist",
    body: "Everything to check before you swap test keys for live ones, walked through screen by screen.",
    length: "10:22",
    chapter: "Operations",
    img: unsplash("1454165804606-c3d57bc86b40"),
  },
];

const chapterLead: Record<Chapter, string> = {
  "Getting started": "From a new account to your first test payment.",
  Developers: "Webhooks, retries and the patterns that keep your integration safe.",
  Dashboard: "The screens your finance and operations teams use every day.",
  Operations: "Refunds, disputes and everything to check before going live.",
};

const totalMinutes = videos.reduce((sum, v) => {
  const [m, s] = v.length.split(":").map(Number);
  return sum + (m ?? 0) + (s ?? 0) / 60;
}, 0);

const HERO_IMG = unsplash("1522202176988-66273c2fd55f");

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
            "linear-gradient(90deg, #12225c 0%, #12225c 38%, rgb(18 34 92 / 0.6) 64%, rgb(18 34 92 / 0.2) 100%)",
        }}
        aria-hidden
      />
      <div className="page-container relative">
        <HeroTabs label="Learn" tabs={menuTiles(learnMenu, "/video-tutorials")} />
        <div className="max-w-[600px] py-[50px] lg:py-[90px]">
          <h1 className={cn(fxPageH1, "text-white")}>Video tutorials</h1>
          <p className={cn(fxCopyDark, "mt-[20px]")}>
            Join our team for short walkthroughs of how TrioPay works, from your first test payment
            to going live. Learn the dashboard, build a safe integration, and handle refunds and
            disputes with confidence.
          </p>
          <p className="mt-[20px] inline-flex items-center gap-[8px] text-[14px] text-white/80">
            <ListVideo className="size-4" aria-hidden /> {videos.length} videos ·{" "}
            {Math.round(totalMinutes)} minutes in total
          </p>
        </div>
      </div>
      <img
        src={HERO_IMG}
        alt="Colleagues working together at a laptop"
        className="block aspect-[3/2] w-full object-cover lg:hidden"
      />
    </section>
  );
}

/* ─────────────────────────────────────────── the sessions, by chapter */

function VideoCard({ video, onPlay }: { video: Video; onPlay: () => void }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-[10px] bg-white shadow-[0_0_10px_0_rgb(0_0_0/0.14)]">
      <button
        type="button"
        onClick={onPlay}
        className="group relative block overflow-hidden"
        aria-label={`Play ${video.title}`}
      >
        <img
          src={video.img}
          alt=""
          loading="lazy"
          className="aspect-video w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <span className="absolute inset-0 grid place-items-center bg-fx-navy/25 transition-colors group-hover:bg-fx-navy/40">
          <span className="grid size-[56px] place-items-center rounded-full bg-white/90 text-fx-navy">
            <Play className="size-6 translate-x-0.5" fill="currentColor" aria-hidden />
          </span>
        </span>
        <span className="numeric absolute bottom-0 left-0 bg-white/85 px-[10px] py-[6px] text-[12px] text-fx-blue">
          {video.length}
        </span>
      </button>
      <div className="flex flex-1 flex-col p-[24px]">
        <p className="text-[12px] uppercase tracking-[0.04em] text-black/60">{video.chapter}</p>
        <h3 className={cn(fxCardTitle, "mt-[6px] text-fx-navy")}>{video.title}</h3>
        <p className={cn(fxCopy, "mt-[10px] flex-1")}>{video.body}</p>
        <button
          type="button"
          onClick={onPlay}
          className="mt-[20px] inline-flex h-[44px] w-fit items-center rounded-full bg-fx-green px-[24px] text-[14px] font-medium uppercase tracking-[0.03em] text-white transition-colors hover:bg-fx-green-hover"
        >
          Watch now
        </button>
      </div>
    </article>
  );
}

/**
 * The player. There is no hosted video yet, so it shows the still and the
 * running time where the embed will go, with the lesson notes beneath.
 */
function Player({ video, onClose }: { video: Video | null; onClose: () => void }) {
  return (
    <Dialog open={video !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="marketing-type max-w-[860px] gap-0 overflow-hidden border-0 p-0 sm:rounded-[10px]">
        {video ? (
          <>
            <div className="relative aspect-video bg-fx-navy">
              <img src={video.img} alt="" className="h-full w-full object-cover opacity-40" />
              <span className="absolute inset-0 grid place-items-center">
                <span className="grid size-[64px] place-items-center rounded-full bg-white/15 ring-1 ring-white/30">
                  <Play className="size-7 translate-x-0.5 text-white" fill="currentColor" />
                </span>
              </span>
              <span className="numeric absolute bottom-3 right-3 rounded bg-black/60 px-2 py-0.5 text-xs text-white/80">
                {video.length}
              </span>
            </div>
            <div className="p-[24px] sm:p-[30px]">
              <p className="text-[12px] uppercase tracking-[0.04em] text-black/60">
                {video.chapter}
              </p>
              <DialogTitle className={cn(fxCardTitle, "mt-[6px] text-fx-navy")}>
                {video.title}
              </DialogTitle>
              <DialogDescription className={cn(fxCopy, "mt-[10px]")}>
                {video.body}
              </DialogDescription>
            </div>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

/* ───────────────────────────────────── meet the team, avatar tabs row */

type Team = {
  id: string;
  name: string;
  role: string;
  icon: LucideIcon;
  expertise: string;
  experience: string[];
  to: string;
  link: string;
};

const teams: Team[] = [
  {
    id: "integration",
    name: "Integration engineers",
    role: "Your technical partner from sandbox to go-live",
    icon: Code2,
    expertise: "Daraja, webhooks, idempotency and the TrioPay SDKs",
    experience: [
      "Review your integration against the pre-launch checklist before you swap to live keys",
      "A named engineer for businesses processing above KES 1M a month",
      "The people who build the tutorials in the Developers chapter",
    ],
    to: "/docs",
    link: "Read the docs",
  },
  {
    id: "support",
    name: "Support desk",
    role: "Answers for every merchant, in Nairobi",
    icon: Headset,
    expertise: "Failed prompts, Daraja error codes and settlement timings",
    experience: [
      "Replies inside one business day, and faster for anything blocking payments",
      "Knows the difference between a timeout and a failure, and which to retry",
      "Hosts the Getting started and Dashboard walkthroughs",
    ],
    to: "/contact",
    link: "Contact support",
  },
  {
    id: "settlements",
    name: "Settlements and finance",
    role: "Where your money goes after checkout",
    icon: Calculator,
    expertise: "T+1 settlement, reconciliation and payout reports",
    experience: [
      "Explains every line of a settlement batch and how it ties back to its transactions",
      "Helps finance teams match TrioPay reports to their bank statements",
      "Owns the payouts and settlements tutorials",
    ],
    to: "/how-it-works",
    link: "How settlement works",
  },
  {
    id: "risk",
    name: "Risk and compliance",
    role: "Keeping every payment on the right side of the rules",
    icon: ShieldCheck,
    expertise: "Business verification, disputes and CBK guidelines",
    experience: [
      "Verifies new businesses and the documents behind them",
      "Guides you through chargebacks and the evidence that wins them",
      "Presents the refunds and disputes session",
    ],
    to: "/compliance",
    link: "Security and compliance",
  },
];

function TeamAvatar({ icon: Icon, size }: { icon: LucideIcon; size: "sm" | "lg" }) {
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center rounded-full bg-fx-navy text-white",
        size === "sm" ? "size-[50px]" : "size-[125px]",
      )}
    >
      <Icon
        className={size === "sm" ? "size-[22px]" : "size-[48px]"}
        strokeWidth={1.6}
        aria-hidden
      />
    </span>
  );
}

function MeetTheTeam() {
  const [active, setActive] = useState(teams[0]?.id ?? "");
  const team = teams.find((t) => t.id === active) ?? teams[0];

  return (
    <section className="bg-fx-bg">
      <div className="page-container py-[60px] lg:py-[80px]">
        <div className="mx-auto max-w-[990px] text-center">
          <h2 className={cn(fxPageH2, "text-fx-navy")}>Meet the teams behind the tutorials</h2>
          <p className={cn(fxCopy, "mt-[16px]")}>
            The people who present these videos are the same people who answer when you get in
            touch, and they spend their week inside the problems the videos cover.
          </p>
        </div>

        {/* The reference's tab header: avatars and names split by hairlines,
            scrolling sideways on phones. */}
        <div
          role="tablist"
          aria-label="Teams"
          className="-mx-[16px] mt-[40px] overflow-x-auto px-[16px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <div className="mx-auto flex w-max">
            {teams.map((t, i) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                id={`team-tab-${t.id}`}
                aria-selected={active === t.id}
                aria-controls="team-panel"
                onClick={() => setActive(t.id)}
                className={cn(
                  "flex items-center gap-[10px] whitespace-nowrap px-[24px] py-[6px] text-[16px] text-fx-navy transition-opacity lg:px-[40px]",
                  i > 0 && "border-l border-[#b0b8ba]",
                  active === t.id ? "font-semibold" : "opacity-70 hover:opacity-100",
                )}
              >
                <TeamAvatar icon={t.icon} size="sm" />
                {t.name}
              </button>
            ))}
          </div>
        </div>

        {team ? (
          <div
            id="team-panel"
            role="tabpanel"
            aria-labelledby={`team-tab-${team.id}`}
            className="mx-auto mt-[40px] flex max-w-[990px] flex-col items-center gap-[30px] rounded-[10px] bg-white p-[24px] shadow-[0_0_10px_0_rgb(0_0_0/0.14)] sm:p-[40px] md:flex-row md:items-start"
          >
            <TeamAvatar icon={team.icon} size="lg" />
            <div className="min-w-0 flex-1">
              <h3 className="text-[24px] font-normal leading-[30px] text-fx-navy">{team.name}</h3>
              <p className={cn(fxCopy, "mt-[4px] font-medium")}>{team.role}</p>
              <p className={cn(fxCopy, "mt-[16px]")}>
                <span className="font-medium">Expertise:</span> {team.expertise}
              </p>
              <p className={cn(fxCopy, "mt-[12px] font-medium")}>What they do:</p>
              <ul className="mt-[6px] space-y-[6px]">
                {team.experience.map((e) => (
                  <li key={e} className={cn(fxCopy, "flex gap-[10px]")}>
                    <span aria-hidden>&bull;</span>
                    {e}
                  </li>
                ))}
              </ul>
              <ArrowLink to={team.to} className="mt-[20px]">
                {team.link}
              </ArrowLink>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}

/* ───────────────────────────────────────────────────────────── the page */

function VideoTutorials() {
  const [playing, setPlaying] = useState<Video | null>(null);

  return (
    <>
      <Hero />

      <section className="bg-white">
        <div className="page-container py-[30px] lg:py-[50px]">
          {CHAPTERS.map((chapter) => (
            <div key={chapter} className="py-[30px] lg:py-[40px]">
              <div className="mx-auto max-w-[990px] text-center">
                <h2 className={cn(fxPageH2, "text-fx-navy")}>{chapter}</h2>
                <p className={cn(fxCopy, "mt-[12px]")}>{chapterLead[chapter]}</p>
              </div>
              <div className="mt-[30px] grid gap-[20px] md:grid-cols-2">
                {videos
                  .filter((v) => v.chapter === chapter)
                  .map((v) => (
                    <VideoCard key={v.title} video={v} onPlay={() => setPlaying(v)} />
                  ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <MeetTheTeam />

      <section className="bg-white">
        <div className="page-container flex flex-col items-center gap-[20px] py-[50px] text-center lg:flex-row lg:justify-between lg:text-left">
          <div>
            <p className="text-[24px] leading-[30px] text-fx-navy">Watched enough?</p>
            <p className={cn(fxCopy, "mt-[8px]")}>
              Take a test payment in the sandbox in the next thirty minutes.
            </p>
          </div>
          <GreenPill to="/register" className="shrink-0">
            Start free in sandbox
          </GreenPill>
        </div>
      </section>

      <Player video={playing} onClose={() => setPlaying(null)} />
    </>
  );
}
