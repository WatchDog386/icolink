import { createFileRoute, Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { ArrowLink, fxCardTitle, fxCopy, fxPageH1 } from "@/components/app/marketing/fx";
import { cn } from "@/lib/utils";
import {
  Callout,
  CodePanel,
  DocsPane,
  DocsSection,
  DocsSidebar,
  Mono,
  SubHeading,
  type DocsNavGroup,
} from "@/components/app/marketing/DocsChrome";

export const Route = createFileRoute("/_marketing/docs/api")({
  head: () => ({
    meta: [
      { title: "Connection & Router Setup Guide — ICOLINK" },
      {
        name: "description",
        content:
          "Set up your ICOLINK internet connection: router login, Wi-Fi name and password, DNS settings, installation checklist and troubleshooting tips.",
      },
    ],
  }),
  component: SetupGuidePage,
});

const nav: DocsNavGroup[] = [
  {
    group: "Getting started",
    items: [
      { label: "Introduction", href: "#introduction" },
      { label: "What you need", href: "#what-you-need" },
      { label: "Router login", href: "#router-login" },
      { label: "Wi-Fi settings", href: "#wifi-settings" },
      { label: "DNS settings", href: "#dns-settings" },
      { label: "Checking your connection", href: "#connection-check" },
    ],
  },
  {
    group: "Connection types",
    items: [
      { label: "Home internet", href: "#home-connection" },
      { label: "Business internet", href: "#business-connection" },
      { label: "CCTV network", href: "#cctv-network" },
    ],
  },
  {
    group: "Installation",
    items: [
      { label: "Installation checklist", href: "#installation" },
      { label: "Router placement", href: "#router-placement" },
      { label: "CCTV camera setup", href: "#cctv-setup" },
    ],
  },
  {
    group: "Troubleshooting",
    items: [
      { label: "No internet", href: "#troubleshooting" },
      { label: "Slow Wi-Fi", href: "#troubleshooting" },
      { label: "Frequent disconnects", href: "#troubleshooting" },
      { label: "CCTV offline", href: "#troubleshooting" },
    ],
  },
  {
    group: "Reference",
    items: [
      { label: "Service guide", href: "/docs" },
      { label: "Contact support", href: "/contact" },
    ],
  },
];

const setupSamples: Record<string, string> = {
  router: `Router admin page: http://192.168.1.1
Admin username: admin
Admin password: see the sticker under your router`,
  wifi: `Network name (SSID): ICOLINK-Home
Security: WPA2 or WPA3
Password: a strong passphrase you can remember
Bands: 2.4 GHz for range, 5 GHz for speed`,
  dns: `Primary DNS: 1.1.1.1
Secondary DNS: 8.8.8.8
Save, then reconnect each device to the Wi-Fi`,
  cctv: `Camera connection: ICOLINK Wi-Fi or LAN port
Recording: continuous or motion-triggered
Remote viewing: add each camera in the mobile app`,
};

const statusLights: [string, string][] = [
  ["Power", "The router is receiving power. Check the adapter and wall socket if it is off."],
  [
    "Internet / WAN",
    "The router has a connection from ICOLINK. If it stays off, check the cable and restart the router.",
  ],
  [
    "Wi-Fi",
    "The wireless network is broadcasting. It should blink or stay steady during normal use.",
  ],
  ["LAN", "A device or camera is connected by cable. Check the Ethernet cable if it is off."],
];

const troubleshooting: [string, string][] = [
  [
    "No internet on any device",
    "Check the router lights, confirm cables are firmly seated, then switch the router off for 30 seconds and back on. If it still fails, call 0703 126 213.",
  ],
  [
    "Wi-Fi is slow or drops in some rooms",
    "Move the router to an open, central position away from thick walls and metal cabinets. Use 5 GHz near the router and 2.4 GHz for longer range.",
  ],
  [
    "A device cannot find the Wi-Fi",
    "Confirm you are selecting your own network name, forget the network on the device and reconnect with the correct password.",
  ],
  [
    "CCTV cameras are offline",
    "Check camera power, confirm the cameras are connected to your ICOLINK network and restart the recorder or router. Then reopen the viewing app.",
  ],
  [
    "Connection works but pages load slowly",
    "Test on a device close to the router. If several people or cameras share the link, consider a higher-speed package from your area's list.",
  ],
];

function Th({ children }: { children: ReactNode }) {
  return (
    <th
      scope="col"
      className="border-b-2 border-[#b1b8ba] px-[12px] py-[12px] text-left fs-14 font-semibold text-fx-navy"
    >
      {children}
    </th>
  );
}

function Td({ children }: { children: ReactNode }) {
  return (
    <td className="border-t border-[#b1b8ba] px-[12px] py-[12px] align-top fs-15 lh-22 text-black">
      {children}
    </td>
  );
}

function Table({ head, children }: { head: string[]; children: ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] border-collapse">
        <thead>
          <tr>
            {head.map((h) => (
              <Th key={h}>{h}</Th>
            ))}
          </tr>
        </thead>
        <tbody className="[&>tr:nth-child(odd)]:bg-black/[0.05]">{children}</tbody>
      </table>
    </div>
  );
}

function SetupGuidePage() {
  return (
    <DocsPane sidebar={<DocsSidebar groups={nav} label="Setup guide" />}>
      <section id="introduction" className="scroll-mt-40">
        <h1 className={cn(fxPageH1, "text-fx-navy")}>Connection &amp; router setup guide</h1>
        <p className={cn(fxCopy, "mt-[20px] max-w-2xl")}>
          Practical settings and checklists to help you connect your router, configure Wi-Fi and
          DNS, place cameras and keep your ICOLINK internet running smoothly.
        </p>
      </section>

      <DocsSection id="what-you-need" title="What you need">
        <Callout title="Before you begin!">
          Have your router, power adapter and Ethernet cable to hand. If anything is unclear, call{" "}
          <Mono>0703 126 213</Mono>, email <Mono>icolinktechnologies@gmail.com</Mono> or use the{" "}
          <Link to="/contact" className="font-medium text-fx-blue hover:underline">
            contact page
          </Link>
          .
        </Callout>

        <p>
          After installation our technicians hand over an active connection and a router that is
          ready to use. You can personalise the Wi-Fi name, password and DNS settings below from any
          phone, tablet or computer.
        </p>
        <p>
          Settings are stored in the router, so you only need to change them once. Keep your new
          Wi-Fi password somewhere safe for family members, staff or guests.
        </p>
      </DocsSection>

      <DocsSection id="router-login" title="Router login">
        <p>
          Connect a device to the router by Wi-Fi or cable, then open a browser and go to{" "}
          <Mono>http://192.168.1.1</Mono>. Log in with the admin username and password printed on
          the sticker underneath the router.
        </p>
        <CodePanel samples={setupSamples} />
        <p>
          If <Mono>192.168.1.1</Mono> does not load, check the gateway address on your phone&apos;s
          Wi-Fi details. The login page appears once you are on the router&apos;s own network.
        </p>
      </DocsSection>

      <DocsSection id="wifi-settings" title="Wi-Fi settings">
        <p>
          Open the wireless settings in the router menu. Give your network a name you recognise,
          such as <Mono>ICOLINK-Home</Mono> or <Mono>ICOLINK-Shop</Mono>, and set a strong password
          using WPA2 or WPA3 security.
        </p>
        <p>
          Where your router offers two bands, use the 2.4 GHz network for rooms far from the router
          and the 5 GHz network for nearby devices that need faster speeds. Save the changes and
          reconnect your devices.
        </p>
      </DocsSection>

      <DocsSection id="dns-settings" title="DNS settings">
        <p>
          DNS helps your devices find websites. Your connection works automatically with the default
          settings from ICOLINK. If you prefer, you can enter a public resolver such as{" "}
          <Mono>1.1.1.1</Mono> as primary and <Mono>8.8.8.8</Mono> as secondary.
        </p>
        <p>
          Apply the change to the router so every phone, computer and camera on the network uses it.
          If something stops loading afterwards, switch DNS back to automatic and restart the
          router.
        </p>
      </DocsSection>

      <DocsSection id="connection-check" title="Checking your connection">
        <p>
          Use the router indicator lights for a quick health check. A normal working connection
          usually shows steady power and Internet lights, with Wi-Fi or LAN lights active as devices
          connect.
        </p>
        <Table head={["Indicator", "What it means"]}>
          {statusLights.map(([name, meaning]) => (
            <tr key={name}>
              <Td>
                <span className="font-medium text-fx-navy">{name}</span>
              </Td>
              <Td>
                <span>{meaning}</span>
              </Td>
            </tr>
          ))}
        </Table>
      </DocsSection>

      <DocsSection id="home-connection" title="Home internet">
        <p>
          A home connection shares internet across phones, TVs, laptops and smart devices. For a
          small household, 8 Mbps to 12 Mbps handles browsing, social media and streaming. Larger
          families or homes with many devices will be more comfortable on 20 Mbps and above.
        </p>
        <p>
          See the monthly packages for Nyahururu, Ol Kalou, Ma4 and Maralal in the{" "}
          <Link to="/docs" className="font-medium text-fx-blue hover:underline">
            service guide
          </Link>
          .
        </p>
      </DocsSection>

      <DocsSection id="business-connection" title="Business internet">
        <p>
          Shops, offices and institutions rely on internet for tills, records, communication and
          CCTV viewing. Plan for peak busy hours and keep the router in a ventilated, central
          position where staff can reach it if a restart is needed.
        </p>
        <p>
          We can advise on network layout, extra cabling and camera coverage for your premises —
          call <Mono>0703 126 213</Mono> to discuss your site.
        </p>
      </DocsSection>

      <DocsSection id="cctv-network" title="CCTV network">
        <p>
          Security cameras work best on a stable connection with good Wi-Fi coverage at each camera
          position. Place cameras where they have a clear view and a reliable signal, and keep the
          recording device powered and ventilated.
        </p>
        <p>
          Use the same checklist below whether we installed your cameras or you are adding another
          camera to an existing ICOLINK connection.
        </p>
      </DocsSection>

      <DocsSection id="installation" title="Installation checklist">
        <p>
          Use this list on installation day and whenever you move equipment to a new room or office.
        </p>
        <ol className="ml-5 list-decimal space-y-[10px] marker:font-medium marker:text-fx-navy">
          <li>Confirm the router is powered and the Internet light is on.</li>
          <li>Connect your phone or computer and test browsing in several rooms.</li>
          <li>
            Change the Wi-Fi name and password, then save the details for your household or team.
          </li>
          <li>Connect CCTV cameras and confirm live viewing and recording work.</li>
          <li>
            Note our support number <Mono>0703 126 213</Mono> for any future help.
          </li>
        </ol>
      </DocsSection>

      <DocsSection id="router-placement" title="Router placement">
        <p>
          Routers send signals weakest through concrete walls, metal roofs and water tanks. Place
          yours high up, in an open central area, away from microwaves and thick furniture.
        </p>
        <p>
          If a room at the far end of the house or shop has weak signal, tell us when booking
          installation so we can plan cabling or recommend a suitable package and layout.
        </p>
      </DocsSection>

      <DocsSection id="cctv-setup" title="CCTV camera setup">
        <p>
          Our technicians mount cameras, run cables, configure recording and connect the system to
          your network. For remote viewing, install the camera manufacturer&apos;s mobile app and
          add each camera using the details saved during installation.
        </p>
        <p>
          Check recordings regularly and make sure the recorder has enough storage for the period
          you want to keep. Call <Mono>0703 126 213</Mono> if a camera goes offline or needs
          repositioning.
        </p>
      </DocsSection>

      <DocsSection id="troubleshooting" title="Troubleshooting">
        <p>
          Most connection issues clear with a simple check and a restart. Work through the matching
          row below before calling support.
        </p>
        <Table head={["Problem", "What to try"]}>
          {troubleshooting.map(([problem, fix]) => (
            <tr key={problem}>
              <Td>
                <span className="font-medium text-fx-navy">{problem}</span>
              </Td>
              <Td>
                <span>{fix}</span>
              </Td>
            </tr>
          ))}
        </Table>
      </DocsSection>

      <DocsSection
        id="support"
        title="Need a hand?"
        lead="Our team supports homes, businesses and communities across Nyahururu, Maralal, Ol Kalou and Ma4."
      >
        <div className="rounded-[10px] bg-fx-bg p-[30px]">
          <p className={cn(fxCardTitle, "text-fx-navy")}>Talk to ICOLINK support</p>
          <p className={cn(fxCopy, "mt-[8px]")}>
            Call 0703 126 213, email icolinktechnologies@gmail.com or send us a message and we will
            help with your connection, package or CCTV system.
          </p>
          <ArrowLink to="/docs" className="mt-[18px]">
            Read the service guide
          </ArrowLink>
        </div>
      </DocsSection>
    </DocsPane>
  );
}
