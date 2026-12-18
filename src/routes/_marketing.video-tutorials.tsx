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
  ActionPill,
} from "@/components/app/marketing/fx";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_marketing/video-tutorials")({
  head: () => ({
    meta: [
      { title: "Video tutorials — ICOLINK" },
      {
        name: "description",
        content:
          "Short video walkthroughs of ICOLINK internet and CCTV — installation, Wi-Fi setup, router checks and customer support.",
      },
    ],
  }),
  component: VideoTutorials,
});

/*
 * Laid out after forex.com's "Webinars" page: a navy hero, then the sessions
 * grouped under centred titles (here by chapter),
 * and a grey "meet our team" band whose row of round avatars picks the member
 * shown in full beneath it (here the teams behind ICOLINK, not named people).
 */

const CHAPTERS = ["Getting connected", "Wi-Fi setup", "CCTV", "Support"] as const;
type Chapter = (typeof CHAPTERS)[number];

type Video = { title: string; body: string; length: string; chapter: Chapter; img: string };

const unsplash = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1000&q=72`;

const videos: Video[] = [
  {
    title: "ICOLINK internet in 5 minutes: choosing a package and booking installation",
    body: "Compare the packages available in your area, choose a speed that fits your home or business, and get in touch to confirm coverage and book a visit.",
    length: "5:12",
    chapter: "Getting connected",
    img: unsplash("1559526324-4b87b5e36e44"),
  },
  {
    title: "What happens on internet installation day",
    body: "Follow our technician through a typical installation: router setup, cabling, connecting your devices and the checks we complete before leaving.",
    length: "7:24",
    chapter: "Getting connected",
    img: unsplash("1512941937669-90a1b58e7e9c"),
  },
  {
    title: "How to position your router for better Wi-Fi",
    body: "Where to place your router, what to keep it away from, and how a small change of position can improve coverage in other rooms.",
    length: "8:47",
    chapter: "Wi-Fi setup",
    img: unsplash("1498050108023-c5249f4df085"),
  },
  {
    title: "Changing your Wi-Fi name and password",
    body: "A step-by-step walkthrough of updating your Wi-Fi name and password and reconnecting your phones, laptops and TVs.",
    length: "6:31",
    chapter: "Wi-Fi setup",
    img: unsplash("1522202176988-66273c2fd55f"),
  },
  {
    title: "Setting up your CCTV cameras and mobile viewing",
    body: "How our team installs your cameras and helps you view live footage and recordings on your phone or monitor.",
    length: "6:03",
    chapter: "CCTV",
    img: unsplash("1551288049-bebda4e38f71"),
  },
  {
    title: "Checking camera coverage around your home or business",
    body: "A practical look at entrances, walkways and blind spots, and how to plan camera positions before installation day.",
    length: "9:15",
    chapter: "CCTV",
    img: unsplash("1604594849809-dfedbc827105"),
  },
  {
    title: "Restarting your router and reporting a fault",
    body: "Simple checks to try when your connection drops, including restarting your router, and the details to share when you contact support.",
    length: "7:58",
    chapter: "Support",
    img: unsplash("1554224155-6726b3ff858f"),
  },
  {
    title: "Getting in touch with ICOLINK support",
    body: "How to reach our team by phone, email, WhatsApp or the contact form, and what to expect when you report a problem.",
    length: "10:22",
    chapter: "Support",
    img: unsplash("1454165804606-c3d57bc86b40"),
  },
];

const chapterLead: Record<Chapter, string> = {
  "Getting connected": "From choosing a package to your first day online.",
  "Wi-Fi setup": "Router placement, passwords and getting better coverage at home.",
  CCTV: "Planning camera positions and viewing your cameras from your phone.",
  Support: "Simple checks, fault reporting and reaching our team.",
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
        <div className="max-w-[600px] py-[110px] lg:py-[141px]">
          <h1 className={cn(fxPageH1, "text-white")}>Video tutorials</h1>
          <p className={cn(fxCopyDark, "mt-[20px]")}>
            Join our team for short walkthroughs of ICOLINK internet and CCTV, from choosing a
            package and installation day to Wi-Fi setup, camera viewing and reaching support.
          </p>
          <p className="mt-[20px] inline-flex items-center gap-[8px] fs-14 text-white/80">
            <ListVideo className="size-4" aria-hidden /> {videos.length} videos ·{" "}
            {Math.round(totalMinutes)} minutes in total
          </p>
        </div>
      </div>
      <img
        src={HERO_IMG}
        alt="A technician helping set up a connection at a laptop"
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
        <span className="numeric absolute bottom-0 left-0 bg-white/85 px-[10px] py-[6px] fs-12 text-fx-blue">
          {video.length}
        </span>
      </button>
      <div className="flex flex-1 flex-col p-[24px]">
        <p className="fs-12 uppercase tracking-[0.04em] text-black/60">{video.chapter}</p>
        <h3 className={cn(fxCardTitle, "mt-[6px] text-fx-navy")}>{video.title}</h3>
        <p className={cn(fxCopy, "mt-[10px] flex-1")}>{video.body}</p>
        <button
          type="button"
          onClick={onPlay}
          className="mt-[20px] inline-flex h-[44px] w-fit items-center rounded-full bg-fx-green px-[24px] fs-14 font-medium uppercase tracking-[0.03em] text-white transition-colors hover:bg-fx-green-hover"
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
      <DialogContent className="marketing-type type-scaled max-w-[860px] gap-0 overflow-hidden border-0 p-0 sm:rounded-[10px]">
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
              <p className="fs-12 uppercase tracking-[0.04em] text-black/60">{video.chapter}</p>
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
    id: "installation",
    name: "Installation team",
    role: "Your connection partner from site visit to first day online",
    icon: Code2,
    expertise: "Router setup, cabling and internet installation",
    experience: [
      "Sets up your router and cabling and confirms your connection is working before leaving",
      "Helps connect your phones, laptops and TVs to your new Wi-Fi",
      "Presents the Getting connected and Wi-Fi setup tutorials",
    ],
    to: "/contact",
    link: "Book an installation",
  },
  {
    id: "support",
    name: "Support desk",
    role: "Answers for every customer, wherever you are",
    icon: Headset,
    expertise: "Slow Wi-Fi, dropped connections and router checks",
    experience: [
      "Guides you through simple checks before arranging a technician visit",
      "Explains your package speed and helps you choose a suitable upgrade",
      "Hosts the Support walkthroughs",
    ],
    to: "/contact",
    link: "Contact support",
  },
  {
    id: "cctv",
    name: "CCTV team",
    role: "Helping you see what matters",
    icon: Calculator,
    expertise: "Camera placement, installation and mobile viewing",
    experience: [
      "Plans camera positions for homes, businesses and community sites",
      "Installs your cameras and helps you view footage on your phone",
      "Owns the CCTV tutorials",
    ],
    to: "/help",
    link: "CCTV help",
  },
  {
    id: "coverage",
    name: "Coverage and packages",
    role: "Helping you choose the right speed and monthly price",
    icon: ShieldCheck,
    expertise: "Service areas, speeds and monthly packages",
    experience: [
      "Confirms whether ICOLINK serves your street or building",
      "Explains the packages available in Nyahururu, Maralal, Ol Kalou and Ma4",
      "Helps homes and businesses pick the speed that fits",
    ],
    to: "/pricing",
    link: "Compare packages",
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
            touch, and they spend their week installing and supporting ICOLINK internet and CCTV.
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
                  "flex items-center gap-[10px] whitespace-nowrap px-[24px] py-[6px] fs-16 text-fx-navy transition-opacity lg:px-[40px]",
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
              <h3 className="fs-24 font-normal lh-30 text-fx-navy">{team.name}</h3>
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
            <p className="fs-24 lh-30 text-fx-navy">Watched enough?</p>
            <p className={cn(fxCopy, "mt-[8px]")}>
              Talk to our team about internet or CCTV installation at your home or business.
            </p>
          </div>
          <ActionPill to="/contact" className="shrink-0">
            Get in touch
          </ActionPill>
        </div>
      </section>

      <Player video={playing} onClose={() => setPlaying(null)} />
    </>
  );
}
