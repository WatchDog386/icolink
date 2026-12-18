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
  ActionPill,
  OutlinePill,
} from "@/components/app/marketing/fx";
import { WindowFrame } from "@/components/app/marketing/ui";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_marketing/developers")({
  head: () => ({
    meta: [
      { title: "Help & Support — ICOLINK" },
      {
        name: "description",
        content:
          "Technical setup, troubleshooting and local support for ICOLINK internet and CCTV in Nyahururu, Maralal, Ol Kalou and Ma4. Call 0703 126 213.",
      },
    ],
  }),
  component: HelpPage,
});

const unsplash = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1400&q=72`;

const HERO_IMG = unsplash("1498050108023-c5249f4df085");

const SETUP_SNIPPET = `Wi-Fi network: ICOLINK-Home
Router admin: http://192.168.1.1
Support: 0703 126 213
Email: icolinktechnologies@gmail.com`;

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
        <div className="max-w-[600px] py-[101px] lg:py-[141px]">
          <h1 className={cn(fxPageH1, "text-white")}>Support that keeps you connected</h1>
          <p className={cn(fxCopyDark, "mt-[20px]")}>
            Fast, reliable and affordable internet and CCTV installation for homes, businesses and
            communities across Nyahururu, Maralal, Ol Kalou and Ma4 — with a local team ready to
            help every step of the way.
          </p>
          <div className="mt-[28px] flex flex-wrap gap-[10px]">
            <ActionPill to="/contact">Talk to support</ActionPill>
            <OutlinePill to="/docs" tone="white">
              Read the guide
            </OutlinePill>
          </div>
        </div>
      </div>
      <img
        src={HERO_IMG}
        alt="A laptop on a desk ready to help with setup"
        className="block aspect-[3/2] w-full object-cover lg:hidden"
      />
    </section>
  );
}

const guarantees = [
  [
    "Local technicians who know Nyahururu, Maralal, Ol Kalou and Ma4",
    "Clear monthly internet packages from KSh 1,500 with no hidden extras",
    "Professional installation for homes, shops, offices and communities",
  ],
  [
    "CCTV cameras planned, mounted and connected around your premises",
    "Practical router and Wi-Fi setup help after installation",
    "Friendly support by phone 0703 126 213 or email icolinktechnologies@gmail.com",
  ],
];

function Guarantees() {
  return (
    <section className="bg-fx-bg">
      <div className="page-container py-[60px] lg:py-[90px]">
        <h2 className={cn(fxPageH2, "text-center text-fx-navy")}>
          Help built around your connection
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
                  <p className="fs-20 font-medium lh-26 text-black md:fs-24 md:lh-30">{g}</p>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}

type Tone = "white" | "grey" | "navy" | "blue";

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
          className="numeric w-[56px] shrink-0 fs-84 font-semibold leading-[0.9] text-[#b1b8ba] md:w-[75px] md:fs-112"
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
          <dt className="flex-1 fs-16 lh-22">{b.label}</dt>
          <dd className="numeric text-right fs-32 leading-none md:fs-40">{b.value}</dd>
        </div>
      ))}
    </dl>
  );
}

const supportTeasers: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: Wrench,
    title: "Installation & site checks",
    body: "Our technicians plan cable routes, mount routers and cameras, and test signal strength before leaving your home or business.",
  },
  {
    icon: PlayCircle,
    title: "Getting started help",
    body: "Step-by-step guidance for router login, Wi-Fi names, passwords, DNS settings and connecting your CCTV system.",
  },
  {
    icon: UserRound,
    title: "Business support",
    body: "Shops, offices and institutions get practical advice on bandwidth, network layout and camera coverage.",
  },
  {
    icon: BellRing,
    title: "Stay in the loop",
    body: "We keep you informed about planned maintenance and package updates by phone or email.",
  },
];

function FiveReasons() {
  return (
    <>
      <section className="bg-white">
        <div className="page-container py-[60px] lg:py-[90px]">
          <h2 className={cn(fxPageH2, "text-center text-fx-navy")}>
            Five reasons to choose ICOLINK
          </h2>
          <div className="mt-[50px]">
            <NumberedCallout
              n={1}
              tone="white"
              title="Fast internet and clear packages"
              cta={{ to: "/pricing", label: "See internet packages" }}
              media={
                <WindowFrame label="Your connection at a glance">
                  <pre className="overflow-x-auto p-6 font-mono fs-13 leading-relaxed text-gray-200">
                    {SETUP_SNIPPET}
                  </pre>
                  <div className="flex items-center justify-between border-t border-white/[0.07] px-6 py-3.5">
                    <span className="font-mono text-xs text-white/40">
                      Nyahururu · Maralal · Ol Kalou · Ma4
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/15 px-2.5 py-1 text-xs font-bold text-brand-soft">
                      <span className="size-1.5 rounded-full bg-brand-soft" /> Online
                    </span>
                  </div>
                </WindowFrame>
              }
            >
              <p>
                Home and business packages from 8 Mbps to 35 Mbps, with monthly prices starting at
                KSh 1,500 in Nyahururu, Ol Kalou and Ma4 and from KSh 2,000 in Maralal.
              </p>
              <p>
                Every package includes installation guidance and help from technicians who live and
                work in the areas we serve.
              </p>
            </NumberedCallout>
          </div>
        </div>
      </section>

      <section className="bg-fx-bg">
        <div className="page-container py-[50px] lg:py-[70px]">
          <NumberedCallout
            n={2}
            tone="grey"
            title="Straightforward monthly pricing"
            cta={{ to: "/pricing", label: "Our packages explained" }}
            media={
              <BoxedBars
                bars={[
                  { label: "8 Mbps package from (KSh)", value: "1,500" },
                  { label: "20 Mbps package (KSh)", value: "2,500" },
                  { label: "30 Mbps package (KSh)", value: "3,500" },
                  { label: "35 Mbps Maralal package (KSh)", value: "4,000" },
                ]}
              />
            }
          >
            <p>
              One clear monthly price per package, with no setup fee surprises. Choose the speed
              that fits your household, shop or office — from 8 Mbps for everyday browsing to 35
              Mbps for busy premises.
            </p>
            <p>
              Prices are listed per month for Nyahururu, Ol Kalou and Ma4, and separately for
              Maralal, so you always know what to budget.
            </p>
          </NumberedCallout>
        </div>
      </section>

      <section className="bg-fx-navy">
        <div className="page-container pb-[150px] pt-[60px] lg:pb-[200px] lg:pt-[90px]">
          <NumberedCallout
            n={3}
            tone="navy"
            title="Built for Kenyan conditions"
            cta={{ to: "/contact", label: "Talk to our team" }}
            media={
              <BoxedBars
                onNavy
                bars={[
                  { label: "Service areas covered", value: "4" },
                  { label: "Internet packages available", value: "10" },
                  { label: "Installation and CCTV support", value: "Local" },
                ]}
              />
            }
          >
            <p>
              Power interruptions, long distances and busy weather are part of everyday life. We
              help you place equipment sensibly, keep cables tidy and get back online quickly when
              something goes wrong.
            </p>
            <p>
              Our local team is close enough to visit your site when needed, whether it is a slow
              connection, a router reset or a camera that needs repositioning.
            </p>
          </NumberedCallout>
          <p className="mt-[30px] fs-12 lh-18 text-white">
            ICOLINK Technologies Limited serves Nyahururu, Maralal, Ol Kalou and Ma4. Call 0703 126
            213 to confirm coverage at your exact location.
          </p>
        </div>
      </section>

      <div className="relative">
        <div className="absolute inset-x-0 top-0 h-1/2 bg-fx-navy" aria-hidden />
        <div className="page-container relative -mt-[100px] lg:-mt-[140px]">
          <div className="rounded-[10px] bg-fx-blue px-[20px] py-[40px] sm:px-[40px] lg:px-[60px] lg:py-[70px]">
            <NumberedCallout
              n={4}
              tone="blue"
              title="CCTV cameras and peace of mind"
              cta={{ to: "/contact", label: "Book CCTV installation" }}
              media={
                <div className="flex items-center justify-center gap-[18px] py-[20px]">
                  <LogoMark className="h-[96px] brightness-0 invert lg:h-[130px]" />
                  <span className="fs-44 font-normal leading-none text-white lg:fs-60">
                    ICOLINK
                  </span>
                </div>
              }
            >
              <p>
                Professional CCTV installation for homes, shops, offices and communities, with
                camera positions planned around your compound and your internet connection.
              </p>
              <p>
                We mount and configure the cameras, connect them to your ICOLINK network and show
                you how to view live footage and recordings on your phone.
              </p>
            </NumberedCallout>
          </div>
        </div>
      </div>

      <section className="bg-white">
        <div className="page-container pb-[60px] pt-[70px] lg:pb-[90px] lg:pt-[90px]">
          <NumberedCallout
            n={5}
            tone="white"
            title="Dedicated local support"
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
              Our team knows the local areas, the packages available in each town and the practical
              details of setting up internet and CCTV. Call 0703 126 213 or email
              icolinktechnologies@gmail.com and we will help you get connected.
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

function HelpPage() {
  return (
    <>
      <Hero />
      <Guarantees />
      <FiveReasons />
    </>
  );
}
