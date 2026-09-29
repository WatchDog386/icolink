import { createFileRoute } from "@tanstack/react-router";
import {
  Calculator,
  Code2,
  GraduationCap,
  type LucideIcon,
  Megaphone,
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
import { HeroTabs } from "@/components/app/marketing/HeroTabs";
import { learnMenu, menuTiles } from "@/components/app/marketing/siteNav";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_marketing/blog")({
  head: () => ({
    meta: [
      { title: "The TrioPay Blog" },
      {
        name: "description",
        content:
          "Updates and announcements from Team TrioPay — product news, engineering write-ups and lessons on running an online business in Kenya.",
      },
    ],
  }),
  component: BlogPage,
});

/*
 * Laid out after forex.com's "Compare trading accounts" page: a short centred
 * gradient hero with the Learn menu as tiles, an "at a glance" heading over a
 * raised panel that sets the three newest posts in a topic side by side as a
 * comparison table, a gradient bar (here the newsletter), and a row of
 * shadowed tiles for everything else.
 */

const CATEGORIES = [
  "Product updates",
  "Engineering & design",
  "Payments 101",
  "Operations & finance",
  "Company news",
] as const;

type Category = (typeof CATEGORIES)[number];

const categoryIcon: Record<Category, LucideIcon> = {
  "Product updates": Package,
  "Engineering & design": Code2,
  "Payments 101": GraduationCap,
  "Operations & finance": Calculator,
  "Company news": Megaphone,
};

type Post = { title: string; body: string; category: Category; date: string; minutes: number };

/** Newest first; the comparison and the tiles both keep this order. */
const posts: Post[] = [
  {
    title: "Why STK push fails, and how we got success rates above 92%",
    body: "A breakdown of every failure mode in the M-Pesa STK flow — timeouts, wrong PINs, closed prompts, carrier drops — and the routing and retry strategy we built to handle each one.",
    category: "Engineering & design",
    date: "Sep 12, 2026",
    minutes: 11,
  },
  {
    title: "Introducing instant payouts to Paybill and Till numbers",
    body: "You can now pay suppliers straight to a Paybill or Till from the dashboard or the API, with the same flat banded fee and the same settlement guarantees as wallet payouts.",
    category: "Product updates",
    date: "Aug 28, 2026",
    minutes: 4,
  },
  {
    title: "A merchant's guide to T+1 settlement in Kenya",
    body: "What actually happens to your money between the customer tapping approve and the funds landing in your account, and why the day of the week matters more than the hour.",
    category: "Payments 101",
    date: "Aug 14, 2026",
    minutes: 8,
  },
  {
    title: "Idempotency keys, explained with a KES 5,000 example",
    body: "A timeout is not a failure. We walk through a double-charge scenario end to end and show how one header turns a retry from a liability into a no-op.",
    category: "Engineering & design",
    date: "Jul 30, 2026",
    minutes: 7,
  },
  {
    title: "The new TrioPay dashboard, rebuilt around reconciliation",
    body: "A behind-the-scenes look at why we rebuilt the dashboard from scratch, the decisions we made about density and defaults, and what we learned watching finance teams use it.",
    category: "Product updates",
    date: "Jul 09, 2026",
    minutes: 6,
  },
  {
    title: "What finance teams actually need from a payments dashboard",
    body: "We sat with twelve finance leads across retail, logistics and education. Almost none of them wanted another chart — they wanted the ledger to agree with the bank.",
    category: "Operations & finance",
    date: "Jun 25, 2026",
    minutes: 9,
  },
  {
    title: "How we migrated the ledger with zero downtime",
    body: "Moving eleven production databases without dropping a payment: staging dry runs, replication checks and a controlled blue-green cutover that nobody noticed.",
    category: "Engineering & design",
    date: "Jun 06, 2026",
    minutes: 12,
  },
  {
    title: "TrioPay is now live for Kenyan businesses",
    body: "After a year in private beta with a few dozen merchants, collections and payouts are open to every registered business in Kenya.",
    category: "Company news",
    date: "May 21, 2026",
    minutes: 3,
  },
  {
    title: "Reading your settlement report without a spreadsheet",
    body: "Every line in a settlement batch, what it means, and how to tie it back to the transactions that produced it.",
    category: "Operations & finance",
    date: "May 02, 2026",
    minutes: 5,
  },
];

/** Posts have no pages of their own yet, so their links stay on this one. */
const POST_HREF = "#";

const pillCls =
  "inline-flex h-[44px] items-center justify-center rounded-full bg-fx-green px-[24px] text-[14px] font-medium uppercase tracking-[0.03em] text-white transition-colors hover:bg-fx-green-hover";

function ArrowAnchor({ children, className }: { children: string; className?: string }) {
  return (
    <a
      href={POST_HREF}
      className={cn(
        "inline-flex items-center gap-[8px] text-[14px] font-medium uppercase tracking-[0.03em] text-fx-navy transition-opacity hover:opacity-70",
        className,
      )}
    >
      {children}
      <Triangle />
    </a>
  );
}

/* ───────────────────────────────────────────────────────────────── hero */

function Hero() {
  return (
    <section style={{ background: fxBlueGradient }}>
      <div className="page-container">
        <HeroTabs label="Learn" tabs={menuTiles(learnMenu, "/blog")} centered />
        <div className="mx-auto max-w-[950px] pb-[50px] pt-[40px] text-center lg:pb-[70px] lg:pt-[50px]">
          <h1 className={cn(fxPageH1, "text-white")}>The TrioPay blog</h1>
          <p className="mx-auto mt-[20px] max-w-[640px] text-[18px] leading-[1.4] text-white">
            Product news, engineering write-ups and lessons on running an online business in Kenya.
            Pick a topic to see our latest posts side by side.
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
  onChange,
}: {
  value: Category | "All";
  onChange: (next: Category | "All") => void;
}) {
  return (
    <div className="-mx-[16px] mt-[24px] overflow-x-auto px-[16px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="flex w-max items-stretch">
        {(["All", ...CATEGORIES] as const).map((c, i) => (
          <button
            key={c}
            type="button"
            onClick={() => onChange(c)}
            aria-pressed={value === c}
            className={cn(
              "whitespace-nowrap border-b-2 px-[20px] py-[10px] text-[16px] transition-colors",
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

function PostIcon({ category }: { category: Category }) {
  const Icon = categoryIcon[category];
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
function Comparison({ featured, onTopic }: { featured: Post[]; onTopic: (c: Category) => void }) {
  const cell = "border-t border-fx-line px-[20px] py-[18px] align-top";
  return (
    <>
      <table className="hidden w-full table-fixed border-collapse lg:table">
        <caption className="sr-only">The newest posts compared</caption>
        <thead>
          <tr>
            <th className="w-[200px]" aria-hidden />
            {featured.map((p) => (
              <th key={p.title} scope="col" className="px-[20px] pb-[24px] text-center align-top">
                <PostIcon category={p.category} />
                <h3 className={cn(fxCardTitle, "mt-[14px] text-fx-navy")}>{p.title}</h3>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label}>
              <th
                scope="row"
                className={cn(cell, "text-left text-[16px] font-medium text-fx-navy")}
              >
                {r.label}
              </th>
              {featured.map((p) => (
                <td
                  key={p.title}
                  className={cn(
                    cell,
                    "text-center text-black",
                    r.label === "Summary"
                      ? "text-[14px] leading-[20px]"
                      : "text-[16px] leading-[22px]",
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
              <td key={p.title} className={cn(cell, "text-center")}>
                <a href={POST_HREF} className={pillCls}>
                  Read the post
                </a>
                <button
                  type="button"
                  onClick={() => onTopic(p.category)}
                  className="mt-[12px] block w-full text-[14px] text-fx-blue hover:underline"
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
          <article key={p.title} className="text-center">
            <PostIcon category={p.category} />
            <h3 className={cn(fxCardTitle, "mt-[14px] text-fx-navy")}>{p.title}</h3>
            <dl className="mt-[16px] text-left">
              {rows.map((r) => (
                <div key={r.label} className="border-t border-fx-line py-[12px]">
                  <dt className="text-[14px] font-medium text-fx-navy">{r.label}</dt>
                  <dd className="mt-[4px] text-[15px] leading-[21px] text-black">{r.value(p)}</dd>
                </div>
              ))}
            </dl>
            <a href={POST_HREF} className={cn(pillCls, "mt-[8px]")}>
              Read the post
            </a>
          </article>
        ))}
      </div>
    </>
  );
}

/* ────────────────────────────────────────────────────── the page itself */

function BlogPage() {
  const [category, setCategory] = useState<Category | "All">("All");

  const featured = useMemo(
    () => (category === "All" ? posts : posts.filter((p) => p.category === category)).slice(0, 3),
    [category],
  );
  const rest = useMemo(() => posts.filter((p) => !featured.includes(p)), [featured]);

  return (
    <>
      <Hero />

      <section className="bg-white">
        <div className="page-container pb-[40px] pt-[50px] lg:pb-[60px]">
          <h2 className={cn(fxPageH2, "text-fx-navy")}>Latest posts at a glance</h2>
          <TopicTabs value={category} onChange={setCategory} />
          <div className="mt-[30px] rounded-[10px] bg-white px-[20px] py-[30px] shadow-[0_0_10px_0_rgb(0_0_0/0.14)] sm:px-[30px] lg:py-[50px]">
            <Comparison featured={featured} onTopic={setCategory} />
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
              <p className="text-[24px] leading-[30px]">Get new posts in your inbox</p>
              <p className={cn(fxCopyDark, "mt-[10px]")}>
                One email when we publish, and nothing else.
              </p>
            </div>
            <SubscribeForm dark className="w-full lg:max-w-[460px]" />
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="page-container pb-[60px] lg:pb-[90px]">
          <h2 className={cn(fxPageH2, "text-fx-navy")}>More from the blog</h2>
          <div className="mt-[30px] grid gap-[20px] sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((p) => {
              const Icon = categoryIcon[p.category];
              return (
                <article
                  key={p.title}
                  className="flex flex-col rounded-[10px] bg-white px-[30px] py-[40px] shadow-[0_0_10px_0_rgb(0_0_0/0.14)]"
                >
                  <Icon className="size-[40px] text-fx-blue" strokeWidth={1.5} aria-hidden />
                  <p className="mt-[20px] text-[12px] uppercase tracking-[0.04em] text-black/60">
                    {p.category} · {p.date}
                  </p>
                  <h3 className={cn(fxCardTitle, "mt-[8px] text-fx-navy")}>{p.title}</h3>
                  <p className={cn(fxCopy, "mt-[10px] flex-1")}>{p.body}</p>
                  <ArrowAnchor className="mt-[20px]">Read the post</ArrowAnchor>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
