import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, ChevronDown, ChevronRight } from "lucide-react";
import { useId, useState, type InputHTMLAttributes } from "react";
import {
  OutlinePill,
  fxCopy,
  fxCopyDark,
  fxPageH1,
  fxPageH2,
  fxPageH3,
  pillBase,
} from "@/components/app/marketing/fx";
import { ArrowedLinkList, FaqCategoryTiles } from "@/components/app/marketing/support";
import { ApiError, publicApi } from "@/lib/api";
import { cn } from "@/lib/utils";
import { toast } from "@/lib/actions";

export const Route = createFileRoute("/_marketing/contact")({
  head: () => ({
    meta: [
      { title: "Contact us — ICOLINK" },
      {
        name: "description",
        content:
          "Talk to ICOLINK about internet availability, packages, installation, CCTV or support — by phone, email or the contact form.",
      },
      { property: "og:title", content: "Contact us — ICOLINK" },
      {
        property: "og:description",
        content: "Internet and CCTV service enquiries for ICOLINK.",
      },
    ],
  }),
  component: ContactPage,
});

/*
 * Laid out after forex.com's "Contact us" page: a centred navy hero, a photo
 * callout with the fastest way to reach us,
 * "More ways to talk to us" with the request form, a navy band with each
 * team's contact details, the FAQ categories as tiles, and two arrowed lists.
 * forex.com's fastest route is live chat and its band lists phone lines; we
 * have neither, so both point at the support inbox and the team addresses.
 */

/** What the request is about. Picking a reason with topics asks for one of them too. */
const reasons: { value: string; topics: string[] }[] = [
  {
    value: "New internet connection",
    topics: ["Check availability in my area", "Book an installation", "Business internet"],
  },
  {
    value: "Packages and pricing",
    topics: ["Home internet packages", "Business internet packages", "Compare speeds"],
  },
  {
    value: "Installation and equipment",
    topics: ["Installation appointment", "Router or equipment", "Moving to a new address"],
  },
  {
    value: "CCTV installation",
    topics: ["CCTV for a home", "CCTV for a business", "Camera maintenance"],
  },
  {
    value: "Existing connection and support",
    topics: ["Slow connection", "Connection is down", "Change my package"],
  },
  {
    value: "Billing and account",
    topics: ["A question about my invoice", "Update my contact details", "Closing my account"],
  },
  { value: "Sales and partnerships", topics: [] },
  { value: "Press and media", topics: [] },
  { value: "Other", topics: [] },
];

/** The markets the header's country picker lists. */
const dialCodes = [
  { iso: "KE", code: "+254" },
  { iso: "UG", code: "+256" },
  { iso: "TZ", code: "+255" },
  { iso: "RW", code: "+250" },
  { iso: "NG", code: "+234" },
  { iso: "GH", code: "+233" },
  { iso: "ZA", code: "+27" },
];

const MESSAGE_LIMIT = 1000;

/** ICOLINK's contact band, grouped by the kind of enquiry. */
const teams: { title: string; lines: string[]; emails: { label?: string; address: string }[] }[] = [
  {
    title: "New connections",
    lines: ["Availability checks, packages and installation."],
    emails: [{ address: "icolinktechnologies@gmail.com" }],
  },
  {
    title: "Customer support",
    lines: ["Monday to Friday, 8:00–18:00 EAT.", "Call or WhatsApp 0703 126 213."],
    emails: [{ address: "icolinktechnologies@gmail.com" }],
  },
  {
    title: "CCTV installation",
    lines: ["Cameras for homes and businesses."],
    emails: [{ address: "icolinktechnologies@gmail.com" }],
  },
  {
    title: "Service areas",
    lines: ["Nyahururu, Maralal, Ol Kalou and Ma4.", "Phone or WhatsApp 0703 126 213."],
    emails: [{ address: "icolinktechnologies@gmail.com" }],
  },
];

const popularFaqs = [
  { label: "How do I check internet availability in my area?", to: "/contact" },
  { label: "How long does installation take?", to: "/contact" },
  { label: "Which internet package is right for my home?", to: "/pricing" },
  { label: "Do you install CCTV for homes and businesses?", to: "/contact" },
  { label: "How do I report a connection fault?", to: "/contact" },
];

const moreAboutUs = [
  { label: "Internet packages", to: "/pricing" },
  { label: "Internet and CCTV services", to: "/customers" },
  { label: "About ICOLINK", to: "/about" },
  { label: "Contact ICOLINK", to: "/contact" },
];

/* ─────────────────────────────────────────────────────── form controls */

/**
 * forex.com's floating-label fields: a 56px outlined box whose label sits
 * inside it like a placeholder, then shrinks to the top edge once the field
 * has focus or a value. The blank placeholder is what `placeholder-shown`
 * keys off.
 */
const box =
  "peer h-[56px] w-full rounded-[4px] border border-[#b1b8ba] bg-white px-[16px] pt-[20px] fs-16 text-black outline-none transition-colors focus:border-fx-blue";
const floatingLabel =
  "pointer-events-none absolute left-[17px] top-[8px] fs-12 lh-16 text-black/60 transition-all peer-placeholder-shown:top-[19px] peer-placeholder-shown:fs-16 peer-focus:top-[8px] peer-focus:fs-12 peer-focus:text-fx-blue";
/** The label a select keeps at the top: a select always shows a value. */
const fixedLabel = "pointer-events-none absolute left-[17px] top-[8px] fs-12 lh-16 text-black/60";

function FloatingInput({
  label,
  className,
  ...rest
}: { label: string; className?: string } & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <div className={cn("relative", className)}>
      <input id={id} placeholder=" " className={box} {...rest} />
      <label htmlFor={id} className={floatingLabel}>
        {label}
        {rest.required ? " *" : ""}
      </label>
    </div>
  );
}

function SelectField({
  label,
  placeholder,
  options,
  value,
  onChange,
  required,
}: {
  label: string;
  placeholder: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
}) {
  const id = useId();
  return (
    <div className="relative">
      <select
        id={id}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(box, "appearance-none pr-[44px]", !value && "text-black/50")}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((o) => (
          <option key={o} value={o} className="text-black">
            {o}
          </option>
        ))}
      </select>
      <label htmlFor={id} className={fixedLabel}>
        {label}
        {required ? " *" : ""}
      </label>
      <ChevronDown
        className="pointer-events-none absolute right-[16px] top-1/2 size-[18px] -translate-y-1/2 text-fx-navy"
        aria-hidden
      />
    </div>
  );
}

/* ───────────────────────────────────────────────────────────────── hero */

function Hero() {
  return (
    <section className="bg-fx-navy">
      <div className="page-container">
        <div className="mx-auto max-w-[950px] py-[105px] text-center lg:py-[120px]">
          <h1 className={cn(fxPageH1, "text-white")}>How can we help?</h1>
          <p className="mx-auto mt-[20px] max-w-[640px] fs-18 leading-[1.4] text-white">
            If you have a question about internet availability, packages, installation, CCTV or your
            connection, get in touch with our team.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────── the fastest way, photo callout */

function FastestWay() {
  return (
    <section className="bg-fx-bg">
      <div className="page-container py-[50px] lg:py-[70px]">
        <div className="relative overflow-hidden rounded-[10px] bg-fx-navy">
          <img
            src="https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=1600&q=72"
            alt=""
            loading="lazy"
            className="absolute inset-0 size-full object-cover"
          />
          {/* Solid navy behind the copy, clearing towards the photo on the right. */}
          <div
            className="absolute inset-0 bg-fx-navy/85 md:bg-transparent md:bg-gradient-to-r md:from-fx-navy md:via-fx-navy/90 md:to-fx-navy/10"
            aria-hidden
          />
          <div className="relative max-w-[580px] px-[24px] py-[40px] sm:px-[50px] lg:py-[70px]">
            <h2 className={cn(fxPageH2, "text-white")}>The fastest way to contact us</h2>
            <p className={cn(fxCopyDark, "mt-[16px]")}>
              Call or email our team with your location and the service you&apos;re interested in,
              and we&apos;ll help with availability, packages or a fault. We reply within one
              business day, Monday to Friday, 8:00–18:00 EAT.
            </p>
            <a
              href="mailto:icolinktechnologies@gmail.com"
              className={cn(pillBase, "mt-[28px] bg-fx-green text-white hover:bg-fx-green-hover")}
            >
              Email our team
              <ChevronRight size={16} strokeWidth={2.5} aria-hidden />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────── the request form */

function RequestForm() {
  const [reason, setReason] = useState("");
  const [topic, setTopic] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const topics = reasons.find((r) => r.value === reason)?.topics ?? [];

  const reset = () => {
    setReason("");
    setTopic("");
    setMessage("");
    setSent(false);
  };

  return (
    <section className="bg-white">
      <div className="page-container py-[50px] lg:py-[70px]">
        <div className="mx-auto max-w-[760px] text-center">
          <h2 className={cn(fxPageH2, "text-fx-navy")}>More ways to talk to us</h2>
          <h3 className={cn(fxPageH3, "mt-[24px] text-fx-navy")}>Submit a request</h3>
          <p className={cn(fxCopy, "mt-[10px]")}>
            If you&apos;d rather leave us a message, open a request and we&apos;ll be in touch as
            soon as possible — usually within one business day.
          </p>
        </div>

        <div className="mx-auto mt-[40px] max-w-[760px] rounded-[10px] bg-fx-bg px-[20px] py-[30px] sm:px-[40px] lg:py-[40px]">
          {sent ? (
            <div className="flex flex-col items-center py-[30px] text-center" role="status">
              <span className="grid size-[56px] place-items-center rounded-full bg-fx-green/10 text-fx-green">
                <Check className="size-[28px]" strokeWidth={3} />
              </span>
              <h3 className={cn(fxPageH3, "mt-[20px] text-fx-navy")}>Request received</h3>
              <p className={cn(fxCopy, "mt-[10px] max-w-[420px]")}>
                Thanks — we&apos;ve got it. Someone from the right team will reply within one
                business day.
              </p>
              <button
                type="button"
                onClick={reset}
                className="mt-[20px] fs-14 font-medium uppercase tracking-[0.03em] text-fx-blue hover:opacity-70"
              >
                Submit another request
              </button>
            </div>
          ) : (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const form = new FormData(e.currentTarget);
                const first = String(form.get("first_name") ?? "").trim();
                const last = String(form.get("last_name") ?? "").trim();
                const email = String(form.get("email") ?? "").trim();
                const dial = String(form.get("dial_code") ?? "").trim();
                const phone = String(form.get("phone") ?? "").trim();
                setSubmitting(true);
                try {
                  await publicApi.submitServiceRequest({
                    source: "contact_form",
                    name: `${first} ${last}`.trim(),
                    phone: `${dial} ${phone}`.trim(),
                    email: email || null,
                    reason: reason || null,
                    topic: topic || null,
                    message,
                  });
                  setSent(true);
                  toast.success("Request sent — we'll reply within one business day.");
                } catch (err) {
                  toast.error(
                    err instanceof ApiError ? err.message : "Couldn't send your request. Try again.",
                  );
                } finally {
                  setSubmitting(false);
                }
              }}
            >
              <h3 className={cn(fxPageH3, "text-fx-navy")}>Contact us</h3>
              <p className={cn(fxCopy, "mt-[6px]")}>
                Complete the form below to start a request with our team. Fields marked * are
                required.
              </p>

              <div className="mt-[28px] grid gap-[16px] sm:grid-cols-2">
                <FloatingInput
                  label="First name"
                  name="first_name"
                  autoComplete="given-name"
                  required
                />
                <FloatingInput
                  label="Last name"
                  name="last_name"
                  autoComplete="family-name"
                  required
                />
              </div>
              <FloatingInput
                label="Email address"
                type="email"
                name="email"
                autoComplete="email"
                required
                className="mt-[16px]"
              />

              <div className="mt-[16px] flex gap-[10px]">
                <div className="relative w-[124px] shrink-0">
                  <select
                    id="contact-dial-code"
                    name="dial_code"
                    defaultValue="+254"
                    className={cn(box, "appearance-none pr-[36px]")}
                  >
                    {dialCodes.map((d) => (
                      <option key={d.code} value={d.code}>
                        {d.iso} {d.code}
                      </option>
                    ))}
                  </select>
                  <label htmlFor="contact-dial-code" className={fixedLabel}>
                    Code
                  </label>
                  <ChevronDown
                    className="pointer-events-none absolute right-[12px] top-1/2 size-[18px] -translate-y-1/2 text-fx-navy"
                    aria-hidden
                  />
                </div>
                <FloatingInput
                  label="Phone number"
                  type="tel"
                  name="phone"
                  autoComplete="tel-national"
                  required
                  className="flex-1"
                />
              </div>

              <div className="mt-[16px]">
                <SelectField
                  label="Contact reason"
                  placeholder="Select a contact reason"
                  options={reasons.map((r) => r.value)}
                  value={reason}
                  onChange={(v) => {
                    setReason(v);
                    setTopic("");
                  }}
                  required
                />
              </div>

              {topics.length ? (
                <div className="mt-[16px]">
                  <p className="mb-[10px] fs-14 lh-20 text-black/70">
                    Select a topic for your &lsquo;{reason}&rsquo; request.
                  </p>
                  <SelectField
                    label="Topic"
                    placeholder="Select a topic"
                    options={topics}
                    value={topic}
                    onChange={setTopic}
                    required
                  />
                </div>
              ) : null}

              <div className="relative mt-[16px]">
                <textarea
                  id="contact-message"
                  name="message"
                  required
                  rows={6}
                  maxLength={MESSAGE_LIMIT}
                  placeholder=" "
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className={cn(box, "h-auto resize-none pb-[32px] pt-[28px] lh-22")}
                />
                <label htmlFor="contact-message" className={floatingLabel}>
                  Your message *
                </label>
                <span className="pointer-events-none absolute bottom-[10px] right-[14px] fs-12 text-black/50">
                  {message.length}/{MESSAGE_LIMIT}
                </span>
              </div>

              <label className="mt-[20px] flex items-start gap-[12px] fs-14 lh-20 text-black/80">
                <input
                  type="checkbox"
                  required
                  className="mt-[1px] size-[18px] shrink-0 accent-fx-navy"
                />
                <span>
                  By submitting this form I agree to ICOLINK&apos;s{" "}
                  <Link to="/terms" className="text-fx-blue hover:underline">
                    Terms and Conditions
                  </Link>{" "}
                  and{" "}
                  <Link to="/privacy" className="text-fx-blue hover:underline">
                    Privacy Policy
                  </Link>
                  , and that ICOLINK may contact me about my request.
                </span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className={cn(
                  pillBase,
                  "mt-[28px] min-w-[180px] bg-fx-green text-white hover:bg-fx-green-hover disabled:opacity-60",
                )}
              >
                {submitting ? "Sending…" : "Submit"}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

/* ──────────────────────────────────────── each team's inbox, navy band */

function Teams() {
  return (
    <section className="bg-fx-navy">
      <div className="page-container py-[50px] lg:py-[70px]">
        <h2 className={cn(fxPageH2, "text-center text-white")}>Get in touch with a team</h2>
        <div className="mt-[40px] grid gap-[36px] text-center sm:grid-cols-2 lg:grid-cols-4 lg:gap-[30px]">
          {teams.map((t) => (
            <div key={t.title}>
              <p className="fs-14 font-medium uppercase tracking-[0.08em] text-white">{t.title}</p>
              <div className="mt-[12px] space-y-[4px]">
                {t.lines.map((l) => (
                  <p key={l} className="fs-16 lh-22 text-white/80">
                    {l}
                  </p>
                ))}
              </div>
              <div className="mt-[10px] space-y-[4px]">
                {t.emails.map((e) => (
                  <p key={e.address} className="fs-16 lh-22 text-white/80">
                    {e.label ? `${e.label}: ` : null}
                    <a
                      href={`mailto:${e.address}`}
                      className="text-white underline-offset-4 hover:underline"
                    >
                      {e.address}
                    </a>
                  </p>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────────────────────────────────────────────── page */

function ContactPage() {
  return (
    <>
      <Hero />
      <FastestWay />
      <RequestForm />
      <Teams />
      <FaqCategoryTiles title="Explore FAQ categories" />
      <section className="bg-fx-bg">
        <div className="page-container grid gap-[40px] py-[50px] lg:grid-cols-2 lg:gap-[60px] lg:py-[70px]">
          <ArrowedLinkList
            title="Popular FAQs"
            links={popularFaqs}
            action={<OutlinePill to="/help">More FAQs</OutlinePill>}
          />
          <ArrowedLinkList title="Find out more about ICOLINK" links={moreAboutUs} />
        </div>
      </section>
    </>
  );
}
