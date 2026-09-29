import { Link, useLocation } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { fxCardTitle, fxCopy, fxPageH3, GreenPill } from "@/components/app/marketing/fx";
import { cn } from "@/lib/utils";

/**
 * Chrome shared by /docs and /docs/api.
 *
 * The masthead lives in the `docs` layout route so the Docs|API switcher and
 * the search box survive navigation between the two tabs. Each page supplies
 * its own sidebar — the two navs have nothing in common — and reads the query
 * through this context rather than lifting state into the router.
 *
 * Styled like the rest of the marketing site (after forex.com): regular-weight
 * navy headings on the shared scale, black 16/22 copy, navy outlines, the
 * green action pill, and grey hairlines.
 */
const DocsSearch = createContext<{ query: string; setQuery: (v: string) => void }>({
  query: "",
  setQuery: () => {},
});

export function DocsChromeProvider({ children }: { children: ReactNode }) {
  const [query, setQuery] = useState("");
  return <DocsSearch.Provider value={{ query, setQuery }}>{children}</DocsSearch.Provider>;
}

export function DocsMasthead() {
  const { query, setQuery } = useContext(DocsSearch);
  const { pathname } = useLocation();
  const onApi = pathname.replace(/\/+$/, "").endsWith("/api");

  return (
    /* Sits directly under the 80px site header, which is itself sticky. */
    <div className="sticky top-20 z-40 bg-white/95 backdrop-blur">
      <div className="page-container flex h-16 items-center gap-3 sm:gap-4">
        <span className="hidden shrink-0 text-[16px] font-medium text-fx-navy lg:block">
          Documentation
        </span>

        {/* Docs | API, as a navy-outlined segmented switch. */}
        <div className="flex shrink-0 items-center rounded-full border-2 border-fx-navy p-[3px]">
          {[
            { to: "/docs" as const, label: "Docs", active: !onApi },
            { to: "/docs/api" as const, label: "API", active: onApi },
          ].map((t) => (
            <Link
              key={t.label}
              to={t.to}
              aria-current={t.active ? "page" : undefined}
              className={cn(
                "rounded-full px-[16px] py-[5px] text-[13px] font-medium uppercase tracking-[0.03em] transition-colors",
                t.active ? "bg-fx-navy text-white" : "text-fx-navy hover:bg-fx-navy/[0.06]",
              )}
            >
              {t.label}
            </Link>
          ))}
        </div>

        <label className="relative ml-auto hidden min-w-0 flex-1 items-center md:flex lg:max-w-sm">
          <Search className="pointer-events-none absolute left-[14px] size-4 text-fx-navy/60" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search the docs"
            aria-label="Search the documentation"
            className="h-[40px] w-full rounded-full border-2 border-fx-navy/20 bg-white pl-[40px] pr-[14px] text-[14px] text-black outline-none transition-colors placeholder:text-black/40 focus:border-fx-navy"
          />
        </label>

        <GreenPill to="/register" className="ml-auto h-[38px] px-[18px] text-[12px] md:ml-0">
          Get sandbox keys
        </GreenPill>
      </div>
    </div>
  );
}

export type DocsNavGroup = { group: string; items: { label: string; href: string }[] };

/** Grouped anchor nav. Filters live against the masthead's search box. */
export function DocsSidebar({ groups, label }: { groups: DocsNavGroup[]; label: string }) {
  const { query } = useContext(DocsSearch);
  const q = query.trim().toLowerCase();

  const filtered = useMemo(() => {
    if (!q) return groups;
    return groups
      .map((g) => ({ ...g, items: g.items.filter((i) => i.label.toLowerCase().includes(q)) }))
      .filter((g) => g.items.length > 0);
  }, [groups, q]);

  return (
    <nav
      aria-label={label}
      className="lg:sticky lg:top-40 lg:max-h-[calc(100vh-11rem)] lg:self-start lg:overflow-y-auto lg:pr-2"
    >
      {filtered.length === 0 ? (
        <p className="text-[14px] text-black/60">No match for &ldquo;{q}&rdquo;.</p>
      ) : (
        filtered.map((g) => (
          <div key={g.group} className="mb-[28px]">
            <p className="text-[13px] font-semibold uppercase tracking-[0.04em] text-fx-navy">
              {g.group}
            </p>
            <ul className="mt-[10px] space-y-[2px]">
              {g.items.map((it) => (
                <li key={it.label}>
                  <a
                    href={it.href}
                    className="-mx-[12px] block rounded-[4px] px-[12px] py-[6px] text-[15px] text-black/70 transition-colors hover:bg-fx-bg hover:text-fx-navy"
                  >
                    {it.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))
      )}
    </nav>
  );
}

export function DocsPane({ sidebar, children }: { sidebar: ReactNode; children: ReactNode }) {
  return (
    <div className="bg-white">
      <div className="page-container grid gap-10 py-14 lg:grid-cols-[240px_1fr] lg:gap-16">
        {sidebar}
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
}

export function DocsSection({
  id,
  title,
  lead,
  children,
}: {
  id: string;
  title: string;
  lead?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-40 py-[48px] first:pt-0">
      <h2 className={cn(fxPageH3, "text-fx-navy")}>{title}</h2>
      {lead ? <p className={cn(fxCopy, "mt-[12px] max-w-2xl")}>{lead}</p> : null}
      <div className={cn(fxCopy, "mt-[24px] space-y-[16px]")}>{children}</div>
    </section>
  );
}

export function SubHeading({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <h3 id={id} className={cn(fxCardTitle, "scroll-mt-40 pt-[16px] text-fx-navy")}>
      {children}
    </h3>
  );
}

export function Mono({ children }: { children: ReactNode }) {
  return (
    <code className="rounded-[4px] bg-fx-bg px-[6px] py-[2px] font-mono text-[0.88em] text-fx-navy ring-1 ring-fx-line">
      {children}
    </code>
  );
}

/** The "Before you begin!" note the reference puts above each walkthrough. */
export function Callout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-[10px] bg-fx-bg px-[20px] py-[18px]">
      <p className="text-[16px] font-medium text-fx-navy">{title}</p>
      <div className="mt-[6px] text-[15px] leading-[22px] text-black">{children}</div>
    </div>
  );
}

/**
 * Language-tabbed code block. `method`/`endpoint` render the request line the
 * reference shows above each sample. Same dark window as the code samples on
 * the Developers page.
 */
export function CodePanel({
  method,
  endpoint,
  samples,
}: {
  method?: string;
  endpoint?: string;
  samples: Record<string, string>;
}) {
  const langs = Object.keys(samples);
  const [lang, setLang] = useState<string>(langs[0] ?? "");
  const source = samples[lang] ?? "";

  return (
    <div className="overflow-hidden rounded-[10px] bg-ink-code shadow-[0_0_10px_0_rgb(0_0_0/0.14)] ring-1 ring-white/10">
      {endpoint ? (
        <div className="flex items-center gap-2.5 border-b border-white/[0.07] px-4 py-3">
          {method ? (
            <span className="rounded-[4px] bg-fx-green px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wide text-white">
              {method}
            </span>
          ) : null}
          <span className="truncate font-mono text-xs text-white/70">{endpoint}</span>
        </div>
      ) : null}
      <div className="flex items-center gap-1 border-b border-white/[0.07] px-3 py-2">
        {langs.map((l) => (
          <button
            key={l}
            type="button"
            onClick={() => setLang(l)}
            aria-pressed={lang === l}
            className={cn(
              "rounded-[4px] px-3 py-1.5 font-mono text-xs font-medium transition-colors",
              lang === l ? "bg-white text-fx-navy" : "text-white/55 hover:text-white",
            )}
          >
            {l}
          </button>
        ))}
      </div>
      <pre className="overflow-x-auto p-5 font-mono text-[12.5px] leading-relaxed text-gray-200">
        {source}
      </pre>
    </div>
  );
}
