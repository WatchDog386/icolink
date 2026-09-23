import { createFileRoute } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";
import { SubscribeForm } from "@/components/app/marketing/Newsletter";
import { CtaBand, Section } from "@/components/app/marketing/ui";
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

const CATEGORIES = [
  "Product updates",
  "Engineering & design",
  "Payments 101",
  "Operations & finance",
  "Company news",
] as const;

type Category = (typeof CATEGORIES)[number];

type Post = { title: string; body: string; category: Category; date: string };

const posts: Post[] = [
  {
    title: "Why STK push fails, and how we got success rates above 92%",
    body: "A breakdown of every failure mode in the M-Pesa STK flow — timeouts, wrong PINs, closed prompts, carrier drops — and the routing and retry strategy we built to handle each one.",
    category: "Engineering & design",
    date: "Sep 12, 2026",
  },
  {
    title: "Introducing instant payouts to Paybill and Till numbers",
    body: "You can now pay suppliers straight to a Paybill or Till from the dashboard or the API, with the same flat banded fee and the same settlement guarantees as wallet payouts.",
    category: "Product updates",
    date: "Aug 28, 2026",
  },
  {
    title: "A merchant's guide to T+1 settlement in Kenya",
    body: "What actually happens to your money between the customer tapping approve and the funds landing in your account, and why the day of the week matters more than the hour.",
    category: "Payments 101",
    date: "Aug 14, 2026",
  },
  {
    title: "Idempotency keys, explained with a KES 5,000 example",
    body: "A timeout is not a failure. We walk through a double-charge scenario end to end and show how one header turns a retry from a liability into a no-op.",
    category: "Engineering & design",
    date: "Jul 30, 2026",
  },
  {
    title: "The new TrioPay dashboard, rebuilt around reconciliation",
    body: "A behind-the-scenes look at why we rebuilt the dashboard from scratch, the decisions we made about density and defaults, and what we learned watching finance teams use it.",
    category: "Product updates",
    date: "Jul 09, 2026",
  },
  {
    title: "What finance teams actually need from a payments dashboard",
    body: "We sat with twelve finance leads across retail, logistics and education. Almost none of them wanted another chart — they wanted the ledger to agree with the bank.",
    category: "Operations & finance",
    date: "Jun 25, 2026",
  },
  {
    title: "How we migrated the ledger with zero downtime",
    body: "Moving eleven production databases without dropping a payment: staging dry runs, replication checks and a controlled blue-green cutover that nobody noticed.",
    category: "Engineering & design",
    date: "Jun 06, 2026",
  },
  {
    title: "TrioPay is now live for Kenyan businesses",
    body: "After a year in private beta with a few dozen merchants, collections and payouts are open to every registered business in Kenya.",
    category: "Company news",
    date: "May 21, 2026",
  },
  {
    title: "Reading your settlement report without a spreadsheet",
    body: "Every line in a settlement batch, what it means, and how to tie it back to the transactions that produced it.",
    category: "Operations & finance",
    date: "May 02, 2026",
  },
];

const PER_PAGE = 5;

function BlogPage() {
  const [category, setCategory] = useState<Category | "All">("All");
  const [page, setPage] = useState(0);

  const filtered = useMemo(
    () => (category === "All" ? posts : posts.filter((p) => p.category === category)),
    [category],
  );

  const pageCount = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const current = Math.min(page, pageCount - 1);
  const visible = filtered.slice(current * PER_PAGE, current * PER_PAGE + PER_PAGE);

  const pick = (c: Category | "All") => {
    setCategory(c);
    setPage(0);
  };

  return (
    <>
      <section className="bg-white">
        <div className="page-container pb-10 pt-16 lg:pt-20">
          <h1 className="display max-w-3xl text-4xl text-gray-900 sm:text-5xl">The TrioPay Blog</h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-gray-600">
            Updates and announcements from Team TrioPay.
          </p>
          <SubscribeForm className="mt-8" />
        </div>
      </section>

      <Section innerClassName="pt-4 lg:pt-6">
        <div className="flex flex-wrap gap-2">
          {(["All", ...CATEGORIES] as const).map((c) => (
            <button
              key={c}
              onClick={() => pick(c)}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-bold transition-colors",
                category === c
                  ? "bg-ink text-white"
                  : "bg-gray-900/[0.05] text-gray-600 hover:bg-gray-900/[0.09] hover:text-gray-900",
              )}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="mt-10 divide-y divide-gray-100 border-t border-gray-100">
          {visible.map((post, idx) => (
            <article key={post.title}>
              <a href="#" className="group block py-8">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand-ink">
                  {post.category} <span className="text-gray-300">·</span>{" "}
                  <span className="text-gray-400">{post.date}</span>
                </p>
                <h2 className="display-tight mt-3 max-w-3xl text-2xl text-gray-900 group-hover:text-brand-ink sm:text-3xl">
                  {post.title}
                </h2>
                <p className="mt-3 max-w-2xl text-base leading-relaxed text-gray-600">
                  {post.body}
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-brand-ink">
                  Read the post <ChevronRight className="size-4" />
                </span>
              </a>

              {/* The reference drops a second capture partway down the list,
                  where a reader has proved they are interested. */}
              {idx === 2 && current === 0 ? (
                <div className="mb-8 rounded-2xl bg-mist p-8">
                  <p className="display-tight text-xl text-gray-900">Get more stories like this</p>
                  <p className="mt-2 max-w-md text-sm leading-relaxed text-gray-600">
                    Original writing about running an online business in Kenya, in your inbox.
                  </p>
                  <SubscribeForm className="mt-6" />
                </div>
              ) : null}
            </article>
          ))}
        </div>

        {pageCount > 1 ? (
          <div className="mt-10 flex items-center gap-3">
            <button
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={current === 0}
              className="rounded-full px-5 py-2.5 text-sm font-bold text-gray-900 ring-1 ring-gray-900/12 transition-colors hover:bg-gray-900/[0.04] disabled:pointer-events-none disabled:opacity-40"
            >
              Previous
            </button>
            <span className="numeric text-sm text-gray-500">
              Page {current + 1} of {pageCount}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
              disabled={current >= pageCount - 1}
              className="rounded-full px-5 py-2.5 text-sm font-bold text-gray-900 ring-1 ring-gray-900/12 transition-colors hover:bg-gray-900/[0.04] disabled:pointer-events-none disabled:opacity-40"
            >
              Next
            </button>
          </div>
        ) : null}
      </Section>

      <CtaBand
        title="Start free in sandbox"
        lead="Read enough? Take a payment in the next thirty minutes."
        secondary={{ to: "/docs", label: "Read the docs" }}
      />
    </>
  );
}
