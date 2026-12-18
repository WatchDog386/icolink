import { createFileRoute, Link } from "@tanstack/react-router";
import { Blocks, Router, ShieldCheck, Wifi } from "lucide-react";
import { ArrowLink, fxCardTitle, fxCopy, fxPageH1, Triangle } from "@/components/app/marketing/fx";
import { cn } from "@/lib/utils";
import {
  Callout,
  CodePanel,
  DocsPane,
  DocsSection,
  DocsSidebar,
  Mono,
  type DocsNavGroup,
} from "@/components/app/marketing/DocsChrome";

export const Route = createFileRoute("/_marketing/docs/")({
  head: () => ({
    meta: [
      { title: "ICOLINK Service Guide" },
      {
        name: "description",
        content:
          "Help documentation for ICOLINK internet and CCTV: coverage in Nyahururu, Maralal, Ol Kalou and Ma4, monthly packages, installation, router setup and support.",
      },
    ],
  }),
  component: DocsHome,
});

const nav: DocsNavGroup[] = [
  { group: "Home", items: [{ label: "Overview", href: "#overview" }] },
  {
    group: "Packages",
    items: [
      { label: "Coverage & service areas", href: "#packages" },
      { label: "Nyahururu, Ol Kalou & Ma4 plans", href: "#packages" },
      { label: "Maralal plans", href: "#packages" },
      { label: "Choosing a speed", href: "#packages" },
    ],
  },
  {
    group: "Getting connected",
    items: [
      { label: "Installation journey", href: "#installation" },
      { label: "Router & Wi-Fi setup", href: "#router-setup" },
      { label: "CCTV installation", href: "#cctv" },
    ],
  },
  {
    group: "Support",
    items: [
      { label: "Billing & package questions", href: "#billing-support" },
      { label: "Troubleshooting basics", href: "#router-setup" },
      { label: "Contact support", href: "/contact" },
    ],
  },
  {
    group: "Guides",
    items: [
      { label: "Home internet", href: "#guides" },
      { label: "Business internet", href: "#guides" },
      { label: "CCTV installation", href: "#guides" },
      { label: "Community connectivity", href: "#guides" },
    ],
  },
  {
    group: "Reference",
    items: [
      { label: "Service guide", href: "/docs" },
      { label: "Connection & router setup", href: "/docs/api" },
      { label: "Service status", href: "/status" },
    ],
  },
];

const quickStart = [
  {
    icon: Wifi,
    title: "Choose a package",
    body: "Compare home and business plans from 8 Mbps to 35 Mbps, with monthly prices starting at KSh 1,500.",
    href: "#packages",
  },
  {
    icon: Router,
    title: "Set up your router",
    body: "Connect your router, name your Wi-Fi network and apply reliable DNS settings in minutes.",
    href: "#router-setup",
  },
  {
    icon: ShieldCheck,
    title: "Book installation",
    body: "Professional internet and CCTV installation for homes, businesses and communities.",
    href: "#installation",
  },
  {
    icon: Blocks,
    title: "Help & support",
    body: "Questions about your package, slow Wi-Fi or cameras? Call 0703 126 213 or send us a message.",
    href: "/contact",
  },
];

const routerSamples: Record<string, string> = {
  wifi: `Network name (SSID): ICOLINK-Home
Security: WPA2 or WPA3
Password: choose a strong passphrase
Bands: 2.4 GHz for range, 5 GHz for speed`,
  router: `Router admin page: http://192.168.1.1
Admin username: admin
Admin password: see the sticker under your router`,
  dns: `Primary DNS: 1.1.1.1
Secondary DNS: 8.8.8.8
Then save and reconnect your devices`,
  cctv: `Camera Wi-Fi: connect cameras to your ICOLINK network
Recording: set continuous or motion recording
Remote viewing: add cameras to the mobile app`,
};

const homePackages: [string, string][] = [
  ["8 Mbps", "KSh 1,500"],
  ["12 Mbps", "KSh 2,000"],
  ["20 Mbps", "KSh 2,500"],
  ["25 Mbps", "KSh 3,000"],
  ["30 Mbps", "KSh 3,500"],
];

const maralalPackages: [string, string][] = [
  ["12 Mbps", "KSh 2,000"],
  ["15 Mbps", "KSh 2,500"],
  ["20 Mbps", "KSh 3,000"],
  ["25 Mbps", "KSh 3,500"],
  ["35 Mbps", "KSh 4,000"],
];

const guides: { title: string; detail: string; tags: string[]; place: string }[] = [
  {
    title: "Home internet",
    detail: "Reliable browsing, streaming, remote work and schoolwork for the whole family.",
    tags: ["Home internet", "Router setup"],
    place: "Homes",
  },
  {
    title: "Business internet",
    detail: "Keep tills, back-office systems, staff devices and CCTV cameras connected.",
    tags: ["Business internet", "CCTV"],
    place: "Businesses",
  },
  {
    title: "CCTV installation",
    detail: "Indoor and outdoor camera setups with recording and viewing on your phone.",
    tags: ["CCTV installation", "Support"],
    place: "Homes & shops",
  },
  {
    title: "Community connectivity",
    detail: "Shared internet access and Wi-Fi setup for communities and local institutions.",
    tags: ["Installation", "Support"],
    place: "Communities",
  },
];

function DocsHome() {
  return (
    <DocsPane sidebar={<DocsSidebar groups={nav} label="Service guide" />}>
      <section id="overview" className="scroll-mt-40">
        <h1 className={cn(fxPageH1, "text-fx-navy")}>ICOLINK service guide</h1>
        <p className={cn(fxCopy, "mt-[20px] max-w-2xl")}>
          Welcome to the ICOLINK Technologies Limited service guide. Here you will find help with
          coverage, monthly internet packages, installation, router setup, CCTV cameras and support
          for homes, businesses and communities in Kenya.
        </p>
      </section>

      <DocsSection id="quick-start" title="Quick start">
        <div className="grid gap-[20px] sm:grid-cols-2">
          {quickStart.map((c) => {
            const Icon = c.icon;
            const inner = (
              <>
                <Icon className="size-[40px] text-fx-blue" strokeWidth={1.5} aria-hidden />
                <span className={cn(fxCardTitle, "mt-[18px] block text-fx-navy")}>{c.title}</span>
                <span className={cn(fxCopy, "mt-[8px] block flex-1")}>{c.body}</span>
                <span className="mt-[18px] inline-flex items-center gap-[8px] fs-14 font-medium uppercase tracking-[0.03em] text-fx-navy">
                  Get started <Triangle />
                </span>
              </>
            );
            const cls =
              "flex flex-col rounded-[10px] bg-white p-[30px] shadow-[0_0_10px_0_rgb(0_0_0/0.14)] transition-shadow hover:shadow-[0_0_18px_0_rgb(0_0_0/0.2)]";
            return c.href.startsWith("#") ? (
              <a key={c.title} href={c.href} className={cls}>
                {inner}
              </a>
            ) : (
              <Link key={c.title} to={c.href} className={cls}>
                {inner}
              </Link>
            );
          })}
        </div>
      </DocsSection>

      <DocsSection
        id="packages"
        title="Coverage & packages"
        lead="ICOLINK serves homes, businesses and communities in Nyahururu, Maralal, Ol Kalou and Ma4."
      >
        <p>
          All packages are billed monthly and include installation guidance. Choose a speed that
          matches how many people and devices share your connection.
        </p>

        <h3 className={cn(fxCardTitle, "text-fx-navy")}>Nyahururu, Ol Kalou &amp; Ma4</h3>
        <ul className="max-w-md divide-y divide-fx-line rounded-[10px] border border-fx-line">
          {homePackages.map(([speed, price]) => (
            <li key={speed} className="flex items-center justify-between px-[18px] py-[10px]">
              <span className="font-medium text-fx-navy">{speed}</span>
              <span>
                {price} <span className="text-black/60">per month</span>
              </span>
            </li>
          ))}
        </ul>

        <h3 className={cn(fxCardTitle, "text-fx-navy")}>Maralal</h3>
        <ul className="max-w-md divide-y divide-fx-line rounded-[10px] border border-fx-line">
          {maralalPackages.map(([speed, price]) => (
            <li key={speed} className="flex items-center justify-between px-[18px] py-[10px]">
              <span className="font-medium text-fx-navy">{speed}</span>
              <span>
                {price} <span className="text-black/60">per month</span>
              </span>
            </li>
          ))}
        </ul>

        <p>
          Not sure which package fits? Call <Mono>0703 126 213</Mono> or email{" "}
          <Mono>icolinktechnologies@gmail.com</Mono> and we will recommend the right speed for your
          home, shop, office or community.
        </p>
      </DocsSection>

      <DocsSection
        id="installation"
        title="Installation journey"
        lead="Here is how ICOLINK gets your internet connection up and running."
      >
        <Callout title="Before you begin!">
          Contact us to confirm coverage at your exact location. Our team will arrange a site visit
          and advise on the best package and equipment placement.
        </Callout>

        <ol className="ml-5 list-decimal space-y-[10px] marker:font-medium marker:text-fx-navy">
          <li>Share your location and confirm it is within Nyahururu, Maralal, Ol Kalou or Ma4.</li>
          <li>Choose a monthly package and agree an installation day with our technicians.</li>
          <li>
            We run the cabling, mount the router and test your connection with you before leaving.
          </li>
          <li>
            Add CCTV cameras or extra coverage at the same visit if your site needs them — see{" "}
            <a href="#cctv" className="font-medium text-fx-blue hover:underline">
              CCTV installation
            </a>
            .
          </li>
        </ol>
      </DocsSection>

      <DocsSection
        id="router-setup"
        title="Router & Wi-Fi setup"
        lead="Basic settings to get your devices online after installation."
      >
        <p>
          Open the router admin page from a phone or computer connected to the router. The default
          address is usually <Mono>192.168.1.1</Mono>, and the admin login is printed on the sticker
          underneath the router.
        </p>
        <CodePanel samples={routerSamples} />
        <p>
          Keep the router in an open, central spot away from thick walls and metal cabinets. If a
          room has weak signal, connect to the 2.4 GHz network there and use 5 GHz when you are
          closer to the router. Still having trouble? See the connection and router setup guide.
        </p>
      </DocsSection>

      <DocsSection
        id="cctv"
        title="CCTV installation"
        lead="Keep an eye on your home, shop or business with cameras connected to your ICOLINK internet."
      >
        <ol className="ml-5 list-decimal space-y-[10px] marker:font-medium marker:text-fx-navy">
          <li>
            Tell us what you want to monitor — entrances, walkways, stock rooms or the compound.
          </li>
          <li>We plan camera positions, cable routes and recording storage with you.</li>
          <li>
            Our technicians mount and configure the cameras, then connect them to your network.
          </li>
          <li>
            We show you how to view live footage and recordings on your phone before we finish.
          </li>
        </ol>
      </DocsSection>

      <DocsSection
        id="billing-support"
        title="Billing & package questions"
        lead="Straightforward monthly pricing and local help when you need it."
      >
        <p>
          Every internet package is charged per month as listed above. If your package needs
          changing, for example upgrading from 8 Mbps to 20 Mbps or adding cameras, contact our team
          and we will explain the options.
        </p>
        <p>
          For any question about your monthly package, installation or a fault, call{" "}
          <Mono>0703 126 213</Mono>, email <Mono>icolinktechnologies@gmail.com</Mono> or use the{" "}
          <Link to="/contact" className="font-medium text-fx-blue hover:underline">
            contact page
          </Link>
          .
        </p>
      </DocsSection>

      <DocsSection
        id="guides"
        title="Service guides"
        lead="Small guides showing how ICOLINK internet and CCTV support real homes and businesses."
      >
        <div className="grid gap-[20px] sm:grid-cols-2">
          {guides.map((d) => (
            <div key={d.title} className="rounded-[10px] border border-fx-navy p-[30px]">
              <p className={cn(fxCardTitle, "text-fx-navy")}>{d.title}</p>
              <p className="mt-[4px] fs-13 text-black/60">{d.place}</p>
              <p className={cn(fxCopy, "mt-[12px]")}>{d.detail}</p>
              <p className="mt-[18px] fs-12 font-semibold uppercase tracking-[0.04em] text-black/60">
                What&apos;s involved
              </p>
              <div className="mt-[8px] flex flex-wrap gap-[6px]">
                {d.tags.map((a) => (
                  <span
                    key={a}
                    className="rounded-full border border-fx-line px-[10px] py-[3px] fs-12 text-fx-navy"
                  >
                    {a}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="grid gap-[20px] sm:grid-cols-2">
          <div className="rounded-[10px] bg-fx-bg p-[30px]">
            <p className={cn(fxCardTitle, "text-fx-navy")}>Need something else?</p>
            <p className={cn(fxCopy, "mt-[8px]")}>
              If you have a question or need general help, our team is one message away.
            </p>
            <ArrowLink to="/contact" className="mt-[18px]">
              Contact support
            </ArrowLink>
          </div>
          <div className="rounded-[10px] bg-fx-bg p-[30px]">
            <p className={cn(fxCardTitle, "text-fx-navy")}>Read the setup guide</p>
            <p className={cn(fxCopy, "mt-[8px]")}>
              Step-by-step router, Wi-Fi, DNS and CCTV network settings for your connection.
            </p>
            <ArrowLink to="/docs/api" className="mt-[18px]">
              Connection &amp; router setup
            </ArrowLink>
          </div>
        </div>
      </DocsSection>
    </DocsPane>
  );
}
