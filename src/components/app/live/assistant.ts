import type { Insights } from "@/lib/live-api";
import { channelName, money } from "@/components/app/live/ui";

/**
 * The Command Center's answers.
 *
 * Rule-based, not a language model: each question is matched to a topic,
 * and the answer is written from the business's own insights for the chosen
 * window plus ICOLINK's guidance for that topic. That keeps every figure it
 * quotes true. Replies use a small Markdown subset — paragraphs, "- " bullets,
 * **bold** and [links](/v2/…) — which the chat renders.
 */

export interface AssistantContext {
  business: string;
  insights: Insights | undefined;
  /** "the last 30 days" */
  period: string;
}

export interface Reply {
  /** Names the conversation when it is the first answer in it. */
  title: string;
  text: string;
}

interface Topic {
  title: string;
  match: RegExp;
  answer: (ctx: AssistantContext) => string;
}

const pct = (v: number | null) => (v === null ? "—" : `${v.toLocaleString("en-KE")}%`);

/** Figures are only quoted once the insights have loaded. */
function withData(ctx: AssistantContext, write: (i: Insights) => string, fallback: string) {
  return ctx.insights ? write(ctx.insights) : fallback;
}

const NO_DATA =
  "I couldn't load your figures just now, so I can't quote numbers. The steps below still apply.";

const TOPICS: Topic[] = [
  {
    title: "ICOLINK internet plans & coverage",
    match:
      /\b(plans?|packages?|prices?|pricing|speeds?|mbps|wifi|wi-fi|fibre|fiber|coverage|areas?|located|location|availability|install(ation)?)\b|\binternet\s+(plans?|packages?|prices?|services?|provider)\b/i,
    answer:
      () => `ICOLINK Technologies Limited provides home and business internet in **Nyahururu, Ol Kalou, Ma4 and Maralal**.

**Home internet packages**
- **8 Mbps** — KSh 1,500 per month
- **12 Mbps** — KSh 2,000 per month
- **20 Mbps** — KSh 2,500 per month (most popular)
- **25 Mbps** — KSh 3,000 per month
- **30 Mbps** — KSh 3,500 per month

**Maralal packages** include 12 Mbps at KSh 2,000 per month and a 15 Mbps option.

We also handle professional installation, WiFi setup, CCTV installation and ongoing support. To confirm availability at your exact location, call or WhatsApp **0703 126 213** or email **icolinktechnologies@gmail.com**.`,
  },
  {
    title: "Paying your internet bill",
    match:
      /\b(how (do|can) i pay|pay (my|the|our|an?)? ?(internet|bill|bills)|payment links?|payment pages?|mpesa|m-pesa|airtel money|checkout)\b/i,
    answer:
      () => `You can pay an ICOLINK bill through a [payment link](/v2/payment-pages) using **M-Pesa, Airtel Money or card**.

- Choose the payment link for your plan or invoice.
- Enter your details and the amount, then complete the prompt on your phone.
- Keep the reference shown after payment; it helps support trace the payment quickly.

If a payment link shows the wrong amount, open [Payment links](/v2/payment-pages) to check its setup or contact support on **0703 126 213**.`,
  },
  {
    title: "ICOLINK support & installation",
    match:
      /\b(support|help|fault|down|slow|connection|technician|installation|install|router|cctv|contact|whatsapp|phone)\b/i,
    answer:
      () => `For installation, a slow or down connection, router setup or CCTV, contact the ICOLINK support team:

- **Phone / WhatsApp:** 0703 126 213
- **Email:** icolinktechnologies@gmail.com
- **Support hours:** Monday to Friday, 8:00–18:00 EAT
- **Service areas:** Nyahururu, Ol Kalou, Ma4 and Maralal

Share your account name, location and a short description of the issue so the team can assist faster.`,
  },
  {
    title: "Issue with transaction payment channels",
    match:
      /channel|payment (method|option)|not (enabled|available|showing|supported)|isn'?t (enabled|available|showing)|can'?t (see|pay with)|option.*(missing|gone)/i,
    answer:
      () => `That usually means the payment method your customer is trying to use isn't enabled on your account, or on the payment page they were sent to.

**What to check first**
- **If this is a payment page:** open it from [Payment pages](/v2/payment-pages) and confirm the channels you want are allowed.
- **If this is API checkout:** confirm your integration initialises the payment with the channel you expect (\`payment_method\`: \`mpesa\`, \`airtel\` or \`card\`) and that your account accepts it.
- **If you recently changed settings:** give it a moment, then test again in live mode.

**Most likely causes**
- The channel is switched off in [Settings → Payments](/v2/settings/payments/collections).
- The customer is trying a channel your account doesn't support for that currency. M-Pesa and Airtel Money settle in KES only.
- The checkout is being sent to a page that only allows a different channel.

If you tell me which channel is missing, I can point you to the exact setting.`,
  },
  {
    title: "Revenue overview",
    match: /\b(revenue|how much|made|earn(ed|ings)?|sales|income|turnover|volume|takings)\b/i,
    answer: (ctx) =>
      withData(
        ctx,
        (i) => {
          if (i.successful === 0) {
            return `${ctx.business} hasn't received a successful ${i.currency} payment in ${ctx.period} yet.

**To take your first payment**
- Share a [payment page](/v2/payment-pages) — no code needed.
- Or connect your site or app with your live keys from [Developers](/v2/developers).`;
          }
          const top = [...i.revenue_series].reduce<Record<string, number>>((acc, r) => {
            acc[r.provider] = (acc[r.provider] ?? 0) + r.amount;
            return acc;
          }, {});
          const best = Object.entries(top).sort((a, b) => b[1] - a[1])[0];
          return `In ${ctx.period} you took in **${money(i.revenue, i.currency)}** from **${i.successful.toLocaleString("en-KE")}** successful payments.

- Average payment: **${money(i.average_value, i.currency)}**
- Success rate: **${pct(i.success_rate)}** of ${i.transactions.toLocaleString("en-KE")} attempts${
            best
              ? `\n- Busiest channel: **${channelName(best[0])}** (${money(best[1], i.currency)})`
              : ""
          }

The full list is in [Transactions](/v2/transactions?period=month).`;
        },
        NO_DATA,
      ),
  },
  {
    title: "Why payments are failing",
    match: /fail|declin|error|not going through|unsuccessful|success rate|rejected|issue/i,
    answer: (ctx) => {
      const figures = withData(
        ctx,
        (i) =>
          i.transactions === 0
            ? `There were no payment attempts in ${ctx.period}, so nothing has failed yet.`
            : `In ${ctx.period}, **${i.failed.toLocaleString("en-KE")}** of ${i.transactions.toLocaleString("en-KE")} attempts failed (success rate **${pct(i.success_rate)}**).${
                i.payment_issues.length
                  ? `\n\n**Failures by channel**\n${i.payment_issues
                      .map(
                        (p) => `- ${channelName(p.provider)}: ${p.count.toLocaleString("en-KE")}`,
                      )
                      .join("\n")}`
                  : ""
              }`,
        NO_DATA,
      );
      return `${figures}

**Common reasons**
- **M-Pesa:** the customer cancelled the prompt, entered the wrong PIN, or didn't have enough funds. The prompt also times out after about a minute.
- **Airtel Money:** the number isn't registered for Airtel Money, or the balance is too low.
- **Card:** the bank declined it (insufficient funds, 3-D Secure not completed, or online payments disabled on the card).

Open a failed payment in [Transactions](/v2/transactions?period=month) to see what the provider sent back.`;
    },
  },
  {
    title: "Abandoned checkouts",
    match: /abandon|drop.?off|left (the )?checkout|didn'?t (complete|finish|pay)|incomplete/i,
    answer: (ctx) =>
      `${withData(
        ctx,
        (i) =>
          i.transactions === 0
            ? `No checkouts were started in ${ctx.period}.`
            : `**${i.abandoned.toLocaleString("en-KE")}** of ${i.transactions.toLocaleString("en-KE")} checkouts in ${ctx.period} were left before paying — an abandonment rate of **${pct(i.abandonment_rate)}**. A checkout counts as abandoned when it is still unpaid 30 minutes after it started.`,
        NO_DATA,
      )}

**Ways to bring it down**
- Offer M-Pesa first for Kenyan customers; it is the channel most of them expect.
- Keep the amount and what it is for visible on the payment page.
- Send customers who dropped off a fresh [payment page](/v2/payment-pages) link.`,
  },
  {
    title: "Payouts and settlements",
    match: /payout|settle|settlement|get paid|paid out|withdraw|bank account|balance/i,
    answer: (ctx) =>
      `${withData(
        ctx,
        (i) =>
          i.pending_settlements === null
            ? "Nothing is waiting to settle right now."
            : `**${money(i.pending_settlements, i.currency)}** is waiting to settle to your account.`,
        NO_DATA,
      )}

- Successful payments settle to your payout account on the next business day (T+1), less fees.
- Every settlement is listed in [Payouts](/v2/payouts), and each movement on your balance in [Balance history](/v2/balance/history).
- Change the account or schedule in [Settings → Payouts](/v2/settings/payouts).`,
  },
  {
    title: "Issuing a refund",
    match: /refund|money back|reverse|reversal/i,
    answer: () => `You can refund all or part of any successful payment.

**How**
- Go to [Refunds](/v2/refunds) and choose **New refund**.
- Enter the payment reference, pick **Full** or **Partial**, and add a reason.

M-Pesa refunds usually reach the customer within minutes; card refunds can take 5–10 business days depending on the bank. A refund can't be larger than the original payment.`,
  },
  {
    title: "Handling disputes",
    match: /\b(disputes?|chargebacks?|fraud|claims?)\b/i,
    answer: (ctx) =>
      `${withData(
        ctx,
        (i) =>
          i.open_disputes === 0
            ? "You have no open disputes."
            : `You have **${i.open_disputes}** open dispute${i.open_disputes === 1 ? "" : "s"} that need attention.`,
        NO_DATA,
      )}

- Open [Disputes](/v2/disputes) to see each one and its deadline.
- Respond with proof of delivery or service: receipts, delivery notes, or messages with the customer.
- Unanswered disputes are decided in the customer's favour when the deadline passes.

Make sure [Settings → Contact](/v2/settings/contact) has the right dispute email so you hear about new ones straight away.`,
  },
  {
    title: "Sending transfers",
    match: /transfer|send money|recipient|pay (a |my )?(supplier|vendor|staff)/i,
    answer: () => `Transfers send money from your ICOLINK balance to someone else.

- Save the people you pay in [Recipients](/v2/transfer-recipients) — an M-Pesa number or a bank account.
- Send money from [Transfers](/v2/transfers/single).
- Every transfer is debited from your balance; check [Balance history](/v2/balance/history) to see what's available.`,
  },
  {
    title: "Recurring billing",
    match: /\b(subscri\w*|recurring|plans?|billing|instal\w*)\b/i,
    answer: () => `Recurring payments work in three parts:

- **[Plans](/v2/plans)** set the amount and how often to charge (monthly, quarterly or yearly).
- **[Subscribers](/v2/subscribers)** are customers on a plan.
- **[Subscriptions](/v2/subscriptions)** show each subscription's status and when it renews.

Create a plan first, then share its payment page or subscribe customers through the API.`,
  },
  {
    title: "Splitting payments",
    match: /split|subaccount|commission|share (of|the) payment|marketplace/i,
    answer: () => `Split payments send part of each payment to another account automatically.

- Add each partner as a [subaccount](/v2/subaccounts).
- Group them into a [transaction split](/v2/transaction-splits) with a percentage or flat share for each.
- Pass the split code when you initialise a payment, and ICOLINK divides it on settlement.`,
  },
  {
    title: "Integrating with the API",
    match: /\b(api|keys?|webhooks?|integrat\w*|developers?|sdk|callbacks?|code|plugins?)\b/i,
    answer: () => `Everything you need to connect is in [Developers](/v2/developers).

- **Keys:** use \`sk_test_…\` while building and \`sk_live_…\` once you go live. Secret keys are shown once — store them on your server, never in an app or website.
- **Webhooks:** add your endpoint URL to be told when payments succeed or fail, and send a test event to check it.
- **Docs:** request formats and examples are in the [API reference](/docs).`,
  },
  {
    title: "Team access",
    match: /\b(team|invite\w*|roles?|permissions?|staff|members?|colleagues?|users?)\b/i,
    answer: () => `Give colleagues their own sign-in instead of sharing yours.

- Invite people from [Settings → Team](/v2/settings/team).
- Choose what each person can see and do in [Settings → Roles](/v2/settings/roles) — for example, support staff can issue refunds but can't change payout accounts.`,
  },
  {
    title: "Securing your account",
    match: /2fa|two.?factor|password|security|secure|log ?in|sign ?in|authenticat|hack/i,
    answer: () => `**Recommended**
- Turn on two-factor authentication in [Settings → Authentication](/v2/settings/authentication). You'll enter a code from your authenticator app each time you sign in.
- Use a long password you don't use anywhere else.
- Review sign-ins and changes in [Audit logs](/v2/audit-logs).`,
  },
  {
    title: "Your customers",
    match: /\b(customers?|buyers?|clients?|payers?)\b/i,
    answer:
      () => `Everyone who pays you is listed in [Customers](/v2/customers), with how often they've paid and how much.

- Add a customer by email to invoice or subscribe them.
- Open a customer to see their payments.`,
  },
];

const GREETING = /^\s*(hi|hello|hey|habari|jambo|good (morning|afternoon|evening))\b/i;

export function reply(question: string, ctx: AssistantContext): Reply {
  if (GREETING.test(question) && question.trim().split(/\s+/).length <= 3) {
    return {
      title: "Getting started",
      text: `Hi! I can answer questions about ${ctx.business} using your live account data and ICOLINK's internet services.

**Try asking**
- What internet plans does ICOLINK offer?
- Where does ICOLINK provide coverage?
- How much did we collect this month?
- How do I pay my internet bill?`,
    };
  }

  const topic = TOPICS.find((t) => t.match.test(question));
  if (topic) return { title: topic.title, text: topic.answer(ctx) };

  return {
    title:
      question
        .trim()
        .replace(/[?.!]+$/, "")
        .slice(0, 48) || "New conversation",
    text: `I'm not sure about that one yet. I can help with:

- Internet plans, coverage and installation
- Bill collections, success rate and failed payments
- Payouts, settlements and your balance
- Refunds and disputes
- Payment channels (M-Pesa, Airtel Money, card)
- Subscriptions, API keys, team access and security

For anything else, call or WhatsApp **0703 126 213** or email **icolinktechnologies@gmail.com**.`,
  };
}

export const SUGGESTIONS = [
  "What internet plans does ICOLINK offer?",
  "Where does ICOLINK provide coverage?",
  "How much did we collect this period?",
  "How do I pay my internet bill?",
];
