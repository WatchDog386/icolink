import {
  CreditCard,
  FlaskConical,
  KeyRound,
  Landmark,
  Receipt,
  RotateCcw,
  UserPlus,
  Webhook,
  type LucideIcon,
} from "lucide-react";

/*
 * The Quick help page's answers, grouped by category. Kept out of support.tsx
 * so the help page, the contact page and the category tiles read one list,
 * and that file can export only components.
 */

export type HelpAnswer = { id: string; q: string; a: string };

export type HelpCategory = {
  id: string;
  icon: LucideIcon;
  title: string;
  blurb: string;
  items: HelpAnswer[];
};

/** Every answer on the Quick help page. `id`s are the anchors other pages link to. */
export const helpCategories: HelpCategory[] = [
  {
    id: "opening-an-account",
    icon: UserPlus,
    title: "Opening an account",
    blurb: "Sign-up, verification and going live.",
    items: [
      {
        id: "create-account",
        q: "How do I create an account?",
        a: "Click Create free account, verify your email, and you land straight in a sandbox workspace — no approval wait, no card required.",
      },
      {
        id: "going-live",
        q: "How long until I can accept real payments?",
        a: "Sandbox is instant. Going live requires a short KYC review (business registration, director ID) that usually completes within one business day.",
      },
      {
        id: "verification-documents",
        q: "What documents do I need to go live?",
        a: "Your business registration documents, an ID for each director and a proof of address. You upload them from the dashboard, and the review usually completes within one business day.",
      },
    ],
  },
  {
    id: "payments",
    icon: CreditCard,
    title: "Payments",
    blurb: "Payment methods, checkout and failed prompts.",
    items: [
      {
        id: "mpesa-payment-failed",
        q: "Why did a customer's M-Pesa payment fail?",
        a: "Most failures are declined PINs, insufficient balance, or the customer closing the STK prompt. Check the payment's timeline in the dashboard for the exact provider response code.",
      },
      {
        id: "payment-methods",
        q: "Which payment methods can my customers use?",
        a: "M-Pesa, Airtel Money, and local and international cards, all through one integration.",
      },
      {
        id: "failed-payment-fees",
        q: "Do failed payments cost anything?",
        a: "No. You are only ever charged on successful transactions.",
      },
    ],
  },
  {
    id: "refunds",
    icon: RotateCcw,
    title: "Refunds",
    blurb: "Full and partial refunds to customers.",
    items: [
      {
        id: "partial-refund",
        q: "Can I refund part of a payment?",
        a: "Yes. Partial refunds are supported on cards and M-Pesa, and the remaining balance stays available to refund later.",
      },
      {
        id: "refund-status",
        q: "Where can I see a refund's status?",
        a: "On the original payment in the dashboard. Its timeline lists the refund and every change in its status, next to the provider's response.",
      },
    ],
  },
  {
    id: "payouts",
    icon: Landmark,
    title: "Payouts and settlement",
    blurb: "When your money lands, and what was debited.",
    items: [
      {
        id: "payout-timing",
        q: "When do payouts to my bank land?",
        a: "Payouts initiated before 2pm EAT typically land the same business day. After 2pm they land the next business day.",
      },
      {
        id: "why-debited",
        q: "Why was I debited?",
        a: "A debit on your TrioPay balance is almost always one of three things: a processing fee on a settled payment, a payout you initiated, or a refund issued to a customer. Every debit links back to the originating transaction under Reports → Ledger. If you are a customer rather than a merchant, use the “Why was I debited?” lookup to find the business that charged you.",
      },
    ],
  },
  {
    id: "pricing-and-fees",
    icon: Receipt,
    title: "Pricing and fees",
    blurb: "Rates, caps and what you pay for.",
    items: [
      {
        id: "transaction-fees",
        q: "How much does TrioPay cost?",
        a: "One rate per payment method: 1.5% on M-Pesa and Airtel Money, 2.9% on local cards and 3.8% on international cards. There are no setup fees and no monthly minimums.",
      },
      {
        id: "fee-caps",
        q: "Are fees capped?",
        a: "On M-Pesa and Airtel Money the fee stops at KES 300, and on local cards at KES 500. Large transactions get cheap fast.",
      },
    ],
  },
  {
    id: "account-and-security",
    icon: KeyRound,
    title: "Passwords and account settings",
    blurb: "Sign-in, two-step verification and your team.",
    items: [
      {
        id: "forgot-password",
        q: "I forgot my password. How do I reset it?",
        a: "Choose Forgot password? on the sign-in page and we'll email you a signed reset link that expires in 60 minutes.",
      },
      {
        id: "two-step-verification",
        q: "How do I turn on two-step verification?",
        a: "In the dashboard, go to Settings → Authentication and scan the QR code with an authenticator app. Keep the recovery codes you are shown somewhere safe: each one signs you in once if you lose your phone.",
      },
      {
        id: "team-members",
        q: "How do I add someone from my team?",
        a: "Go to Settings → Team and invite them by email, then give them a role so they only see what their job needs.",
      },
    ],
  },
  {
    id: "webhooks-and-api",
    icon: Webhook,
    title: "Webhooks and API",
    blurb: "Delivery, signatures and retries.",
    items: [
      {
        id: "webhook-not-receiving",
        q: "My webhook endpoint isn't receiving events. Why?",
        a: "Check that your endpoint returns a 2xx status within 15 seconds, and that its status under Settings → Webhooks is Active rather than Disabled after repeated failures.",
      },
      {
        id: "verify-webhook-signature",
        q: "How do I verify a webhook signature?",
        a: "Compute an HMAC-SHA256 of the raw request body using your endpoint's signing secret, then compare it to the X-TrioPay-Signature header with a constant-time comparison.",
      },
    ],
  },
  {
    id: "sandbox-and-testing",
    icon: FlaskConical,
    title: "Sandbox and testing",
    blurb: "Test keys and the STK simulator.",
    items: [
      {
        id: "test-without-phone",
        q: "Can I test without a real phone number?",
        a: "Yes. The sandbox includes an STK push simulator that lets you accept, decline or time out a prompt without a real handset.",
      },
      {
        id: "sandbox-real-money",
        q: "Do sandbox payments move real money?",
        a: "No. Sandbox keys only ever reach the simulator, so nothing you do there touches a real wallet, card or bank account. Switch to live keys once your business is verified.",
      },
    ],
  },
];

/** Every answer, flattened, with the category it sits under. */
export const helpAnswers = helpCategories.flatMap((c) =>
  c.items.map((i) => ({ ...i, category: c.title })),
);

/** One answer by its anchor id. Throws on a typo, so a dead link fails loudly in dev. */
export function helpAnswer(id: string): HelpAnswer {
  const found = helpAnswers.find((a) => a.id === id);
  if (!found) throw new Error(`No help answer with id "${id}"`);
  return found;
}
