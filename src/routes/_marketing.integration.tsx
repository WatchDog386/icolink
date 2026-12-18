import { createFileRoute } from "@tanstack/react-router";
import { Check, Search } from "lucide-react";
import { useMemo, useState } from "react";
import {
  fxCardTitle,
  fxCopy,
  fxCopyDark,
  fxPad,
  fxPageH1,
  fxPageH2,
  fxPageH3,
  ActionPill,
  OutlinePill,
  Triangle,
} from "@/components/app/marketing/fx";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_marketing/integration")({
  head: () => ({
    meta: [
      { title: "Getting Connected — ICOLINK" },
      {
        name: "description",
        content:
          "How ICOLINK gets your home, business or community online: coverage checks, internet installation, router setup and CCTV installation in Nyahururu, Maralal, Ol Kalou and Ma4.",
      },
    ],
  }),
  component: GettingConnectedPage,
});

const CATEGORIES = ["Service Areas", "Installation", "Router Setup", "CCTV", "Support"] as const;

type Category = (typeof CATEGORIES)[number];

type Topic = {
  name: string;
  body: string;
  categories: Category[];
  /** Two-letter mark used in place of an icon. */
  mark: string;
};

const topics: Topic[] = [
  {
    name: "Nyahururu",
    body: "Internet packages from 8 Mbps at KSh 1,500, with installation and CCTV support for homes, shops and offices.",
    categories: ["Service Areas"],
    mark: "Ny",
  },
  {
    name: "Maralal",
    body: "Packages from 12 Mbps at KSh 2,000, with internet installation and CCTV support for homes and businesses.",
    categories: ["Service Areas"],
    mark: "Ma",
  },
  {
    name: "Ol Kalou",
    body: "Home and business internet from 8 Mbps at KSh 1,500, plus router setup and CCTV installation.",
    categories: ["Service Areas"],
    mark: "Ok",
  },
  {
    name: "Ma4",
    body: "Reliable internet from 8 Mbps at KSh 1,500, with installation and CCTV support for the community.",
    categories: ["Service Areas"],
    mark: "M4",
  },
  {
    name: "Coverage check",
    body: "Tell us your location and we confirm which package and service is available for your site.",
    categories: ["Installation"],
    mark: "Cc",
  },
  {
    name: "Package selection",
    body: "Choose the right speed for your home, shop or office, from 8 Mbps up to 35 Mbps.",
    categories: ["Installation"],
    mark: "Ps",
  },
  {
    name: "Cable & router fitting",
    body: "Our technicians install the connection, mount the router and test the signal around your premises.",
    categories: ["Installation"],
    mark: "Cr",
  },
  {
    name: "Router login",
    body: "Open your router's admin page at http://192.168.1.1 using the details on the sticker underneath.",
    categories: ["Router Setup"],
    mark: "Rl",
  },
  {
    name: "Wi-Fi name & password",
    body: "Set a memorable network name and a strong WPA2 or WPA3 password for your home or business.",
    categories: ["Router Setup"],
    mark: "Wf",
  },
  {
    name: "DNS & band settings",
    body: "Use reliable DNS servers and choose between 2.4 GHz for range and 5 GHz for speed.",
    categories: ["Router Setup"],
    mark: "Dn",
  },
  {
    name: "Camera placement",
    body: "Plan indoor and outdoor CCTV positions for clear views of entrances, walkways and stock areas.",
    categories: ["CCTV"],
    mark: "Cp",
  },
  {
    name: "Remote viewing",
    body: "Connect your cameras to your ICOLINK network and watch live footage from your phone.",
    categories: ["CCTV"],
    mark: "Rv",
  },
  {
    name: "Slow connection help",
    body: "Move your router to an open central spot, reduce interference and test speeds close to the device.",
    categories: ["Support"],
    mark: "Tr",
  },
  {
    name: "Talk to support",
    body: "Call 0703 126 213 or email icolinktechnologies@gmail.com for billing, setup or fault help.",
    categories: ["Support"],
    mark: "Cs",
  },
];

const unsplash = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1400&q=72`;

function ArrowButton({
  onClick,
  children,
  tone = "navy",
  className,
}: {
  onClick: () => void;
  children: string;
  tone?: "navy" | "white";
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-[8px] fs-14 font-medium uppercase tracking-[0.03em] transition-opacity hover:opacity-70",
        tone === "white" ? "text-white" : "text-fx-navy",
        className,
      )}
    >
      {children}
      <Triangle />
    </button>
  );
}

function GettingConnectedPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category | "All">("All");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return topics.filter((i) => {
      const inCategory = category === "All" || i.categories.includes(category);
      const matches = !q || i.name.toLowerCase().includes(q) || i.body.toLowerCase().includes(q);
      return inCategory && matches;
    });
  }, [query, category]);

  const browse = (c: Category) => {
    setQuery("");
    setCategory(c);
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    document
      .getElementById("directory")
      ?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };

  return (
    <>
      <section className="bg-[linear-gradient(100deg,#f9f9fc_0%,#eef2f9_55%,#dfe7f5_100%)]">
        <div className="page-container">
          <div className="grid items-center gap-[40px] py-[101px] lg:grid-cols-2 lg:py-[121px]">
            <div>
              <h1 className={cn(fxPageH1, "text-fx-navy")}>Getting connected</h1>
              <p className={cn(fxCopy, "mt-[20px] max-w-[560px]")}>
                From choosing a package to switching on your Wi-Fi and cameras, here is how ICOLINK
                gets your home, business or community online.
              </p>
              <div className="mt-[28px] flex flex-wrap gap-[10px]">
                <ActionPill to="/contact">Book installation</ActionPill>
                <OutlinePill to="/docs">Read the setup guide</OutlinePill>
              </div>
            </div>
            <img
              src={unsplash("1559526324-4b87b5e36e44")}
              alt="A laptop on a desk ready for an internet installation"
              className="aspect-[4/3] w-full rounded-[10px] object-cover shadow-[0_0_10px_0_rgb(0_0_0/0.14)]"
            />
          </div>
        </div>
      </section>

      <section className="bg-fx-navy">
        <div className={cn("page-container space-y-[50px] lg:space-y-[20px]", fxPad)}>
          <div className="flex flex-col-reverse gap-[30px] lg:flex-row lg:items-center">
            <div className="lg:flex-1">
              <img
                src={unsplash("1556742049-0cfed4f6a45d")}
                alt="A technician installing a router in a home"
                loading="lazy"
                className="aspect-[16/9] w-full rounded-[10px] object-cover"
              />
            </div>
            <div className="lg:flex-1 lg:pl-[30px]">
              <h2 className={cn(fxPageH2, "text-white")}>Internet installation</h2>
              <p className={cn(fxCopyDark, "mt-[20px]")}>
                We confirm coverage in Nyahururu, Maralal, Ol Kalou or Ma4, recommend a package from
                8 Mbps to 35 Mbps, run the cabling and test your connection before we leave.
              </p>
              <p className="mt-[16px] fs-13 lh-20 text-white/70">
                Installation time depends on your site and existing wiring; our team will explain
                what to expect before the visit.
              </p>
              <ArrowButton
                onClick={() => browse("Installation")}
                tone="white"
                className="mt-[24px]"
              >
                See installation steps
              </ArrowButton>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-[30px] lg:flex-row-reverse lg:items-center">
            <div className="lg:flex-1">
              <img
                src={unsplash("1522202176988-66273c2fd55f")}
                alt="Colleagues reviewing a CCTV setup at a laptop"
                loading="lazy"
                className="aspect-[16/9] w-full rounded-[10px] object-cover"
              />
            </div>
            <div className="lg:flex-1 lg:pr-[30px]">
              <h2 className={cn(fxPageH2, "text-white")}>CCTV installation</h2>
              <p className={cn(fxCopyDark, "mt-[20px]")}>
                Add indoor and outdoor cameras to your home, shop or business, with recording setup
                and remote viewing on your phone — planned around your Wi-Fi coverage.
              </p>
              <ArrowButton onClick={() => browse("CCTV")} tone="white" className="mt-[24px]">
                See CCTV setup
              </ArrowButton>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="page-container py-[60px] lg:py-[90px]">
          <div className="flex flex-col items-center gap-[40px] lg:flex-row lg:gap-[50px]">
            <img
              src={unsplash("1498050108023-c5249f4df085")}
              alt="A laptop showing router settings"
              loading="lazy"
              className="aspect-[1153/823] w-full rounded-[10px] object-cover lg:w-[58%]"
            />
            <div className="lg:flex-1">
              <h2 className={cn(fxPageH3, "text-fx-navy")}>
                Already have a package? Set up your router
              </h2>
              <p className={cn(fxCopy, "mt-[20px]")}>
                Our setup guide walks you through router login, choosing your Wi-Fi name and
                password, applying DNS settings and checking your connection and CCTV cameras.
              </p>
              <OutlinePill to="/docs" className="mt-[28px]">
                Read the setup guide
              </OutlinePill>
            </div>
          </div>
        </div>
      </section>

      <section id="directory" className="scroll-mt-[90px] bg-fx-bg">
        <div className={cn("page-container", fxPad)}>
          <div className="mx-auto max-w-[990px] text-center">
            <h2 className={cn(fxPageH2, "text-fx-navy")}>Coverage &amp; setup directory</h2>
            <p className={cn(fxCopy, "mt-[16px]")}>
              Service areas and setup topics to help you get online. Search by place or by what you
              need to do.
            </p>
          </div>

          <label className="relative mx-auto mt-[30px] flex max-w-[560px] items-center">
            <Search className="pointer-events-none absolute left-[18px] size-5 text-fx-navy/60" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search areas and setup topics"
              aria-label="Search areas and setup topics"
              className="h-[48px] w-full rounded-full border-2 border-fx-navy bg-white pl-[50px] pr-[18px] fs-16 text-black outline-none transition-shadow placeholder:text-black/40 focus:shadow-[0_0_0_3px_rgb(9_84_181/0.25)]"
            />
          </label>

          <div className="mt-[20px] flex flex-wrap justify-center gap-[8px]">
            {(["All", ...CATEGORIES] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                aria-pressed={category === c}
                className={cn(
                  "rounded-full border-2 px-[16px] py-[7px] fs-13 font-medium transition-colors",
                  category === c
                    ? "border-fx-navy bg-fx-navy text-white"
                    : "border-fx-navy/25 bg-white text-fx-navy hover:border-fx-navy",
                )}
              >
                {c === "All" ? "All topics" : c}
              </button>
            ))}
          </div>

          <p className="mt-[24px] text-center fs-14 text-black/70" aria-live="polite">
            {results.length} {results.length === 1 ? "topic" : "topics"}
          </p>

          {results.length === 0 ? (
            <div className="mx-auto mt-[20px] max-w-[560px] rounded-[10px] bg-white p-[40px] text-center shadow-[0_0_10px_0_rgb(0_0_0/0.14)]">
              <p className={cn(fxCardTitle, "text-fx-navy")}>
                No topic matches &ldquo;{query.trim()}&rdquo;
              </p>
              <p className={cn(fxCopy, "mt-[10px]")}>
                Try a different term, or browse everything we cover.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setCategory("All");
                }}
                className="mt-[20px] inline-flex h-[44px] items-center rounded-full bg-fx-green px-[24px] fs-14 font-medium uppercase tracking-[0.03em] text-white transition-colors hover:bg-fx-green-hover"
              >
                View all topics
              </button>
            </div>
          ) : (
            <div className="mt-[20px] grid gap-[20px] sm:grid-cols-2 lg:grid-cols-3">
              {results.map((i) => (
                <article
                  key={i.name}
                  className="flex flex-col rounded-[10px] bg-white p-[30px] shadow-[0_0_10px_0_rgb(0_0_0/0.14)]"
                >
                  <span className="grid size-[44px] place-items-center rounded-full bg-fx-bg fs-14 font-semibold text-fx-blue">
                    {i.mark}
                  </span>
                  <h3 className={cn(fxCardTitle, "mt-[18px] text-fx-navy")}>{i.name}</h3>
                  <p className={cn(fxCopy, "mt-[8px] flex-1")}>{i.body}</p>
                  <p className="mt-[16px] fs-12 uppercase tracking-[0.04em] text-black/60">
                    {i.categories.join(" · ")}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="bg-white">
        <div className="page-container py-[60px] lg:py-[90px]">
          <div className="flex flex-col items-center gap-[40px] lg:flex-row lg:gap-[50px]">
            <div className="lg:flex-1">
              <h2 className={cn(fxPageH3, "text-fx-navy")}>Can&apos;t find your area?</h2>
              <p className={cn(fxCopy, "mt-[20px]")}>
                Our service areas include Nyahururu, Maralal, Ol Kalou and Ma4. If you are nearby or
                planning an installation, get in touch and we will let you know what is possible.
              </p>
              <ul className="mt-[24px] space-y-[16px]">
                {[
                  "Tell us your location and what you need — home, business or community internet",
                  "Ask about CCTV installation for your shop, home or compound",
                  "Call 0703 126 213 or email icolinktechnologies@gmail.com",
                ].map((b) => (
                  <li key={b} className={cn(fxCopy, "flex gap-[16px]")}>
                    <Check
                      className="mt-[1px] size-[22px] shrink-0 text-fx-green"
                      strokeWidth={3}
                      aria-hidden
                    />
                    {b}
                  </li>
                ))}
              </ul>
              <div className="mt-[30px] flex flex-wrap gap-[10px]">
                <ActionPill to="/contact">Talk to ICOLINK</ActionPill>
                <OutlinePill to="/docs">Read the service guide</OutlinePill>
              </div>
            </div>
            <img
              src={unsplash("1454165804606-c3d57bc86b40")}
              alt="A team planning a network installation at a table"
              loading="lazy"
              className="aspect-[3/4] w-full max-w-[420px] rounded-[10px] object-cover lg:w-[38%]"
            />
          </div>
        </div>
      </section>
    </>
  );
}
