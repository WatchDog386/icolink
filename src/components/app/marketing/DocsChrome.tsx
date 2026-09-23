import { Link, useLocation } from "@tanstack/react-router";
import { ArrowRight, Search } from "lucide-react";
import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Chrome shared by /docs and /docs/api.
 *
 * The masthead lives in the `docs` layout route so the Docs|API switcher and
 * the search box survive navigation between the two tabs. Each page supplies
 * its own sidebar — the two navs have nothing in common — and reads the query
 * through this context rather than lifting state into the router.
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
    <div className="sticky top-20 z-40 border-b border-gray-900/[0.07] bg-white/95 backdrop-blur">
      <div className="page-container flex h-16 items-center gap-3 sm:gap-4">
        <span className="hidden shrink-0 text-sm font-bold text-gray-900 lg:block">
          Documentation
        </span>

        <div className="flex shrink-0 items-center gap-1 rounded-full bg-gray-900/[0.05] p-1">
          {[
            { to: "/docs" as const, label: "Docs", active: !onApi },
            { to: "/docs/api" as const, label: "API", active: onApi },
          ].map((t) => (
            <Link
              key={t.label}
              to={t.to}
              className={cn(
                "rounded-full px-4 py-1.5 text-sm font-bold transition-colors",
                t.active
                  ? "bg-white text-gray-900 shadow-card"
                  : "text-gray-500 hover:text-gray-900",
              )}
            >
              {t.label}
            </Link>
          ))}
        </div>

        <label className="relative ml-auto hidden min-w-0 flex-1 items-center md:flex lg:max-w-sm">
          <Search className="pointer-events-none absolute left-3 size-4 text-gray-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search the docs"
            aria-label="Search the documentation"
            className="h-10 w-full rounded-lg bg-gray-900/[0.04] pl-9 pr-3 text-sm text-gray-900 outline-none ring-1 ring-transparent transition placeholder:text-gray-400 focus:bg-white focus:ring-2 focus:ring-brand/40"
          />
        </label>

        <Link
          to="/register"
          className="ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full bg-brand px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-brand-hover md:ml-0"
        >
          Get sandbox keys <ArrowRight className="size-3" />
        </Link>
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
        <p className="text-sm text-gray-500">No match for &ldquo;{q}&rdquo;.</p>
      ) : (
        filtered.map((g) => (
          <div key={g.group} className="mb-7">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-gray-400">
              {g.group}
            </p>
            <ul className="mt-3 space-y-0.5">
              {g.items.map((it) => (
                <li key={it.label}>
                  <a
                    href={it.href}
                    className="block rounded-lg border-l-2 border-transparent px-3 py-1.5 text-sm text-gray-600 transition-colors hover:border-brand hover:bg-mist hover:text-brand-ink"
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
    <section
      id={id}
      className="scroll-mt-40 border-t border-gray-100 py-12 first:border-0 first:pt-0"
    >
      <h2 className="display text-2xl text-gray-900 sm:text-3xl">{title}</h2>
      {lead ? (
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-gray-600">{lead}</p>
      ) : null}
      <div className="mt-6 space-y-4 text-base leading-relaxed text-gray-600">{children}</div>
    </section>
  );
}

export function SubHeading({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <h3 id={id} className="scroll-mt-40 pt-4 text-lg font-bold text-gray-900">
      {children}
    </h3>
  );
}

export function Mono({ children }: { children: ReactNode }) {
  return (
    <code className="rounded bg-gray-900/[0.06] px-1.5 py-0.5 font-mono text-[0.9em] text-gray-800">
      {children}
    </code>
  );
}

/** The "Before you begin!" note the reference puts above each walkthrough. */
export function Callout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-xl bg-brand/[0.07] p-5 ring-1 ring-brand/20">
      <p className="text-sm font-bold text-brand-ink">{title}</p>
      <div className="mt-1.5 text-sm leading-relaxed text-gray-600">{children}</div>
    </div>
  );
}

/**
 * Language-tabbed code block. `method`/`endpoint` render the request line the
 * reference shows above each sample.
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
    <div className="overflow-hidden rounded-xl bg-ink-code ring-1 ring-white/10">
      {endpoint ? (
        <div className="flex items-center gap-2.5 border-b border-white/[0.07] px-4 py-3">
          {method ? (
            <span className="rounded bg-brand/20 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wide text-brand-soft">
              {method}
            </span>
          ) : null}
          <span className="truncate font-mono text-xs text-white/60">{endpoint}</span>
        </div>
      ) : null}
      <div className="flex items-center gap-1 border-b border-white/[0.07] px-3 py-2">
        {langs.map((l) => (
          <button
            key={l}
            onClick={() => setLang(l)}
            className={cn(
              "rounded-md px-3 py-1.5 font-mono text-xs font-medium transition-colors",
              lang === l ? "bg-white/10 text-white" : "text-white/45 hover:text-white/80",
            )}
          >
            {l}
          </button>
        ))}
      </div>
      <pre className="overflow-x-auto p-5 font-mono text-[12.5px] leading-relaxed text-gray-300">
        {source}
      </pre>
    </div>
  );
}
