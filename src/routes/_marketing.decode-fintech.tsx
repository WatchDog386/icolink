import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight, Mic, Play } from "lucide-react";
import { SubscribeForm } from "@/components/app/marketing/Newsletter";
import { Section } from "@/components/app/marketing/ui";

export const Route = createFileRoute("/_marketing/decode-fintech")({
  head: () => ({
    meta: [
      { title: "Decode Fintech — TrioPay" },
      {
        name: "description",
        content:
          "A weekly email of curated news and original commentary on the who, what, when, why and how of African fintech, from the team at TrioPay.",
      },
    ],
  }),
  component: DecodeFintech,
});

const issues: { n: number; title: string; date: string }[] = [
  { n: 142, title: "Inside the CBK's new payment services licence", date: "Sep 17" },
  { n: 141, title: "What the M-Pesa API price change means for aggregators", date: "Sep 10" },
  { n: 140, title: "Kenya's buy-now-pay-later lenders hit the credit ceiling", date: "Sep 03" },
  { n: 139, title: "Cross-border settlement is quietly getting cheaper", date: "Aug 27" },
  { n: 138, title: "Why every Nairobi fintech suddenly wants a banking partner", date: "Aug 20" },
  { n: 137, title: "The agent network wars are back on", date: "Aug 13" },
];

function DecodeFintech() {
  return (
    <>
      {/* Dark masthead: the newsletter is its own product, so the page opens
          on its own surface rather than the usual white marketing hero. */}
      <section className="bg-ink">
        <div className="page-container py-16 lg:py-24">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand-soft">
            Decode Fintech
          </p>
          <h1 className="display mt-5 max-w-3xl text-4xl text-white sm:text-5xl lg:text-6xl">
            Business news for leaders in African fintech
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/65">
            The Decode Fintech newsletter is a weekly email summary of curated news and original
            commentary about the who, what, when, why and how of what is happening in African
            fintech.
          </p>
          <SubscribeForm dark className="mt-9" />
        </div>
      </section>

      <Section>
        <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
          <div>
            <h2 className="display max-w-xl text-2xl text-gray-900 sm:text-3xl">
              There are fascinating things happening at the intersection of code and money in Africa
            </h2>
            <div className="mt-6 space-y-4 text-base leading-relaxed text-gray-600">
              <p>
                We see it at TrioPay because we move money for thousands of businesses across Kenya,
                and every week we talk to the founders, bankers and regulators rebuilding the
                financial plumbing of the continent.
              </p>
              <p>
                Fintech in Africa is evolving quickly, and it is changing the nature of how business
                happens here. Decode Fintech helps you keep up. We send original commentary and
                curated industry news — filtered for importance and relevance — to your inbox every
                Wednesday at 10am EAT.
              </p>
            </div>
            <p className="mt-8 text-base font-bold text-gray-900">
              Subscribe to stay ahead of what is coming next.
            </p>
            <SubscribeForm className="mt-5" />
          </div>

          <div className="rounded-2xl bg-mist p-7">
            <div className="flex items-center justify-between gap-4">
              <h3 className="display-tight text-xl text-gray-900">Recent issues</h3>
              <button className="inline-flex items-center gap-1 text-sm font-bold text-brand-ink">
                All issues <ChevronRight className="size-4" />
              </button>
            </div>
            <ol className="mt-5 divide-y divide-gray-200/70">
              {issues.map((i) => (
                <li key={i.n}>
                  <a href="#" className="group flex items-start gap-4 py-4">
                    <span className="numeric w-16 shrink-0 text-xs font-bold uppercase tracking-wide text-gray-400">
                      Issue {i.n}
                    </span>
                    <span className="min-w-0 flex-1 text-sm font-semibold leading-snug text-gray-900 group-hover:text-brand-ink">
                      {i.title}
                    </span>
                    <span className="numeric shrink-0 text-xs text-gray-400">{i.date}</span>
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Section>

      <Section tone="mist">
        <div className="grid gap-10 lg:grid-cols-2">
          <div className="rounded-2xl bg-white p-8">
            <span className="grid size-11 place-items-center rounded-xl bg-brand/10 text-brand-ink">
              <Play className="size-5" fill="currentColor" />
            </span>
            <h3 className="display-tight mt-5 text-xl text-gray-900">Watch the trailer</h3>
            <p className="mt-2 text-sm leading-relaxed text-gray-600">
              Two minutes on what the newsletter covers, who it is for, and why we started writing
              it in the first place.
            </p>
          </div>
          <div className="rounded-2xl bg-white p-8">
            <span className="grid size-11 place-items-center rounded-xl bg-brand/10 text-brand-ink">
              <Mic className="size-5" />
            </span>
            <h3 className="display-tight mt-5 text-xl text-gray-900">The podcast</h3>
            <p className="mt-2 text-sm leading-relaxed text-gray-600">
              Every other Thursday we sit down with someone building in African fintech and ask the
              questions the press release leaves out.
            </p>
          </div>
        </div>
      </Section>

      <Section>
        <div className="grid gap-12 lg:grid-cols-2 lg:items-start">
          <div>
            <h2 className="display text-2xl text-gray-900 sm:text-3xl">Meet your editor</h2>
            <div className="mt-6 flex items-start gap-5">
              <span className="grid size-16 shrink-0 place-items-center rounded-full bg-brand/10 text-lg font-bold text-brand-ink">
                AW
              </span>
              <div>
                <p className="text-base font-bold text-gray-900">Amina Were</p>
                <p className="text-sm text-gray-500">Product specialist, TrioPay</p>
                <p className="mt-3 text-sm leading-relaxed text-gray-600">
                  Amina is the link between TrioPay and some of our largest merchants, which means
                  she spends her week inside the problems this newsletter writes about. When she is
                  not on a call she is somewhere on Ngong Road on a bike.
                </p>
              </div>
            </div>
          </div>

          <div>
            <h2 className="display text-2xl text-gray-900 sm:text-3xl">Jobs &amp; events</h2>
            <div className="mt-6 space-y-4 text-base leading-relaxed text-gray-600">
              <p>
                Whatever your skillset — from software engineering to legal — there is a fintech
                team out there that needs you. We will help you find that team.
              </p>
              <p>
                We also curate the best events relevant to fintech in Africa. They are some of the
                best ways to get in front of partners, clients and experts, and we will help you
                meet your community.
              </p>
            </div>
            <div className="mt-8">
              <Link
                to="/careers"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-ink"
              >
                See open roles at TrioPay <ChevronRight className="size-4" />
              </Link>
            </div>
          </div>
        </div>
      </Section>

      <section className="bg-ink">
        <div className="page-container py-16 lg:py-20">
          <h2 className="display max-w-xl text-2xl text-white sm:text-3xl">
            Subscribe to stay ahead of what is coming next
          </h2>
          <SubscribeForm dark className="mt-7" />
        </div>
      </section>
    </>
  );
}
