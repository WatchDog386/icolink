import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { LogoMark } from "@/components/app/Logo";
import { fxH2 } from "@/components/app/marketing/fx";
import { toast } from "@/lib/actions";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_marketing/lookup")({
  head: () => ({
    meta: [
      { title: "Check Coverage & Packages — ICOLINK" },
      {
        name: "description",
        content:
          "See internet packages and request installation in Nyahururu, Maralal, Ol Kalou and Ma4 from ICOLINK Technologies Limited.",
      },
      { property: "og:title", content: "Check coverage and packages — ICOLINK" },
      {
        property: "og:description",
        content:
          "Find monthly internet packages for your area and request internet or CCTV installation.",
      },
    ],
  }),
  component: CoverageLookupPage,
});

const AREAS = {
  nyahururu: {
    label: "Nyahururu",
    packages: [
      "8 Mbps — KSh 1,500/month",
      "12 Mbps — KSh 2,000/month",
      "20 Mbps — KSh 2,500/month",
      "25 Mbps — KSh 3,000/month",
      "30 Mbps — KSh 3,500/month",
    ],
  },
  olkalou: {
    label: "Ol Kalou",
    packages: [
      "8 Mbps — KSh 1,500/month",
      "12 Mbps — KSh 2,000/month",
      "20 Mbps — KSh 2,500/month",
      "25 Mbps — KSh 3,000/month",
      "30 Mbps — KSh 3,500/month",
    ],
  },
  ma4: {
    label: "Ma4",
    packages: [
      "8 Mbps — KSh 1,500/month",
      "12 Mbps — KSh 2,000/month",
      "20 Mbps — KSh 2,500/month",
      "25 Mbps — KSh 3,000/month",
      "30 Mbps — KSh 3,500/month",
    ],
  },
  maralal: {
    label: "Maralal",
    packages: [
      "12 Mbps — KSh 2,000/month",
      "15 Mbps — KSh 2,500/month",
      "20 Mbps — KSh 3,000/month",
      "25 Mbps — KSh 3,500/month",
      "35 Mbps — KSh 4,000/month",
    ],
  },
} as const;

type Area = keyof typeof AREAS;

const fieldCls =
  "mt-2 h-12 w-full rounded-xl bg-mist px-4 text-sm text-gray-900 outline-none ring-1 ring-gray-900/[0.06] transition-shadow placeholder:text-gray-400 focus:bg-white focus:ring-2 focus:ring-brand";

function CoverageLookupPage() {
  const [area, setArea] = useState<Area | "">("");
  const [reference, setReference] = useState("");
  const [phone, setPhone] = useState("");
  const [date, setDate] = useState("");
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const spec = area ? AREAS[area] : null;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!area) {
      toast.error("Choose the area where you need service");
      return;
    }
    if (reference.trim().length < 4) {
      toast.error("Enter your location or nearest landmark");
      return;
    }
    if (phone.trim().length < 9) {
      toast.error("Enter a phone number we can reach you on");
      return;
    }
    if (!/\S+@\S+\.\S+/.test(email.trim())) {
      toast.error("Enter an email address we can reply to");
      return;
    }
    setSent(true);
  };

  return (
    <section className="bg-[#eaf6fc]">
      <div className="page-container flex flex-col items-center py-16 lg:py-24">
        <Link to="/" aria-label="ICOLINK home" className="flex items-center gap-2.5">
          <LogoMark className="h-8" />
          <span className="display-tight text-2xl text-ink">ICOLINK</span>
        </Link>

        <div className="mt-10 w-full max-w-[540px] rounded-2xl bg-white p-8 shadow-soft sm:p-10">
          {sent && spec ? (
            <>
              <h1 className={cn(fxH2, "text-fx-navy")}>We&apos;re on it</h1>
              <p className="mt-4 fs-15 leading-relaxed text-fx-navy">
                Thanks — we have your request for {spec.label}. Our team will email{" "}
                <span className="font-bold text-gray-900">{email.trim()}</span> to confirm coverage
                and arrange installation.
              </p>
              <div className="mt-4 rounded-xl bg-mist p-4">
                <p className="text-sm font-bold text-gray-900">Packages in {spec.label}</p>
                <ul className="mt-2 space-y-1 text-sm text-fx-navy">
                  {spec.packages.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>
              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  onClick={() => {
                    setSent(false);
                    setReference("");
                    setPhone("");
                    setDate("");
                  }}
                  className="h-12 rounded-xl bg-brand px-6 text-sm font-bold text-white transition-colors hover:bg-brand-hover"
                >
                  Check another area
                </button>
                <Link
                  to="/docs"
                  className="grid h-12 place-items-center rounded-xl px-6 text-sm font-bold text-gray-700 ring-1 ring-gray-900/10 transition-colors hover:bg-gray-50"
                >
                  Read the setup guide
                </Link>
              </div>
            </>
          ) : (
            <>
              <h1 className={cn(fxH2, "text-fx-navy")}>Check coverage &amp; packages</h1>
              <p className="mt-4 fs-15 leading-relaxed text-fx-navy">
                ICOLINK Technologies Limited provides internet and CCTV installation for homes,
                businesses and communities in Nyahururu, Maralal, Ol Kalou and Ma4. Choose your area
                to see monthly packages and request installation.
              </p>

              <form onSubmit={submit} className="mt-8">
                <label className="block">
                  <span className="text-sm font-bold text-gray-900">
                    Your area <span className="text-red-500">*</span>
                  </span>
                  <select
                    value={area}
                    onChange={(e) => setArea(e.target.value as Area | "")}
                    className={cn(fieldCls, "appearance-none")}
                  >
                    <option value="">Select an area</option>
                    {(Object.keys(AREAS) as Area[]).map((c) => (
                      <option key={c} value={c}>
                        {AREAS[c].label}
                      </option>
                    ))}
                  </select>
                </label>

                {spec ? (
                  <div className="mt-4 rounded-xl bg-mist p-4">
                    <p className="text-sm font-bold text-gray-900">
                      Monthly packages in {spec.label}
                    </p>
                    <ul className="mt-2 grid gap-1 text-sm text-fx-navy sm:grid-cols-2">
                      {spec.packages.map((p) => (
                        <li key={p}>{p}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                <label className="mt-5 block">
                  <span className="text-sm font-bold text-gray-900">
                    Location or nearest landmark <span className="text-red-500">*</span>
                  </span>
                  <input
                    value={reference}
                    onChange={(e) => setReference(e.target.value)}
                    placeholder="e.g. near Nyahururu town"
                    className={fieldCls}
                  />
                </label>

                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-sm font-bold text-gray-900">
                      Phone number <span className="text-red-500">*</span>
                    </span>
                    <input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      inputMode="tel"
                      placeholder="07xx xxx xxx"
                      className={fieldCls}
                    />
                  </label>
                  <label className="block">
                    <span className="text-sm font-bold text-gray-900">
                      Preferred installation date
                    </span>
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className={fieldCls}
                    />
                  </label>
                </div>

                <label className="mt-5 block">
                  <span className="text-sm font-bold text-gray-900">
                    Your email <span className="text-red-500">*</span>
                  </span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={fieldCls}
                  />
                </label>

                <button
                  type="submit"
                  className="mt-7 h-12 w-full rounded-xl bg-brand text-sm font-bold text-white transition-colors hover:bg-brand-hover"
                >
                  Request installation
                </button>
              </form>
            </>
          )}
        </div>

        <p className="mt-6 max-w-[540px] text-center text-sm leading-relaxed text-fx-navy/70">
          Looking for something else? Try our{" "}
          <Link to="/docs" className="font-bold text-brand-ink hover:underline">
            service guide
          </Link>{" "}
          or{" "}
          <Link to="/contact" className="font-bold text-brand-ink hover:underline">
            contact us
          </Link>
          . You can also call 0703 126 213.
        </p>
      </div>
    </section>
  );
}
