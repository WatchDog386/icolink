import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import {
  ArrowLink,
  fxCopy,
  fxCopyDark,
  fxPageH1,
  GreenPill,
  OutlinePill,
} from "@/components/app/marketing/fx";
import { HeroTabs } from "@/components/app/marketing/HeroTabs";
import { learnMenu, menuTiles } from "@/components/app/marketing/siteNav";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_marketing/guides")({
  head: () => ({
    meta: [
      { title: "TrioPay Guides" },
      {
        name: "description",
        content:
          "Big ideas in payments, explained in plain English — how money actually moves in Kenya, what chargebacks cost you, and how to sell over WhatsApp.",
      },
    ],
  }),
  component: GuidesPage,
});

/*
 * Laid out after forex.com's "Awards" page: a navy hero whose copy holds the
 * left half, with the Learn menu as tiles and a breadcrumb above the title;
 * then an article layout, a three-quarter body (an intro and a striped table,
 * here the guides) beside a sidebar of two stacked image CTA cards.
 */

type Guide = {
  title: string;
  body: string;
  format: string;
  length: string;
  comingSoon?: boolean;
};

const guides: Guide[] = [
  {
    title: "How online payments actually work in Kenya",
    body: "Follow one KES 2,500 sale through every hop — the aggregator, the switch, the ledger, the settlement batch — from the STK prompt on your customer's phone to the money in your bank.",
    format: "Guide",
    length: "24 min read",
  },
  {
    title: "A merchant's guide to chargebacks and disputes",
    body: "What a chargeback is, the evidence that actually wins one, and how TrioPay helps you manage claims and cut the losses you take to the process.",
    format: "Guide",
    length: "18 min read",
  },
  {
    title: "The WhatsApp selling guide for Kenyan businesses",
    body: "Turn WhatsApp into a real sales channel: catalogues, broadcast lists, payment links that close the sale in the thread, and the etiquette that keeps you off the blocked list.",
    format: "Guide",
    length: "32 min read",
  },
  {
    title: "Reconciling mobile money, cards and bank transfer in one ledger",
    body: "The reconciliation model we recommend across three rails, how to treat fees and reversals, and the exports your accountant will ask for at month end.",
    format: "Guide",
    length: "21 min read",
  },
  {
    title: "Going live: the pre-launch checklist",
    body: "Everything to verify before you swap test keys for live ones — webhook signatures, idempotency, refunds, settlement details and the monitoring you want on day one.",
    format: "Checklist",
    length: "8 steps",
    comingSoon: true,
  },
];

const unsplash = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1400&q=72`;

const HERO_IMG = unsplash("1554224154-26032ffc0d07");

/* ───────────────────────────────────────────────────────────────── hero */

function Hero() {
  return (
    <section className="relative overflow-hidden bg-fx-navy">
      {/* From lg the photo takes the right half behind a navy wash, leaving
          the left half to the copy, as the reference's half-width heading. */}
      <img
        src={HERO_IMG}
        alt=""
        className="absolute inset-y-0 right-0 hidden h-full w-1/2 object-cover lg:block"
      />
      <div
        className="absolute inset-0 hidden lg:block"
        style={{
          background:
            "linear-gradient(90deg, #12225c 0%, #12225c 50%, rgb(18 34 92 / 0.55) 68%, rgb(18 34 92 / 0.1) 100%)",
        }}
        aria-hidden
      />

      <div className="page-container relative">
        <HeroTabs label="Learn" tabs={menuTiles(learnMenu, "/guides")} />

        <div className="py-[50px] lg:w-1/2 lg:py-[80px] lg:pr-[30px]">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-[6px] text-[13px] text-white/70"
          >
            <Link to="/" className="hover:text-white">
              Home
            </Link>
            <ChevronRight className="size-3.5" aria-hidden />
            <Link to="/learn" className="hover:text-white">
              Learn
            </Link>
            <ChevronRight className="size-3.5" aria-hidden />
            <span className="text-white" aria-current="page">
              Guides
            </span>
          </nav>
          <h1 className={cn(fxPageH1, "mt-[16px] text-white")}>Guides</h1>
          <p className={cn(fxCopyDark, "mt-[20px]")}>
            Big ideas in payments, explained in plain English — written for the people who have to
            make them work.
          </p>
          <div className="mt-[28px] flex flex-wrap gap-[10px]">
            <GreenPill to="/register">Create a free account</GreenPill>
            <OutlinePill to="/video-tutorials" tone="white">
              Watch video tutorials
            </OutlinePill>
          </div>
        </div>
      </div>

      {/* Below lg the photo sits under the copy instead. */}
      <img
        src={HERO_IMG}
        alt="A desk with documents and a phone"
        className="block aspect-[3/2] w-full object-cover lg:hidden"
      />
    </section>
  );
}

/* ──────────────────────────────────────────── article body: the table */

/**
 * The reference's striped table: grey hairlines, a heavier rule under the
 * header, and every other row tinted. From md it is a real table; below that
 * each guide stacks as its own striped block.
 */
function GuidesTable() {
  const th =
    "border-b-2 border-[#b1b8ba] px-[12px] py-[12px] text-left text-[13px] font-semibold uppercase tracking-[0.04em] text-fx-navy";
  const td = "border-t border-[#b1b8ba] px-[12px] py-[14px] align-top";

  const guideCell = (g: Guide) => (
    <>
      <p className="text-[16px] font-medium leading-[22px] text-fx-navy">{g.title}</p>
      {g.comingSoon ? (
        <span className="mt-[10px] inline-block rounded-full bg-black/[0.06] px-[10px] py-[3px] text-[12px] text-black/60">
          Coming soon
        </span>
      ) : (
        <ArrowLink to="/register" className="mt-[10px]">
          Get the guide
        </ArrowLink>
      )}
    </>
  );

  return (
    <>
      <table className="mt-[30px] hidden w-full border-collapse md:table">
        <caption className="sr-only">TrioPay guides</caption>
        <thead>
          <tr>
            <th scope="col" className={cn(th, "w-[130px]")}>
              Format
            </th>
            <th scope="col" className={cn(th, "w-[38%]")}>
              Guide
            </th>
            <th scope="col" className={th}>
              What you&apos;ll learn
            </th>
          </tr>
        </thead>
        <tbody>
          {guides.map((g, i) => (
            <tr key={g.title} className={i % 2 === 0 ? "bg-black/[0.05]" : undefined}>
              <td className={cn(td, "text-[14px] text-black")}>
                {g.format}
                <span className="block text-black/60">{g.length}</span>
              </td>
              <td className={td}>{guideCell(g)}</td>
              <td className={cn(td, "text-[15px] leading-[22px] text-black")}>{g.body}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-[24px] border-t-2 border-[#b1b8ba] md:hidden">
        {guides.map((g, i) => (
          <div
            key={g.title}
            className={cn("border-b border-[#b1b8ba] p-[14px]", i % 2 === 0 && "bg-black/[0.05]")}
          >
            <p className="text-[12px] uppercase tracking-[0.04em] text-black/60">
              {g.format} · {g.length}
            </p>
            <div className="mt-[6px]">{guideCell(g)}</div>
            <p className="mt-[10px] text-[15px] leading-[22px] text-black">{g.body}</p>
          </div>
        ))}
      </div>
    </>
  );
}

/* ─────────────────────────────────────────── sidebar: image CTA cards */

/**
 * The reference's vertical CTA bar: a photo filling the card under a navy
 * wash, a 30px title, a line of copy and a button, stacked.
 */
function SideCard({
  title,
  body,
  to,
  label,
  img,
}: {
  title: string;
  body: string;
  to: string;
  label: string;
  img: string;
}) {
  return (
    <div className="relative overflow-hidden rounded-[10px] p-[30px] text-white">
      <img
        src={img}
        alt=""
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <span className="absolute inset-0 bg-[linear-gradient(160deg,rgb(18_34_92/0.92)_0%,rgb(17_55_124/0.8)_100%)]" />
      <div className="relative">
        <h3 className="text-[27px] font-normal leading-[40px] md:text-[28px] md:leading-[36px] min-[1440px]:text-[30px] min-[1440px]:leading-[40px]">
          {title}
        </h3>
        <p className={cn(fxCopyDark, "mt-[10px]")}>{body}</p>
        <GreenPill to={to} className="mt-[24px]">
          {label}
        </GreenPill>
      </div>
    </div>
  );
}

function GuidesPage() {
  return (
    <>
      <Hero />

      <section className="bg-white">
        <div className="page-container flex flex-col gap-[30px] pb-[60px] pt-[30px] lg:flex-row lg:gap-0 lg:pb-[145px] lg:pt-[50px]">
          <div className="min-w-0 lg:w-3/4 lg:pr-[44px]">
            <div className={cn(fxCopy, "space-y-[16px]")}>
              <p>
                We write these guides for the people who actually have to make payments work — the
                founders, finance leads and developers behind Kenyan businesses. Each one takes a
                single topic and follows it all the way through, with worked examples in shillings.
              </p>
              <p>
                New to TrioPay? Start with how online payments work, then read the{" "}
                <Link to="/blog" className="text-fx-blue hover:underline">
                  blog
                </Link>{" "}
                for shorter updates as we ship.
              </p>
            </div>
            <p className="mt-[16px] text-[13px] leading-[20px] text-black/60">
              Reading times are estimates. Guides are free and need a TrioPay account to download.
            </p>
            <GuidesTable />
          </div>

          <aside className="space-y-[20px] lg:w-1/4 lg:min-w-[270px] lg:space-y-[30px]">
            <SideCard
              title="Get paid with confidence"
              body="Accept M-Pesa, Airtel Money and cards on one account."
              to="/register"
              label="Create account"
              img={unsplash("1522202176988-66273c2fd55f")}
            />
            <SideCard
              title="Watch and learn"
              body="Short video walkthroughs, from your first payment to going live."
              to="/video-tutorials"
              label="Watch now"
              img={unsplash("1559526324-4b87b5e36e44")}
            />
          </aside>
        </div>
      </section>
    </>
  );
}
