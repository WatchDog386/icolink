import { createFileRoute } from "@tanstack/react-router";
import { PageHero } from "@/components/app/marketing/PageHero";
import { CtaBand, Panel, Section } from "@/components/app/marketing/ui";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_marketing/changelog")({
  head: () => ({
    meta: [
      { title: "Changelog — ICOLINK" },
      {
        name: "description",
        content: "What's new at ICOLINK — internet, installation and CCTV updates.",
      },
    ],
  }),
  component: ChangelogPage,
});

const entries = [
  {
    date: "September 2026",
    tag: "New",
    title: "CCTV installation for homes and businesses",
    body: "We now install CCTV systems alongside our internet service, with a site visit to agree the right cameras and placement for your property.",
    bullets: [
      "Home and business CCTV installation",
      "Site visit to plan camera placement",
      "Support for the systems we install",
    ],
  },
  {
    date: "July 2026",
    tag: "Improved",
    title: "Faster installation scheduling",
    body: "New requests now reach our field team faster, with clearer confirmation of the visit window and a call ahead of the appointment.",
    bullets: [
      "Earlier confirmation of visit windows",
      "A call before the team arrives",
      "Rescheduling by phone or WhatsApp",
    ],
  },
  {
    date: "May 2026",
    tag: "New",
    title: "More internet packages",
    body: "We expanded the monthly packages offered across our service areas, from 8 Mbps up to 35 Mbps depending on where you are.",
    bullets: [
      "Options from 8 Mbps to 35 Mbps",
      "Packages listed by service area",
      "Clear monthly pricing",
    ],
  },
  {
    date: "March 2026",
    tag: "New",
    title: "Now serving Ma4",
    body: "Ma4 joined Nyahururu, Maralal and Ol Kalou as one of the areas we serve, bringing home and business internet to more customers.",
    bullets: [
      "Coverage checks for Ma4 addresses",
      "Home and business packages",
      "Installation by our field team",
    ],
  },
  {
    date: "January 2026",
    tag: "Improved",
    title: "Stronger network monitoring",
    body: "Better monitoring helps us spot faults and capacity problems sooner, so we can act before they affect your connection.",
    bullets: [
      "Earlier fault detection",
      "Clearer status updates",
      "Faster dispatch to the field team",
    ],
  },
  {
    date: "November 2025",
    tag: "New",
    title: "Customer support by phone and WhatsApp",
    body: "You can now reach our team on 0703 126 213 by phone or WhatsApp for help with packages, availability and faults.",
    bullets: [
      "Support on 0703 126 213",
      "WhatsApp enquiries welcome",
      "Monday to Friday, 8:00–18:00 EAT",
    ],
  },
];

const tagStyle: Record<string, string> = {
  New: "bg-brand/10 text-brand-ink",
  Improved: "bg-sky-50 text-sky-700",
  Fixed: "bg-amber-50 text-amber-700",
};

function ChangelogPage() {
  return (
    <>
      <PageHero
        eyebrow="Changelog"
        title="What's new at"
        highlight="ICOLINK"
        description="A running log of new packages, service areas and improvements across ICOLINK internet and CCTV."
      />

      <Section tone="mist">
        <ol className="space-y-6">
          {entries.map((e, i) => (
            <li key={e.title} className="relative grid gap-5 lg:grid-cols-[170px_1fr] lg:gap-10">
              {i < entries.length - 1 ? (
                <span
                  className="absolute left-[7px] top-6 hidden h-[calc(100%+1.5rem)] w-px bg-brand/20 lg:block"
                  aria-hidden
                />
              ) : null}
              <div className="flex items-center gap-4 lg:pt-6">
                <span className="hidden size-[15px] shrink-0 rounded-full border-[3px] border-brand bg-white lg:block" />
                <p className="text-sm font-bold text-gray-400">{e.date}</p>
              </div>
              <Panel hover>
                <span
                  className={cn(
                    "inline-flex rounded-full px-3 py-1 fs-11 font-bold uppercase tracking-[0.12em]",
                    tagStyle[e.tag],
                  )}
                >
                  {e.tag}
                </span>
                <h2 className="display-tight mt-4 text-xl text-gray-900">{e.title}</h2>
                <p className="mt-2.5 text-base leading-relaxed text-gray-600">{e.body}</p>
                <ul className="mt-5 grid gap-2 border-t border-gray-100 pt-5 sm:grid-cols-3">
                  {e.bullets.map((b) => (
                    <li key={b} className="text-sm text-gray-500">
                      {b}
                    </li>
                  ))}
                </ul>
              </Panel>
            </li>
          ))}
        </ol>
      </Section>

      <CtaBand
        title="Ready to get connected?"
        lead="Check availability in your area and see the internet and CCTV services we offer."
        primary={{ to: "/contact", label: "Check availability" }}
        secondary={{ to: "/pricing", label: "See packages" }}
      />
    </>
  );
}
