import { createFileRoute } from "@tanstack/react-router";
import { Check, Headphones, MapPin, Signal, Wifi, Wrench } from "lucide-react";
import { useState } from "react";
import { PageHero } from "@/components/app/marketing/PageHero";
import {
  CtaBand,
  PrimaryLink,
  SecondaryLink,
  Section,
  SectionHeading,
  Stat,
  TextLink,
} from "@/components/app/marketing/ui";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_marketing/how-it-works")({
  head: () => ({
    meta: [
      { title: "How it works — ICOLINK" },
      {
        name: "description",
        content:
          "Getting internet with ICOLINK is simple: enquire, confirm coverage, arrange installation, get connected and stay supported by our local team.",
      },
    ],
  }),
  component: HowItWorksPage,
});

const steps = [
  {
    n: "01",
    icon: MapPin,
    title: "Enquire",
    state: "NEW",
    actor: "You",
    body: "Tell us where you are and what you need — home internet, business internet or CCTV. Call 0703 126 213, message us on WhatsApp, or send the contact form.",
    detail: "We serve Nyahururu, Maralal, Ol Kalou and Ma4.",
    code: `Area: Nyahururu
Need: Home internet
Package: 20 Mbps

→ send your details
→ our team replies`,
  },
  {
    n: "02",
    icon: Signal,
    title: "Confirm coverage",
    state: "CHECKING",
    actor: "ICOLINK",
    body: "We check that your location is within our service area and confirm which packages are available for your area.",
    detail: "Maralal has its own package list, with speeds from 12 to 35 Mbps.",
    code: `Nyahururu · Ol Kalou · Ma4
8 / 12 / 20 / 25 / 30 Mbps

Maralal
12 / 15 / 20 / 25 / 35 Mbps`,
  },
  {
    n: "03",
    icon: Wrench,
    title: "Install",
    state: "SCHEDULED",
    actor: "ICOLINK",
    body: "Once you choose a package, we arrange installation and set up your connection at your home or business.",
    detail: "Ask us about CCTV installation at the same time if you need it.",
    code: `Installation visit
Connection set up
Package activated

→ support details shared`,
  },
  {
    n: "04",
    icon: Wifi,
    title: "Get connected",
    state: "CONNECTED",
    actor: "You",
    body: "Start using your connection at home or at work. Keep our contact details handy for any questions.",
    detail: "Monthly packages and prices are listed by service area on the pricing page.",
    code: `Home internet
Business internet
CCTV installation

→ monthly package`,
  },
  {
    n: "05",
    icon: Headphones,
    title: "Support",
    state: "ONGOING",
    actor: "ICOLINK",
    body: "Our local team is here when you need help with your connection, package or installation.",
    detail: "Reach us by phone, email or WhatsApp.",
    code: `0703 126 213
icolinktechnologies@gmail.com
WhatsApp: ICOLINK`,
  },
] as const;

const stateTone: Record<string, string> = {
  NEW: "bg-amber-50 text-amber-700",
  CHECKING: "bg-sky-50 text-sky-700",
  SCHEDULED: "bg-sky-50 text-sky-700",
  CONNECTED: "bg-brand/10 text-brand-ink",
  ONGOING: "bg-brand/10 text-brand-ink",
};

function Stepper() {
  const [active, setActive] = useState(0);
  const step = steps[active]!;

  return (
    <div>
      {/* Row of steps: the connecting line is a single background element the
          buttons sit on, so nothing can drift out of alignment. */}
      <div className="relative">
        <div className="absolute left-0 right-0 top-[22px] hidden h-px bg-gray-200 lg:block" />
        <div
          className="absolute left-0 top-[22px] hidden h-px bg-brand transition-all duration-500 lg:block"
          style={{ width: `${(active / (steps.length - 1)) * 100}%` }}
        />
        <ol className="relative grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {steps.map((s, i) => {
            const done = i <= active;
            return (
              <li key={s.n}>
                <button
                  onClick={() => setActive(i)}
                  aria-current={i === active ? "step" : undefined}
                  className="group flex w-full flex-col items-start text-left lg:items-center lg:text-center"
                >
                  <span
                    className={cn(
                      "grid size-11 place-items-center rounded-full border-2 transition-all duration-300",
                      done
                        ? "border-brand bg-brand text-white"
                        : "border-gray-200 bg-white text-gray-300 group-hover:border-gray-300",
                      i === active && "ring-4 ring-brand/15",
                    )}
                  >
                    {i < active ? (
                      <Check className="size-5" strokeWidth={3} />
                    ) : (
                      <s.icon className="size-5" />
                    )}
                  </span>
                  <span
                    className={cn(
                      "numeric mt-3 fs-11 font-bold uppercase tracking-[0.14em]",
                      i === active ? "text-brand-ink" : "text-gray-400",
                    )}
                  >
                    Step {s.n}
                  </span>
                  <span
                    className={cn(
                      "display-tight mt-0.5 text-base",
                      i === active ? "text-gray-900" : "text-gray-500",
                    )}
                  >
                    {s.title}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="mt-12 grid gap-8 overflow-hidden rounded-2xl bg-white shadow-soft ring-1 ring-gray-900/[0.06] lg:grid-cols-[1.05fr_1fr]">
        <div className="p-8 lg:p-10">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "numeric rounded-full px-2.5 py-1 fs-11 font-bold tracking-wide",
                stateTone[step.state],
              )}
            >
              {step.state}
            </span>
            <span className="fs-11 font-bold uppercase tracking-[0.14em] text-gray-400">
              {step.actor}
            </span>
          </div>
          <h3 className="display mt-4 text-2xl text-gray-900 sm:text-3xl">{step.title}</h3>
          <p className="mt-4 text-base leading-relaxed text-gray-600">{step.body}</p>
          <p className="mt-5 flex gap-2.5 text-sm leading-relaxed text-gray-500">
            <Check className="mt-0.5 size-4 shrink-0 text-brand-ink" strokeWidth={3} />
            {step.detail}
          </p>

          <div className="mt-8 flex gap-2">
            <button
              onClick={() => setActive((i) => Math.max(0, i - 1))}
              disabled={active === 0}
              className="rounded-full px-4 py-2 text-sm font-bold text-gray-600 ring-1 ring-gray-900/12 transition-colors hover:bg-gray-900/[0.04] disabled:opacity-40"
            >
              Previous
            </button>
            <button
              onClick={() => setActive((i) => Math.min(steps.length - 1, i + 1))}
              disabled={active === steps.length - 1}
              className="rounded-full bg-brand px-5 py-2 text-sm font-bold text-white transition-colors hover:bg-brand-hover disabled:opacity-40"
            >
              Next step
            </button>
          </div>
        </div>

        <div className="bg-ink-code p-8 lg:p-10">
          <p className="font-mono fs-11 uppercase tracking-[0.14em] text-white/35">
            What to expect
          </p>
          <pre className="mt-5 overflow-x-auto font-mono text-[length:calc(12.5px*var(--type-scale,1))] leading-relaxed text-gray-300">
            {step.code}
          </pre>
        </div>
      </div>
    </div>
  );
}

function HowItWorksPage() {
  return (
    <>
      <PageHero
        eyebrow="How it works"
        title="From enquiry to"
        highlight="connected"
        description="Getting internet with ICOLINK is simple. Tell us where you are, choose a package, and we arrange installation and support."
      >
        <div className="mt-10 flex flex-wrap gap-3">
          <PrimaryLink to="/contact">Request installation</PrimaryLink>
          <SecondaryLink to="/pricing">View packages</SecondaryLink>
        </div>
      </PageHero>

      <Section tone="mist">
        <Stepper />
      </Section>

      <Section tone="ink">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <SectionHeading
            dark
            eyebrow="Coverage"
            title="Local service, local support"
            lead="ICOLINK serves homes and businesses in Nyahururu, Maralal, Ol Kalou and Ma4, with packages and support close by."
          />
          <div className="grid gap-10 sm:grid-cols-3">
            <Stat dark value="4" label="Service areas" />
            <Stat dark value="8–35" label="Mbps options" />
            <Stat dark value="5" label="Internet and support services" />
          </div>
        </div>
      </Section>

      <Section>
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="display text-3xl text-gray-900 sm:text-4xl">
            One conversation, and we take it from there
          </h2>
          <p className="mt-5 text-base leading-relaxed text-gray-600">
            Tell us your area and what you need. We confirm coverage, help you choose a package and
            arrange installation, with support whenever you need it.
          </p>
          <div className="mt-7 flex justify-center">
            <TextLink to="/pricing">See internet packages</TextLink>
          </div>
        </div>
      </Section>

      <CtaBand
        title="Ready to get connected?"
        lead="Tell us your location and the package you are interested in, and our team will confirm availability."
        primary={{ to: "/contact", label: "Request installation" }}
        secondary={{ to: "/pricing", label: "See packages" }}
        note="0703 126 213 · icolinktechnologies@gmail.com"
      />
    </>
  );
}
