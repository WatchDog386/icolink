import { createFileRoute, Link } from "@tanstack/react-router";
import { Building2, Check, Headset, Mail, Search, ShieldAlert } from "lucide-react";
import { useState } from "react";
import { CtaBand, IconTile, Panel, PrimaryButton, Section } from "@/components/app/marketing/ui";
import { fxH2, fxH3, heroLead, heroTitle } from "@/components/app/marketing/fx";
import { cn } from "@/lib/utils";
import { toast } from "@/lib/actions";

export const Route = createFileRoute("/_marketing/contact")({
  head: () => ({
    meta: [
      { title: "Contact us — TrioPay" },
      {
        name: "description",
        content:
          "Talk to TrioPay about support, sales, press or fraud — or search for a quick answer first.",
      },
      { property: "og:title", content: "Contact us — TrioPay" },
      { property: "og:description", content: "Sales, support and press contacts for TrioPay." },
    ],
  }),
  component: ContactPage,
});

/** The questions we get asked most, each answered on the help page. */
const commonEntries = [
  { q: "Why did a customer's M-Pesa payment fail?", to: "/help" },
  { q: "When do payouts to my bank land?", to: "/help" },
  { q: "Why was I debited by TrioPay?", to: "/lookup" },
];

const channels = [
  {
    icon: Headset,
    title: "General support",
    body: "Account or integration questions for businesses already using TrioPay.",
    action: "Email support",
    contact: "support@triopay.io",
  },
  {
    icon: Building2,
    title: "Contact sales",
    body: "Volume pricing, enterprise onboarding and partnerships.",
    action: "Email sales",
    contact: "sales@triopay.io",
  },
  {
    icon: Mail,
    title: "Press & media kit",
    body: "Company information, brand assets and interview requests.",
    action: "Email press",
    contact: "press@triopay.io",
  },
  {
    icon: ShieldAlert,
    title: "Report fraud",
    body: "Report a suspicious charge or a business misusing TrioPay.",
    action: "Email our fraud team",
    contact: "fraud@triopay.io",
  },
];

const fieldClass =
  "mt-2 h-12 w-full rounded-xl bg-mist px-4 text-sm font-normal text-gray-900 outline-none ring-1 ring-gray-900/[0.06] transition-shadow placeholder:text-gray-400 focus:bg-white focus:ring-2 focus:ring-brand";

function ContactPage() {
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [query, setQuery] = useState("");

  return (
    <>
      {/* Pale-blue hero with the dark ask box, as on Paystack's contact page. */}
      <section className="bg-[#eaf6fc]">
        <div className="page-container py-16 text-center lg:py-20">
          <h1 className={cn(heroTitle, "mx-auto text-fx-navy")}>We&apos;re happy to help!</h1>
          <p className={cn(heroLead, "mx-auto text-fx-navy/70")}>
            Need a quick answer? Search below, or pick the team you need further down.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              toast.info("Search opens our quick help page, where the answers live.");
            }}
            className="mx-auto mt-10 max-w-[900px] rounded-2xl bg-ink p-6 text-left sm:p-8"
          >
            <p className="text-sm font-bold text-white">What would you like to ask?</p>
            <div className="mt-4 flex items-center gap-3 rounded-xl bg-white px-4 py-3.5">
              <Search className="size-4 shrink-0 text-gray-400" aria-hidden />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="eg. Why did an M-Pesa payment fail?"
                aria-label="Search help"
                className="w-full bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400"
              />
              <Link
                to="/help"
                className="shrink-0 rounded-lg bg-brand px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-brand-hover"
              >
                Search
              </Link>
            </div>
          </form>

          <div className="mx-auto mt-12 max-w-[1000px] text-left">
            <p className="border-b border-ink/10 pb-3 text-sm text-fx-navy">
              Here are some of our most common entries
            </p>
            <div className="mt-5 grid gap-5 md:grid-cols-3">
              {commonEntries.map((e) => (
                <Link key={e.q} to={e.to} className="block">
                  <Panel hover className="flex h-full flex-col">
                    <p className="flex-1 text-[15px] font-bold leading-snug text-gray-900">{e.q}</p>
                    <span className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-brand-ink">
                      <span className="grid size-5 place-items-center rounded-full ring-1 ring-brand-ink/40">
                        ›
                      </span>
                      Get quick help
                    </span>
                  </Panel>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Still need answers? — one card per team. */}
      <Section tone="mist">
        <h2 className={cn(fxH2, "text-fx-navy")}>Still need answers?</h2>
        <p className="mt-3 text-base text-fx-navy">
          Get in touch. We look forward to hearing from you.
        </p>
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {channels.map((c) => (
            <Panel key={c.title} hover className="flex h-full flex-col">
              <IconTile icon={c.icon} />
              <h3 className={cn(fxH3, "mt-5 text-fx-navy")}>{c.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-fx-navy">{c.body}</p>
              <a
                href={`mailto:${c.contact}`}
                className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-brand-ink hover:underline"
              >
                <span className="grid size-5 place-items-center rounded-full ring-1 ring-brand-ink/40">
                  ›
                </span>
                {c.action}
              </a>
            </Panel>
          ))}
        </div>
      </Section>

      <Section tone="white">
        <div className="mx-auto max-w-[760px]">
          <Panel className="p-8 sm:p-10">
            {sent ? (
              <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                <span className="grid size-14 place-items-center rounded-full bg-brand/10 text-brand-ink">
                  <Check className="size-7" strokeWidth={3} />
                </span>
                <h2 className={cn(fxH2, "mt-6 text-fx-navy")}>Message sent</h2>
                <p className="mt-3 max-w-sm text-sm leading-relaxed text-fx-navy">
                  Thanks — we&apos;ve got it. Someone from the right team will reply within one
                  business day.
                </p>
                <button
                  onClick={() => setSent(false)}
                  className="mt-6 text-sm font-bold text-brand-ink hover:underline"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setSubmitting(true);
                  setTimeout(() => {
                    setSubmitting(false);
                    setSent(true);
                    toast.success("Message sent — we'll reply within one business day.");
                  }, 600);
                }}
              >
                <h2 className={cn(fxH2, "text-fx-navy")}>Send us a message</h2>
                <p className="mt-2 text-sm text-fx-navy/70">
                  All fields marked with an asterisk are required.
                </p>

                <div className="mt-8 grid gap-5 sm:grid-cols-2">
                  <label className="text-sm font-bold text-gray-900">
                    Full name *
                    <input required type="text" className={fieldClass} placeholder="Jane Wanjiku" />
                  </label>
                  <label className="text-sm font-bold text-gray-900">
                    Work email *
                    <input
                      required
                      type="email"
                      className={fieldClass}
                      placeholder="jane@business.co.ke"
                    />
                  </label>
                </div>

                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                  <label className="text-sm font-bold text-gray-900">
                    Company
                    <input type="text" className={fieldClass} placeholder="Duka Fresh Ltd" />
                  </label>
                  <label className="text-sm font-bold text-gray-900">
                    Monthly volume
                    <select className={fieldClass} defaultValue="">
                      <option value="" disabled>
                        Select a range
                      </option>
                      <option>Not processing yet</option>
                      <option>Under KES 500K</option>
                      <option>KES 500K – 5M</option>
                      <option>Over KES 5M</option>
                    </select>
                  </label>
                </div>

                <label className="mt-5 block text-sm font-bold text-gray-900">
                  How can we help? *
                  <textarea
                    required
                    rows={5}
                    className="mt-2 w-full resize-none rounded-xl bg-mist px-4 py-3.5 text-sm font-normal text-gray-900 outline-none ring-1 ring-gray-900/[0.06] transition-shadow placeholder:text-gray-400 focus:bg-white focus:ring-2 focus:ring-brand"
                    placeholder="Tell us about your business and what you're looking for."
                  />
                </label>

                <PrimaryButton type="submit" disabled={submitting} className="mt-7 w-full">
                  {submitting ? "Sending…" : "Send message"}
                </PrimaryButton>
                <p className="mt-4 text-center text-xs text-gray-400">
                  By submitting you agree to our privacy policy.
                </p>
              </form>
            )}
          </Panel>
        </div>
      </Section>

      {/* Need a quick answer? — photo beside what the help desk holds. */}
      <section className="bg-[#eaf6fc]">
        <div className="page-container grid items-center gap-10 py-16 lg:grid-cols-2 lg:gap-16 lg:py-20">
          <img
            src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=70"
            alt="A support team at work"
            loading="lazy"
            className="h-[300px] w-full rounded-2xl object-cover shadow-soft lg:h-[360px]"
          />
          <div>
            <h2 className={cn(fxH2, "text-fx-navy")}>Need a quick answer?</h2>
            <p className="mt-3 text-base text-fx-navy">The TrioPay help desk has</p>
            <ul className="mt-5 space-y-3">
              {[
                "Step-by-step guides for every payment method",
                "Answers to the questions merchants ask us most",
                "A lookup for customers asking why they were debited",
              ].map((t) => (
                <li key={t} className="flex items-start gap-3 text-[15px] text-gray-700">
                  <Check className="mt-0.5 size-4 shrink-0 text-brand-ink" strokeWidth={3} />
                  {t}
                </li>
              ))}
            </ul>
            <Link
              to="/help"
              className="mt-7 inline-grid h-12 place-items-center rounded-xl bg-ink px-6 text-sm font-bold text-white transition-colors hover:bg-ink-nav"
            >
              Visit quick help
            </Link>
          </div>
        </div>
      </section>

      <CtaBand
        title="Or just start building."
        lead="Sandbox keys are instant. Talk to us once you are ready to go live."
        secondary={{ to: "/docs", label: "Read the docs" }}
      />
    </>
  );
}
