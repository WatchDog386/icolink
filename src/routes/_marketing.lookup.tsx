import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { LogoMark } from "@/components/app/Logo";
import { fxH2 } from "@/components/app/marketing/fx";
import { toast } from "@/lib/actions";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_marketing/lookup")({
  head: () => ({
    meta: [
      { title: "Why was I debited by TrioPay?" },
      {
        name: "description",
        content:
          "See which business charged you when your M-Pesa, Airtel Money or card statement reads TrioPay.",
      },
      { property: "og:title", content: "Why was I debited by TrioPay?" },
      {
        property: "og:description",
        content: "Find the business behind a TrioPay charge on your statement.",
      },
    ],
  }),
  component: LookupPage,
});

/** What we need to trace a charge, per channel. */
const CHANNELS = {
  mpesa: { label: "M-Pesa", field: "M-Pesa confirmation code", placeholder: "e.g. SIG4K7PQ2L" },
  airtel: {
    label: "Airtel Money",
    field: "Airtel Money transaction ID",
    placeholder: "e.g. PP2609.1543.A12345",
  },
  card: { label: "Card", field: "Last 4 digits of the card", placeholder: "e.g. 4081" },
  bank: { label: "Bank transfer", field: "Bank reference", placeholder: "e.g. FT26091234567" },
} as const;

type Channel = keyof typeof CHANNELS;

const fieldCls =
  "mt-2 h-12 w-full rounded-xl bg-mist px-4 text-sm text-gray-900 outline-none ring-1 ring-gray-900/[0.06] transition-shadow placeholder:text-gray-400 focus:bg-white focus:ring-2 focus:ring-brand";

function LookupPage() {
  const [channel, setChannel] = useState<Channel | "">("");
  const [reference, setReference] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("");
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const spec = channel ? CHANNELS[channel] : null;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!channel) {
      toast.error("Choose the channel you were debited on");
      return;
    }
    if (reference.trim().length < 4) {
      toast.error(`Enter your ${spec!.field.toLowerCase()}`);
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
        <Link to="/" aria-label="TrioPay home" className="flex items-center gap-2.5">
          <LogoMark className="h-8" />
          <span className="display-tight text-2xl text-ink">TrioPay</span>
        </Link>

        <div className="mt-10 w-full max-w-[540px] rounded-2xl bg-white p-8 shadow-soft sm:p-10">
          {sent ? (
            <>
              <h1 className={cn(fxH2, "text-fx-navy")}>We&apos;re on it</h1>
              <p className="mt-4 text-[15px] leading-relaxed text-fx-navy">
                Thanks — we have what we need to trace that charge. Our support team will email{" "}
                <span className="font-bold text-gray-900">{email.trim()}</span> within one business
                day with the name of the business that charged you and what the payment was for.
              </p>
              <p className="mt-4 text-[15px] leading-relaxed text-fx-navy">
                If the charge was not yours, say so in your reply and we will raise it with the
                business and their bank straight away.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  onClick={() => {
                    setSent(false);
                    setReference("");
                    setAmount("");
                    setDate("");
                  }}
                  className="h-12 rounded-xl bg-brand px-6 text-sm font-bold text-white transition-colors hover:bg-brand-hover"
                >
                  Look up another charge
                </button>
                <Link
                  to="/help"
                  className="grid h-12 place-items-center rounded-xl px-6 text-sm font-bold text-gray-700 ring-1 ring-gray-900/10 transition-colors hover:bg-gray-50"
                >
                  Visit quick help
                </Link>
              </div>
            </>
          ) : (
            <>
              <h1 className={cn(fxH2, "text-fx-navy")}>Why was I debited?</h1>
              <p className="mt-4 text-[15px] leading-relaxed text-fx-navy">
                TrioPay processes payments for businesses across Kenya. When your M-Pesa message,
                Airtel Money alert or card statement reads{" "}
                <span className="font-bold text-gray-900">TrioPay</span>, the money went to a
                business that uses us to collect payments. Fill in the form below and we will tell
                you which one.
              </p>

              <form onSubmit={submit} className="mt-8">
                <label className="block">
                  <span className="text-sm font-bold text-gray-900">
                    Channel <span className="text-red-500">*</span>
                  </span>
                  <select
                    value={channel}
                    onChange={(e) => setChannel(e.target.value as Channel | "")}
                    className={cn(fieldCls, "appearance-none")}
                  >
                    <option value="">Select a channel</option>
                    {(Object.keys(CHANNELS) as Channel[]).map((c) => (
                      <option key={c} value={c}>
                        {CHANNELS[c].label}
                      </option>
                    ))}
                  </select>
                </label>

                {spec ? (
                  <label className="mt-5 block">
                    <span className="text-sm font-bold text-gray-900">
                      {spec.field} <span className="text-red-500">*</span>
                    </span>
                    <input
                      value={reference}
                      onChange={(e) => setReference(e.target.value)}
                      placeholder={spec.placeholder}
                      className={fieldCls}
                    />
                  </label>
                ) : null}

                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-sm font-bold text-gray-900">Amount (KES)</span>
                    <input
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      inputMode="decimal"
                      placeholder="2,500"
                      className={fieldCls}
                    />
                  </label>
                  <label className="block">
                    <span className="text-sm font-bold text-gray-900">Date of the charge</span>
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
                  Find my transaction
                </button>
              </form>
            </>
          )}
        </div>

        <p className="mt-6 max-w-[540px] text-center text-sm leading-relaxed text-fx-navy/70">
          Looking for something else? Try{" "}
          <Link to="/help" className="font-bold text-brand-ink hover:underline">
            quick help
          </Link>{" "}
          or{" "}
          <Link to="/contact" className="font-bold text-brand-ink hover:underline">
            contact us
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
