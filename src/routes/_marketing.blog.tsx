import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Calculator,
  Code2,
  GraduationCap,
  type LucideIcon,
  Megaphone,
  Newspaper,
  Package,
} from "lucide-react";
import { useMemo, useState } from "react";
import { SubscribeForm } from "@/components/app/marketing/Newsletter";
import {
  fxBlueGradient,
  fxCardTitle,
  fxCopy,
  fxCopyDark,
  fxPageH1,
  fxPageH2,
  Triangle,
} from "@/components/app/marketing/fx";
import { publicApi, type PublicBlogPost } from "@/lib/api";
import { shortDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_marketing/blog")({
  head: () => ({
    meta: [
      { title: "The ICOLINK Blog" },
      {
        name: "description",
        content:
          "Connectivity tips, local internet news and CCTV advice from Team ICOLINK — helping homes, businesses and communities across Kenya stay connected.",
      },
    ],
  }),
  component: BlogPage,
});

/*
 * Laid out after forex.com's "Compare trading accounts" page: a short centred
 * gradient hero, an "at a glance" heading over a
 * raised panel that sets the three newest posts in a topic side by side as a
 * comparison table, a gradient bar (here the newsletter), and a row of
 * shadowed tiles for everything else.
 */

const categoryIcon: Record<string, LucideIcon> = {
  "Connectivity tips": GraduationCap,
  "CCTV & security": Code2,
  "Internet basics": Calculator,
  "Community news": Package,
  "Company news": Megaphone,
};

type Post = {
  id: string;
  slug: string;
  title: string;
  body: string;
  category: string;
  date: string;
  minutes: number;
};

function readingMinutes(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

function toPost(post: PublicBlogPost): Post {
  return {
    id: post.id,
    slug: post.slug,
    title: post.title,
    body: post.excerpt ?? post.content.slice(0, 180),
    category: post.category,
    date: post.published_at ? shortDate(post.published_at) : "",
    minutes: readingMinutes(post.content),
  };
}

const pillCls =
  "inline-flex h-[44px] items-center justify-center rounded-full bg-fx-green px-[24px] fs-14 font-medium uppercase tracking-[0.03em] text-white transition-colors hover:bg-fx-green-hover";

function ArrowLink({
  slug,
  children,
  className,
}: {
  slug: string;
  children: string;
  className?: string;
}) {
  return (
    <Link
      to="/blog/$slug"
      params={{ slug }}
      className={cn(
        "inline-flex items-center gap-[8px] fs-14 font-medium uppercase tracking-[0.03em] text-fx-navy transition-opacity hover:opacity-70",
        className,
      )}
    >
      {children}
      <Triangle />
    </Link>
  );
}

/* ───────────────────────────────────────────────────────────────── hero */

function Hero() {
  return (
    <section style={{ background: fxBlueGradient }}>
      <div className="page-container">
        <div className="mx-auto max-w-[950px] py-[105px] text-center lg:py-[111px]">
          <h1 className={cn(fxPageH1, "text-white")}>The ICOLINK blog</h1>
          <p className="mx-auto mt-[20px] max-w-[640px] fs-18 leading-[1.4] text-white">
            Connectivity tips, local internet news and CCTV advice for homes, businesses and
            communities in Kenya. Pick a topic to see our latest posts side by side.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────── topic tabs and the comparison table */

/**
 * Topic tabs, set like the reference's divided tab headers: plain labels split
 * by hairlines, the chosen one underlined in navy. Scrolls sideways on phones.
 */
function TopicTabs({
  value,
  categories,
  onChange,
}: {
  value: string;
  categories: string[];
  onChange: (next: string) => void;
}) {
  return (
    <div className="-mx-[16px] mt-[24px] overflow-x-auto px-[16px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="flex w-max items-stretch">
        {(["All", ...categories] as string[]).map((c, i) => (
          <button
            key={c}
            type="button"
            onClick={() => onChange(c)}
            aria-pressed={value === c}
            className={cn(
              "whitespace-nowrap border-b-2 px-[20px] py-[10px] fs-16 transition-colors",
              i > 0 && "border-l border-l-[#b0b8ba]",
              value === c
                ? "border-b-fx-navy font-semibold text-fx-navy"
                : "border-b-transparent text-fx-navy/75 hover:text-fx-navy",
            )}
          >
            {c === "All" ? "All topics" : c}
          </button>
        ))}
      </div>
    </div>
  );
}

const rows: { label: string; value: (p: Post) => string }[] = [
  { label: "Summary", value: (p) => p.body },
  { label: "Topic", value: (p) => p.category },
  { label: "Published", value: (p) => p.date },
  { label: "Reading time", value: (p) => `${p.minutes} min read` },
];

function PostIcon({ category }: { category: string }) {
  const Icon = categoryIcon[category] ?? Newspaper;
  return (
    <span className="mx-auto grid size-[50px] place-items-center rounded-full bg-fx-bg text-fx-blue">
      <Icon className="size-[24px]" strokeWidth={1.8} aria-hidden />
    </span>
  );
}

/**
 * The reference's comparison table: one column per post, a row per attribute,
 * and the actions along the bottom. From lg it is a real table; below that
 * each post becomes its own stacked card, as the reference swaps in a second
 * table for phones.
 */
function Comparison({ featured, onTopic }: { featured: Post[]; onTopic: (c: string) => void }) {
  const cell = "border-t border-fx-line px-[20px] py-[18px] align-top";
  return (
    <>
      <table className="hidden w-full table-fixed border-collapse lg:table">
        <caption className="sr-only">The newest posts compared</caption>
        <thead>
          <tr>
            <th className="w-[200px]" aria-hidden />
            {featured.map((p) => (
              <th key={p.id} scope="col" className="px-[20px] pb-[24px] text-center align-top">
                <PostIcon category={p.category} />
                <h3 className={cn(fxCardTitle, "mt-[14px] text-fx-navy")}>{p.title}</h3>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label}>
              <th scope="row" className={cn(cell, "text-left fs-16 font-medium text-fx-navy")}>
                {r.label}
              </th>
              {featured.map((p) => (
                <td
                  key={p.id}
                  className={cn(
                    cell,
                    "text-center text-black",
                    r.label === "Summary" ? "fs-14 lh-20" : "fs-16 lh-22",
                  )}
                >
                  {r.value(p)}
                </td>
              ))}
            </tr>
          ))}
          <tr>
            <td className={cell} />
            {featured.map((p) => (
              <td key={p.id} className={cn(cell, "text-center")}>
                <Link to="/blog/$slug" params={{ slug: p.slug }} className={pillCls}>
                  Read the post
                </Link>
                <button
                  type="button"
                  onClick={() => onTopic(p.category)}
                  className="mt-[12px] block w-full fs-14 text-fx-blue hover:underline"
                >
                  Or see all in {p.category}
                </button>
              </td>
            ))}
          </tr>
        </tbody>
      </table>

      <div className="space-y-[30px] lg:hidden">
        {featured.map((p) => (
          <article key={p.id} className="text-center">
            <PostIcon category={p.category} />
            <h3 className={cn(fxCardTitle, "mt-[14px] text-fx-navy")}>{p.title}</h3>
            <dl className="mt-[16px] text-left">
              {rows.map((r) => (
                <div key={r.label} className="border-t border-fx-line py-[12px]">
                  <dt className="fs-14 font-medium text-fx-navy">{r.label}</dt>
                  <dd className="mt-[4px] fs-15 lh-21 text-black">{r.value(p)}</dd>
                </div>
              ))}
            </dl>
            <Link to="/blog/$slug" params={{ slug: p.slug }} className={cn(pillCls, "mt-[8px]")}>
              Read the post
            </Link>
          </article>
        ))}
      </div>
    </>
  );
}

/* ────────────────────────────────────────────────────── the page itself */

function BlogPage() {
  const [category, setCategory] = useState("All");
  const query = useQuery({
    queryKey: ["public", "blog-posts"],
    queryFn: () => publicApi.blogPosts({ per_page: 50 }),
  });

  const posts = useMemo(() => (query.data?.data ?? []).map(toPost), [query.data]);
  const categories = useMemo(
    () => Array.from(new Set(posts.map((p) => p.category))).filter(Boolean),
    [posts],
  );
  const visible = useMemo(
    () => (category === "All" ? posts : posts.filter((p) => p.category === category)),
    [category, posts],
  );
  const featured = visible.slice(0, 3);
  const rest = visible.slice(3);

  return (
    <>
      <Hero />

      <section className="bg-white">
        <div className="page-container pb-[40px] pt-[50px] lg:pb-[60px]">
          <h2 className={cn(fxPageH2, "text-fx-navy")}>Latest posts at a glance</h2>
          <TopicTabs value={category} categories={categories} onChange={setCategory} />
          <div className="mt-[30px] rounded-[10px] bg-white px-[20px] py-[30px] shadow-[0_0_10px_0_rgb(0_0_0/0.14)] sm:px-[30px] lg:py-[50px]">
            {query.isLoading ? (
              <p className={cn(fxCopy, "py-[40px] text-center")}>Loading posts?</p>
            ) : query.error ? (
              <div className="py-[40px] text-center">
                <p className={cn(fxCopy)}>Couldn&apos;t load blog posts.</p>
                <button
                  type="button"
                  onClick={() => void query.refetch()}
                  className="mt-[12px] fs-14 font-medium uppercase tracking-[0.03em] text-fx-blue hover:underline"
                >
                  Try again
                </button>
              </div>
            ) : featured.length ? (
              <Comparison featured={featured} onTopic={setCategory} />
            ) : (
              <p className={cn(fxCopy, "py-[40px] text-center")}>No posts in this topic yet.</p>
            )}
          </div>
        </div>
      </section>

      {/* The reference's "still not sure?" bar, carrying the newsletter. */}
      <section className="bg-white">
        <div className="page-container pb-[40px] lg:pb-[60px]">
          <div
            className="flex flex-col items-center gap-[24px] rounded-[10px] px-[20px] py-[30px] text-white sm:px-[30px] lg:flex-row lg:justify-between"
            style={{ background: fxBlueGradient }}
          >
            <div className="text-center lg:text-left">
              <p className="fs-24 lh-30">Get new posts in your inbox</p>
              <p className={cn(fxCopyDark, "mt-[10px]")}>
                One email when we publish internet and CCTV tips, and nothing else.
              </p>
            </div>
            <SubscribeForm dark className="w-full lg:max-w-[460px]" />
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="page-container pb-[60px] lg:pb-[90px]">
          <h2 className={cn(fxPageH2, "text-fx-navy")}>More from the blog</h2>
          {rest.length ? (
          <div className="mt-[30px] grid gap-[20px] sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((p) => {
              const Icon = categoryIcon[p.category] ?? Newspaper;
              return (
                <article
                  key={p.id}
                  className="flex flex-col rounded-[10px] bg-white px-[30px] py-[40px] shadow-[0_0_10px_0_rgb(0_0_0/0.14)]"
                >
                  <Icon className="size-[40px] text-fx-blue" strokeWidth={1.5} aria-hidden />
                  <p className="mt-[20px] fs-12 uppercase tracking-[0.04em] text-black/60">
                    {p.category} · {p.date}
                  </p>
                  <h3 className={cn(fxCardTitle, "mt-[8px] text-fx-navy")}>{p.title}</h3>
                  <p className={cn(fxCopy, "mt-[10px] flex-1")}>{p.body}</p>
                  <ArrowLink slug={p.slug} className="mt-[20px]">
                    Read the post
                  </ArrowLink>
                </article>
              );
            })}
          </div>
          ) : (
            <p className={cn(fxCopy, "mt-[20px]")}>
              {query.isLoading ? "Loading posts?" : "There are no more posts to show yet."}
            </p>
          )}
        </div>
      </section>
    </>
  );
}
