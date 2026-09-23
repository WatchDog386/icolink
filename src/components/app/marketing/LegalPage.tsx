import { PageHero } from "./PageHero";
import { Section, TextLink } from "./ui";

export type LegalSection = { id: string; title: string; body: string[] };

/**
 * Shared reading layout for the policy pages: sticky contents rail on the
 * left, measured prose column on the right.
 */
export function LegalPage({
  title,
  highlight,
  description,
  updated,
  sections,
  contactLabel,
  contactEmail,
  related,
}: {
  title: string;
  highlight: string;
  description: string;
  updated: string;
  sections: LegalSection[];
  contactLabel: string;
  contactEmail: string;
  related: { to: string; label: string };
}) {
  return (
    <>
      <PageHero eyebrow="Legal" title={title} highlight={highlight} description={description}>
        <div className="mt-8 flex flex-wrap items-center gap-3 text-sm">
          <span className="rounded-full bg-gray-900/[0.04] px-4 py-2 font-semibold text-gray-600">
            Last updated {updated}
          </span>
          <span className="rounded-full bg-amber-50 px-4 py-2 font-semibold text-amber-700">
            Template — review with counsel before real-world use
          </span>
        </div>
      </PageHero>

      <Section tone="mist">
        <div className="grid gap-14 lg:grid-cols-[240px_1fr] lg:gap-20">
          <nav className="lg:sticky lg:top-28 lg:self-start" aria-label="Contents">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-gray-400">
              Contents
            </p>
            <ol className="mt-5 space-y-1">
              {sections.map((s, i) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className="flex gap-3 rounded-lg px-3 py-2 text-sm text-gray-600 transition-colors hover:bg-white hover:text-brand-ink"
                  >
                    <span className="numeric shrink-0 text-gray-300">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="max-w-2xl">
            <div className="space-y-12">
              {sections.map((s, i) => (
                <section key={s.id} id={s.id} className="scroll-mt-28">
                  <div className="flex items-baseline gap-3">
                    <span className="numeric display text-sm text-brand">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <h2 className="display-tight text-xl text-gray-900">{s.title}</h2>
                  </div>
                  <div className="mt-4 space-y-4 border-l-2 border-gray-900/[0.06] pl-6">
                    {s.body.map((p) => (
                      <p key={p} className="text-base leading-relaxed text-gray-600">
                        {p}
                      </p>
                    ))}
                  </div>
                </section>
              ))}
            </div>

            <div className="mt-14 rounded-2xl bg-white p-7 shadow-soft ring-1 ring-gray-900/[0.06]">
              <h2 className="display-tight text-lg text-gray-900">{contactLabel}</h2>
              <p className="mt-2 text-base leading-relaxed text-gray-600">
                Questions can be sent to{" "}
                <a
                  href={`mailto:${contactEmail}`}
                  className="font-bold text-brand-ink hover:underline"
                >
                  {contactEmail}
                </a>
                , or by post to The Pavilion, Lower Kabete Road, Westlands, Nairobi, Kenya.
              </p>
              <div className="mt-5">
                <TextLink to={related.to}>{related.label}</TextLink>
              </div>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
