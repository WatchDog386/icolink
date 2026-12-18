import { createFileRoute } from "@tanstack/react-router";
import { Copy, Download } from "lucide-react";
import { PageHero } from "@/components/app/marketing/PageHero";
import {
  CtaBand,
  Eyebrow,
  Panel,
  PrimaryButton,
  Section,
  SectionHeading,
} from "@/components/app/marketing/ui";
import { LogoMark } from "@/components/app/Logo";
import { copyText, toast } from "@/lib/actions";

export const Route = createFileRoute("/_marketing/media-kit")({
  head: () => ({
    meta: [
      { title: "Media kit — ICOLINK" },
      {
        name: "description",
        content: "Brand assets, boilerplate copy and press contact for ICOLINK.",
      },
    ],
  }),
  component: MediaKitPage,
});

/* Mirrors the tokens in src/styles.css — keep the two in step. */
const colors = [
  { name: "Blue", hex: "#2563eb", use: "Links, eyebrows, active states" },
  { name: "Orange", hex: "#fe710d", use: "Primary actions, sign-up" },
  { name: "Soft blue", hex: "#60a5fa", use: "Accents on dark surfaces" },
  { name: "Ink navy", hex: "#0b2239", use: "Dark sections, headings" },
  { name: "Deep slate", hex: "#1d3a52", use: "Raised dark surfaces, dividers" },
  { name: "Off-white", hex: "#f7f9fd", use: "Page and light sections" },
];

const BOILERPLATE = `ICOLINK Technologies Limited provides fast, reliable and affordable internet and CCTV installation for homes, businesses and communities in Kenya. We serve Nyahururu, Maralal, Ol Kalou and Ma4, with monthly internet packages from KSh 1,500 and CCTV installation for homes and businesses.`;

function MediaKitPage() {
  return (
    <>
      <PageHero
        eyebrow="Media kit"
        title="Brand assets and"
        highlight="boilerplate"
        description="Logos, colours and approved copy for press, partners and the communities we serve. Please don't stretch, recolour or rotate the mark."
      >
        <PrimaryButton
          icon={Download}
          className="mt-10"
          onClick={() => toast.success("Full brand kit download started")}
        >
          Download full brand kit
        </PrimaryButton>
      </PageHero>

      <Section tone="mist">
        <SectionHeading
          eyebrow="Logo"
          title="The ICOLINK mark"
          lead="Use the full lockup where space allows, and the mark alone at small sizes. Keep clear space equal to the height of the mark on all sides."
        />
        <div className="mt-14 grid gap-5 sm:grid-cols-2">
          <Panel className="flex min-h-[220px] flex-col items-center justify-center gap-6">
            <span className="flex items-center gap-3">
              <LogoMark className="h-14" />
            </span>
            <span className="text-xs font-bold uppercase tracking-[0.12em] text-gray-400">
              On light
            </span>
          </Panel>
          <div className="flex min-h-[220px] flex-col items-center justify-center gap-6 rounded-2xl bg-ink ring-1 ring-white/10">
            <span className="flex items-center gap-3">
              <LogoMark className="h-14" />
            </span>
            <span className="text-xs font-bold uppercase tracking-[0.12em] text-white/40">
              On ink
            </span>
          </div>
        </div>
        <button
          onClick={() => toast.success("Logo pack download started")}
          className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-brand-ink hover:underline"
        >
          <Download className="size-4" /> Download logo pack (SVG + PNG)
        </button>
      </Section>

      <Section>
        <SectionHeading
          eyebrow="Colour"
          title="Brand palette"
          lead="Green carries action, navy carries authority. Everything else is neutral."
        />
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {colors.map((c) => (
            <button
              key={c.hex}
              onClick={() => copyText(c.hex, `${c.hex} copied`)}
              className="group overflow-hidden rounded-2xl bg-white text-left shadow-soft ring-1 ring-gray-900/[0.06] transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-float"
            >
              <div className="relative h-28" style={{ background: c.hex }}>
                <span className="absolute right-3 top-3 grid size-8 place-items-center rounded-lg bg-black/20 text-white opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
                  <Copy className="size-3.5" />
                </span>
              </div>
              <div className="p-5">
                <p className="text-sm font-bold text-gray-900">{c.name}</p>
                <p className="numeric mt-1 font-mono text-xs uppercase text-gray-500">{c.hex}</p>
                <p className="mt-2.5 text-xs text-gray-400">{c.use}</p>
              </div>
            </button>
          ))}
        </div>
      </Section>

      <Section tone="mist">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
          <SectionHeading
            eyebrow="Copy"
            title="Approved boilerplate"
            lead="Use this wording verbatim in press releases and partner listings."
          />
          <Panel className="p-8">
            <Eyebrow>Company description</Eyebrow>
            <p className="mt-5 text-base leading-relaxed text-gray-700">{BOILERPLATE}</p>
            <button
              onClick={() => copyText(BOILERPLATE, "Boilerplate copied")}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-gray-900/[0.04] px-4 py-2 text-sm font-bold text-gray-700 transition-colors hover:bg-brand/10 hover:text-brand-ink"
            >
              <Copy className="size-3.5" /> Copy text
            </button>
          </Panel>
        </div>
      </Section>

      <Section>
        <SectionHeading
          eyebrow="Typography"
          title="Type we use"
          lead="Plus Jakarta Sans for display, Inter for body, JetBrains Mono for figures; Inter tabular figures for numbers."
        />
        <div className="mt-14 grid gap-5 sm:grid-cols-3">
          {[
            ["Plus Jakarta Sans", "Display & headings", "display text-3xl"],
            ["Inter", "Body & interface", "text-3xl font-medium"],
            ["JetBrains Mono", "Figures & tabular data", "font-mono text-2xl"],
          ].map(([name, use, cls]) => (
            <Panel key={name}>
              <p className={`${cls} text-gray-900`}>Aa</p>
              <p className="mt-5 text-sm font-bold text-gray-900">{name}</p>
              <p className="mt-1 text-xs text-gray-500">{use}</p>
            </Panel>
          ))}
        </div>
      </Section>

      <CtaBand
        title="Need something else?"
        lead="For interviews, quotes or additional assets, reach out to our team."
        primary={{ to: "/contact", label: "Contact ICOLINK" }}
        note="icolinktechnologies@gmail.com"
      />
    </>
  );
}
