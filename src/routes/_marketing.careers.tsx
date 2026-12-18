import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, GraduationCap, HeartPulse, Timer, Wifi } from "lucide-react";
import { PageHero } from "@/components/app/marketing/PageHero";
import { CtaBand, IconTile, Panel, Section, SectionHeading } from "@/components/app/marketing/ui";

export const Route = createFileRoute("/_marketing/careers")({
  head: () => ({
    meta: [
      { title: "Careers — ICOLINK" },
      {
        name: "description",
        content:
          "Open roles at ICOLINK, bringing reliable internet and CCTV to homes, businesses and communities in Kenya.",
      },
    ],
  }),
  component: CareersPage,
});

const roles = [
  {
    title: "Field Installation Technician",
    team: "Field Operations",
    location: "Nyahururu · On-site",
    type: "Full-time",
  },
  {
    title: "CCTV Installation Technician",
    team: "Field Operations",
    location: "Ol Kalou · On-site",
    type: "Full-time",
  },
  {
    title: "Customer Support Officer",
    team: "Support",
    location: "Nyahururu · On-site",
    type: "Full-time",
  },
  {
    title: "Network Operations Technician",
    team: "Network",
    location: "Nyahururu · On-site",
    type: "Full-time",
  },
  {
    title: "Community Sales Officer",
    team: "Sales",
    location: "Maralal · On-site",
    type: "Full-time",
  },
];

const benefits = [
  {
    icon: HeartPulse,
    title: "Medical cover",
    body: "Comprehensive cover for you and your dependents from day one.",
  },
  {
    icon: GraduationCap,
    title: "Learning budget",
    body: "An annual allowance for courses, certifications and conferences.",
  },
  {
    icon: Timer,
    title: "Flexible hours",
    body: "Built around the field and support schedules, with core hours for collaboration.",
  },
  {
    icon: Wifi,
    title: "Airtime & data",
    body: "A monthly allowance so you can stay connected on and off the job.",
  },
];

function CareersPage() {
  return (
    <>
      <PageHero
        eyebrow="Careers"
        title="Connect homes and businesses across"
        highlight="Kenya"
        description="We're a team bringing reliable internet and CCTV to Nyahururu, Maralal, Ol Kalou and Ma4."
      >
        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-gray-500">
          <span>
            <strong className="font-bold text-gray-900">{roles.length}</strong> open roles
          </span>
          <span>
            <strong className="font-bold text-gray-900">4</strong> service areas
          </span>
          <span>Field, support and network teams</span>
        </div>
      </PageHero>

      <Section tone="mist">
        <SectionHeading
          eyebrow="Open roles"
          title="Where we need help right now"
          lead="Every role here works directly with the customers and communities we serve."
        />
        <div className="mt-14 space-y-3">
          {roles.map((r) => (
            <a
              key={r.title}
              href="mailto:icolinktechnologies@gmail.com"
              className="group flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white px-7 py-6 shadow-soft ring-1 ring-gray-900/[0.06] transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-float"
            >
              <div>
                <h3 className="display-tight text-lg text-gray-900">{r.title}</h3>
                <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-500">
                  <span>{r.team}</span>
                  <span className="text-gray-300">·</span>
                  <span>{r.location}</span>
                  <span className="text-gray-300">·</span>
                  <span>{r.type}</span>
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-4 py-2 text-sm font-bold text-brand-ink transition-colors group-hover:bg-brand group-hover:text-white">
                Apply
                <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </span>
            </a>
          ))}
        </div>
      </Section>

      <Section>
        <SectionHeading
          eyebrow="Benefits"
          title="What you get working here"
          lead="No ping-pong tables. The things that actually matter when you're keeping communities connected."
        />
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((b) => (
            <Panel key={b.title} hover>
              <IconTile icon={b.icon} solid />
              <h3 className="display-tight mt-5 text-base text-gray-900">{b.title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-gray-600">{b.body}</p>
            </Panel>
          ))}
        </div>
      </Section>

      <Section tone="ink" decorated>
        <SectionHeading
          dark
          eyebrow="Hiring process"
          title="Four steps, two weeks"
          align="center"
          lead="No take-home that eats your weekend, and we pay for the paid work trial."
        />
        <div className="mx-auto mt-14 grid max-w-5xl gap-5 sm:grid-cols-4">
          {[
            ["01", "Intro call", "30 minutes with a team lead."],
            ["02", "Practical chat", "Talk through work you've done."],
            ["03", "Paid work trial", "One realistic field or support task, paid at market rate."],
            ["04", "Offer", "References, then a decision within 48 hours."],
          ].map(([n, title, body]) => (
            <Panel key={n} dark>
              <span className="numeric display text-sm text-brand-soft">{n}</span>
              <h3 className="display-tight mt-3 text-base text-white">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/60">{body}</p>
            </Panel>
          ))}
        </div>
      </Section>

      <CtaBand
        title="Don't see a role that fits?"
        lead="Tell us what you'd like to do. We'd still like to hear from you."
        primary={{ to: "/contact", label: "Get in touch" }}
        secondary={{ to: "/about", label: "About ICOLINK" }}
        note="icolinktechnologies@gmail.com"
      />
    </>
  );
}
