import { createFileRoute, Link, useLocation } from "@tanstack/react-router";
import { Search, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { ArrowLink, fxCopy, fxCopyDark, fxPageH1, fxPageH2 } from "@/components/app/marketing/fx";
import { helpAnswer, helpAnswers, helpCategories } from "@/components/app/marketing/helpFaq";
import {
  ArrowedLinkList,
  FaqCategoryTiles,
  HowCanWeHelp,
} from "@/components/app/marketing/support";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_marketing/help")({
  head: () => ({
    meta: [
      { title: "Quick help — ICOLINK" },
      {
        name: "description",
        content:
          "Get quick answers about ICOLINK internet packages, coverage, installation, Wi-Fi and CCTV, or ask our support team.",
      },
      { property: "og:title", content: "Quick help — ICOLINK" },
      {
        property: "og:description",
        content: "Answers to the internet and CCTV questions our customers ask us most.",
      },
    ],
  }),
  // `?q=` comes from the navbar's search pill and fills the search card.
  validateSearch: (search: Record<string, unknown>): { q?: string } => {
    const q = search["q"];
    return typeof q === "string" && q.trim() ? { q } : {};
  },
  component: HelpPage,
});

/*
 * Laid out after forex.com's "Help and support center": a centred navy hero,
 * a search card straddling the hero and the
 * grey band below it, two arrowed lists of popular questions, the FAQ
 * categories as tiles, a navy band of popular search terms, and the grey
 * "How can we help?" callout. forex.com sends each category to its own page;
 * ours are answered further down this one, and any link to /help#<id> opens
 * that answer.
 */

/** Links built from the answers themselves, so a reworded question updates here too. */
const toAnswer = (id: string) => ({ label: helpAnswer(id).q, to: "/help", hash: id });

const faqLinks = ["mpesa-payment-failed", "payout-timing", "why-debited", "forgot-password"].map(
  toAnswer,
);
const startLinks = [
  "create-account",
  "verification-documents",
  "transaction-fees",
  "test-without-phone",
].map(toAnswer);

/** Chips in the navy band; each fills the search box. All of them match an answer. */
const popularTerms = [
  "Packages",
  "Maralal",
  "CCTV",
  "Installation",
  "Wi-Fi",
  "Coverage",
  "Support",
  "Router",
];

/* ───────────────────────────────────────────────────────────────── hero */

function Hero() {
  return (
    <section className="bg-fx-navy">
      <div className="page-container">
        {/* Deep bottom padding: the search card rides up 80px into it. */}
        <div className="mx-auto max-w-[950px] pb-[185px] pt-[105px] text-center lg:pb-[200px] lg:pt-[120px]">
          <h1 className={cn(fxPageH1, "text-white")}>Help and support centre</h1>
          <p className="mx-auto mt-[20px] max-w-[640px] fs-18 leading-[1.4] text-white">
            The answers you need, when you need them. Get help with internet packages, coverage,
            installation, Wi-Fi and CCTV.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ──────────────────────────────────────── search card and popular lists */

function SearchCard({
  query,
  setQuery,
  inputRef,
}: {
  query: string;
  setQuery: (q: string) => void;
  inputRef: RefObject<HTMLInputElement | null>;
}) {
  const q = query.trim();
  const matches = useMemo(() => {
    const needle = q.toLowerCase();
    if (!needle) return [];
    return helpAnswers.filter((m) => `${m.q} ${m.a} ${m.category}`.toLowerCase().includes(needle));
  }, [q]);

  return (
    <div
      id="help-search"
      className="relative mx-auto -mt-[80px] max-w-[900px] scroll-mt-[120px] rounded-[10px] bg-white px-[20px] py-[28px] shadow-[0_0_10px_0_rgb(0_0_0/0.14)] sm:px-[40px] lg:py-[36px]"
    >
      <div className="grid gap-[20px] lg:grid-cols-[1fr_1.15fr] lg:items-center lg:gap-[30px]">
        <div>
          <h2 className="fs-24 lh-30 text-fx-navy lg:fs-30 lg:lh-40">
            Looking for something specific?
          </h2>
          <p className={cn(fxCopy, "mt-[6px]")}>Search every answer in our help centre.</p>
        </div>
        <label className="flex h-[50px] items-center gap-[12px] rounded-full border border-[#b1b8ba] px-[20px] transition-colors focus-within:border-fx-blue">
          <Search className="size-[18px] shrink-0 text-fx-navy" aria-hidden />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search in Support"
            aria-label="Search help articles"
            className="w-full bg-transparent fs-16 text-black outline-none placeholder:text-black/50 [&::-webkit-search-cancel-button]:hidden"
          />
          {query ? (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="grid size-[28px] shrink-0 place-items-center rounded-full text-fx-navy transition-colors hover:bg-fx-navy/5"
            >
              <X className="size-[16px]" />
            </button>
          ) : null}
        </label>
      </div>

      {q ? (
        <div className="mt-[20px] border-t border-fx-line pt-[8px]" aria-live="polite">
          {matches.length === 0 ? (
            <p className={cn(fxCopy, "pt-[12px]")}>
              No results for “{q}”.{" "}
              <Link to="/contact" className="text-fx-blue hover:underline">
                Ask our support team
              </Link>
              .
            </p>
          ) : (
            <ul className="divide-y divide-fx-line">
              {matches.map((m) => (
                <li key={m.id}>
                  <Link to="/help" hash={m.id} className="group block py-[12px]">
                    <span className="block fs-16 font-medium lh-22 text-fx-navy group-hover:text-fx-blue">
                      {m.q}
                    </span>
                    <span className="mt-[2px] block fs-13 lh-18 text-black/60">{m.category}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}

/* ───────────────────────────────────────────────── the answers themselves */

function Answers({ open, setOpen }: { open: string[]; setOpen: (v: string[]) => void }) {
  return (
    <section className="bg-fx-bg">
      <div className="page-container py-[50px] lg:py-[70px]">
        <h2 className={cn(fxPageH2, "text-fx-navy")}>Browse every answer</h2>
        {/* One accordion around every category, so a link can open any answer. */}
        <Accordion type="multiple" value={open} onValueChange={setOpen}>
          <div className="mt-[30px] space-y-[44px]">
            {helpCategories.map((c) => (
              <div key={c.id} id={c.id} className="scroll-mt-[100px]">
                <div className="flex items-center gap-[14px]">
                  <c.icon className="size-[28px] text-fx-sky" strokeWidth={1.5} aria-hidden />
                  <h3 className="fs-24 lh-30 text-fx-navy">{c.title}</h3>
                </div>
                <div className="mt-[16px] border-t border-[#b1b8ba]">
                  {c.items.map((item) => (
                    <AccordionItem
                      key={item.id}
                      id={item.id}
                      value={item.id}
                      className="scroll-mt-[100px] border-[#b1b8ba]"
                    >
                      <AccordionTrigger className="py-[20px] text-left fs-18 font-medium lh-24 text-fx-navy hover:no-underline md:fs-20 md:lh-26">
                        {item.q}
                      </AccordionTrigger>
                      <AccordionContent className="pb-[24px]">
                        <p className={cn(fxCopy, "max-w-[860px]")}>{item.a}</p>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Accordion>
      </div>
    </section>
  );
}

/* ──────────────────────────────── popular search terms, the navy band */

function PopularTerms({ onPick }: { onPick: (term: string) => void }) {
  return (
    <section className="bg-fx-navy">
      <div className="page-container pb-[160px] pt-[50px] lg:pb-[190px] lg:pt-[60px]">
        <div className="grid gap-[40px] lg:grid-cols-2 lg:gap-[60px]">
          <div>
            <p className="fs-20 lh-26 text-white">Popular search terms</p>
            <div className="mt-[16px] flex flex-wrap gap-[10px]">
              {popularTerms.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => onPick(t)}
                  className="rounded-full border border-white/40 px-[16px] py-[7px] fs-14 text-white transition-colors hover:bg-white hover:text-fx-navy"
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="fs-20 lh-26 text-white">New to ICOLINK?</p>
            <p className={cn(fxCopyDark, "mt-[10px]")}>
              Not sure which internet package or CCTV setup fits your home or business? Compare
              speeds and monthly prices, or talk to our team about coverage in your area.
            </p>
            <ArrowLink to="/pricing" tone="white" className="mt-[16px]">
              See internet packages
            </ArrowLink>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────────────────────────────────────────────── page */

function HelpPage() {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const hash = useLocation({ select: (l) => l.hash.replace(/^#/, "") });
  const { q } = Route.useSearch();

  // A search from the navbar arrives as ?q=: run it in the card, as picking a
  // popular term does. Keyed on q, so a new search while already here re-runs.
  useEffect(() => {
    if (!q) return;
    setQuery(q);
    const id = requestAnimationFrame(() =>
      document.getElementById("help-search")?.scrollIntoView({ block: "start" }),
    );
    return () => cancelAnimationFrame(id);
  }, [q]);

  // A link to /help#<answer> opens that answer. The router has already
  // scrolled to it while it was shut, so scroll again once it has opened.
  useEffect(() => {
    if (!hash) return;
    if (helpAnswers.some((a) => a.id === hash)) {
      setOpen((o) => (o.includes(hash) ? o : [...o, hash]));
    }
    const id = requestAnimationFrame(() =>
      document.getElementById(hash)?.scrollIntoView({ block: "start" }),
    );
    return () => cancelAnimationFrame(id);
  }, [hash]);

  const pickTerm = (term: string) => {
    setQuery(term);
    document.getElementById("help-search")?.scrollIntoView({ behavior: "smooth" });
    inputRef.current?.focus({ preventScroll: true });
  };

  return (
    <>
      <Hero />
      {/* flow-root keeps the card's negative margin from dragging the grey up over the navy. */}
      <section className="flow-root bg-fx-bg">
        <div className="page-container pb-[50px] lg:pb-[70px]">
          <SearchCard query={query} setQuery={setQuery} inputRef={inputRef} />
          <div className="mt-[50px] grid gap-[40px] lg:mt-[70px] lg:grid-cols-2 lg:gap-[60px]">
            <ArrowedLinkList title="Frequently asked questions" links={faqLinks} />
            <ArrowedLinkList title="Getting started with ICOLINK" links={startLinks} />
          </div>
        </div>
      </section>
      <FaqCategoryTiles title="Search FAQs by category" />
      <Answers open={open} setOpen={setOpen} />
      <PopularTerms onPick={pickTerm} />
      <HowCanWeHelp />
      <div className="h-[60px] bg-white lg:h-[80px]" aria-hidden />
    </>
  );
}
