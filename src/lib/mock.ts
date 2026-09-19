/**
 * UI-only fixtures. No network, no backend.
 * Every shape here mirrors a Laravel API Resource in `backend/app/Http/Resources`.
 * Swap these for TanStack Query calls to `VITE_API_URL` when the API is wired.
 */

export type PaymentStatus =
  | "CREATED"
  | "PENDING"
  | "PROCESSING"
  | "SUCCESS"
  | "FAILED"
  | "CANCELLED"
  | "EXPIRED"
  | "REFUNDED"
  | "PARTIALLY_REFUNDED";

export type Provider = "mpesa" | "airtel" | "card";

export interface Payment {
  id: string;
  reference: string;
  provider_reference: string | null;
  customer: string;
  amount: number; // minor units
  currency: "KES";
  fee_amount: number;
  net_amount: number;
  provider: Provider;
  status: PaymentStatus;
  created_at: string;
}

/** Money is always integer minor units, formatted only at the edge. */
export function formatMoney(minor: number, currency = "KES") {
  return `${currency} ${(minor / 100).toLocaleString("en-KE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

const providers = ["mpesa", "airtel", "card"] as const satisfies readonly Provider[];
const statuses = [
  "SUCCESS",
  "SUCCESS",
  "SUCCESS",
  "PENDING",
  "FAILED",
  "PROCESSING",
  "REFUNDED",
  "EXPIRED",
] as const satisfies readonly PaymentStatus[];
const emails = [
  "wanjiku@example.co.ke",
  "otieno@example.co.ke",
  "achieng@example.co.ke",
  "mutiso@example.co.ke",
  "kiplagat@example.co.ke",
] as const;

export const payments: Payment[] = Array.from({ length: 24 }, (_, i) => {
  const amount = (1250 + i * 731) * 100;
  const fee = Math.round(amount * 0.015) + 1000;
  return {
    id: `pay_01J${(920371 + i).toString(36).toUpperCase()}`,
    reference: `ORDER-${10234 + i}`,
    provider_reference: i % 5 === 3 ? null : `QHK${(72910 + i * 37).toString(36).toUpperCase()}`,
    customer: emails[i % emails.length]!,
    amount,
    currency: "KES" as const,
    fee_amount: fee,
    net_amount: amount - fee,
    provider: providers[i % providers.length]!,
    status: statuses[i % statuses.length]!,
    created_at: new Date(Date.UTC(2026, 8, 17, 9, 0) - i * 3.4e6).toISOString(),
  };
});

export const volumeSeries = [
  { day: "Mon", volume: 412000, count: 118 },
  { day: "Tue", volume: 508000, count: 143 },
  { day: "Wed", volume: 476000, count: 131 },
  { day: "Thu", volume: 631000, count: 176 },
  { day: "Fri", volume: 720400, count: 205 },
  { day: "Sat", volume: 388900, count: 97 },
  { day: "Sun", volume: 301500, count: 84 },
];

export const methodSplit = [
  { method: "M-Pesa", share: 68 },
  { method: "Airtel Money", share: 17 },
  { method: "Card", share: 15 },
];

export const payouts = [
  {
    id: "po_01JA2K",
    amount: 4_850_000,
    status: "PROCESSING",
    channel: "M-Pesa B2C",
    requested: "2026-09-17",
  },
  {
    id: "po_01J9ZX",
    amount: 12_300_000,
    status: "SUCCESS",
    channel: "Bank / Pesalink",
    requested: "2026-09-15",
  },
  {
    id: "po_01J9TT",
    amount: 2_100_000,
    status: "FAILED",
    channel: "M-Pesa B2C",
    requested: "2026-09-14",
  },
  {
    id: "po_01J9PQ",
    amount: 7_640_000,
    status: "REQUESTED",
    channel: "Bank / Pesalink",
    requested: "2026-09-13",
  },
];

export const settlements = [
  {
    id: "stl_0A91",
    period: "2026-09-16",
    gross: 18_420_000,
    fees: 296_300,
    net: 18_123_700,
    status: "SETTLED",
  },
  {
    id: "stl_0A90",
    period: "2026-09-15",
    gross: 15_110_000,
    fees: 241_900,
    net: 14_868_100,
    status: "SETTLED",
  },
  {
    id: "stl_0A89",
    period: "2026-09-14",
    gross: 9_905_000,
    fees: 158_800,
    net: 9_746_200,
    status: "PENDING",
  },
];

export const refunds = [
  {
    id: "rfd_77Q1",
    payment: "ORDER-10240",
    amount: 250_000,
    type: "FULL",
    status: "SUCCESS",
    created: "2026-09-16",
  },
  {
    id: "rfd_77P8",
    payment: "ORDER-10236",
    amount: 120_000,
    type: "PARTIAL",
    status: "PROCESSING",
    created: "2026-09-16",
  },
  {
    id: "rfd_77N4",
    payment: "ORDER-10229",
    amount: 89_900,
    type: "PARTIAL",
    status: "FAILED",
    created: "2026-09-15",
  },
];

export const paymentLinks = [
  {
    id: "lnk_abc123",
    title: "September retainer",
    amount: 4_500_000,
    uses: 12,
    status: "ACTIVE",
    expires: "2026-10-01",
  },
  {
    id: "lnk_ff8821",
    title: "Event ticket — Nairobi",
    amount: 350_000,
    uses: 248,
    status: "ACTIVE",
    expires: "2026-09-28",
  },
  {
    id: "lnk_92bb01",
    title: "Deposit invoice #88",
    amount: 1_000_000,
    uses: 1,
    status: "EXPIRED",
    expires: "2026-09-10",
  },
];

export const apiKeys = [
  {
    id: "key_live_1",
    label: "Production server",
    prefix: "pk_live_9f2c…",
    env: "live",
    created: "2026-06-02",
    lastUsed: "2 minutes ago",
    status: "ACTIVE",
  },
  {
    id: "key_test_1",
    label: "Sandbox",
    prefix: "pk_test_44ab…",
    env: "test",
    created: "2026-05-11",
    lastUsed: "1 hour ago",
    status: "ACTIVE",
  },
  {
    id: "key_test_2",
    label: "CI pipeline",
    prefix: "pk_test_7de1…",
    env: "test",
    created: "2026-04-01",
    lastUsed: "12 days ago",
    status: "REVOKED",
  },
];

export const webhookDeliveries = [
  {
    id: "evt_9912",
    event: "payment.success",
    url: "https://merchant.co.ke/hooks",
    code: 200,
    attempts: 1,
    status: "DELIVERED",
    at: "12:04:11",
  },
  {
    id: "evt_9911",
    event: "payment.failed",
    url: "https://merchant.co.ke/hooks",
    code: 500,
    attempts: 4,
    status: "RETRYING",
    at: "11:58:02",
  },
  {
    id: "evt_9910",
    event: "refund.success",
    url: "https://merchant.co.ke/hooks",
    code: 200,
    attempts: 1,
    status: "DELIVERED",
    at: "11:41:37",
  },
  {
    id: "evt_9908",
    event: "payout.failed",
    url: "https://merchant.co.ke/hooks",
    code: 0,
    attempts: 5,
    status: "EXHAUSTED",
    at: "10:12:55",
  },
];

export const merchants = [
  {
    id: "mch_01",
    name: "Duka Fresh Ltd",
    type: "Limited company",
    kyc: "APPROVED",
    env: "live",
    volume30d: 48_200_000,
    joined: "2026-03-04",
  },
  {
    id: "mch_02",
    name: "Safiri Travel",
    type: "Partnership",
    kyc: "PENDING",
    env: "test",
    volume30d: 0,
    joined: "2026-09-12",
  },
  {
    id: "mch_03",
    name: "Mkulima Agro",
    type: "Sole proprietor",
    kyc: "REVIEW",
    env: "test",
    volume30d: 1_150_000,
    joined: "2026-08-29",
  },
  {
    id: "mch_04",
    name: "Nuru Health",
    type: "Limited company",
    kyc: "REJECTED",
    env: "test",
    volume30d: 0,
    joined: "2026-07-19",
  },
];

export const reconciliationItems = [
  { id: "rec_1", internal: "ORDER-10240", provider: "QHK7281A", result: "MATCHED", delta: 0 },
  {
    id: "rec_2",
    internal: "ORDER-10238",
    provider: "—",
    result: "MISSING_PROVIDER",
    delta: -450_000,
  },
  { id: "rec_3", internal: "—", provider: "QHK7288C", result: "MISSING_INTERNAL", delta: 120_000 },
  {
    id: "rec_4",
    internal: "ORDER-10231",
    provider: "QHK7290Z",
    result: "AMOUNT_MISMATCH",
    delta: 5_000,
  },
  {
    id: "rec_5",
    internal: "ORDER-10225",
    provider: "QHK7291K",
    result: "STATUS_MISMATCH",
    delta: 0,
  },
];

export const auditLogs = [
  {
    id: "aud_5521",
    actor: "grace@pesaflow.io",
    action: "merchant_approved",
    resource: "mch_01",
    ip: "41.90.12.8",
    at: "2026-09-17 11:02",
  },
  {
    id: "aud_5520",
    actor: "system",
    action: "payout_failed",
    resource: "po_01J9TT",
    ip: "—",
    at: "2026-09-17 10:12",
  },
  {
    id: "aud_5519",
    actor: "dev@duka.co.ke",
    action: "api_key_revoked",
    resource: "key_test_2",
    ip: "197.232.4.19",
    at: "2026-09-16 18:44",
  },
  {
    id: "aud_5518",
    actor: "grace@pesaflow.io",
    action: "login_success",
    resource: "usr_09",
    ip: "41.90.12.8",
    at: "2026-09-16 08:01",
  },
];

export const kycQueue = [
  {
    id: "kyc_11",
    merchant: "Safiri Travel",
    docs: 4,
    submitted: "2026-09-12",
    risk: "LOW",
    status: "PENDING",
  },
  {
    id: "kyc_12",
    merchant: "Mkulima Agro",
    docs: 3,
    submitted: "2026-09-08",
    risk: "MEDIUM",
    status: "REVIEW",
  },
  {
    id: "kyc_13",
    merchant: "Nuru Health",
    docs: 2,
    submitted: "2026-07-20",
    risk: "HIGH",
    status: "REJECTED",
  },
];

export const customers = [
  {
    id: "cus_001",
    email: "wanjiku@example.co.ke",
    phone: "+254 7•• ••1 204",
    payments: 18,
    spend: 8_420_000,
    first: "2026-04-02",
  },
  {
    id: "cus_002",
    email: "otieno@example.co.ke",
    phone: "+254 7•• ••4 771",
    payments: 6,
    spend: 1_950_000,
    first: "2026-06-21",
  },
  {
    id: "cus_003",
    email: "achieng@example.co.ke",
    phone: "+254 7•• ••9 030",
    payments: 31,
    spend: 14_310_000,
    first: "2026-01-14",
  },
];

/* ------------------------------------------------------------------ */
/* Best-of-breed UI fixtures (Stripe + Adyen + Airwallex + Checkout)   */
/* ------------------------------------------------------------------ */

export type Currency = "KES" | "USD" | "EUR" | "GBP";

export interface Balance {
  currency: Currency;
  available: number; // minor units
  pending: number; // minor units
  account: string;
}

export const balances: Balance[] = [
  { currency: "KES", available: 18_123_700, pending: 4_902_400, account: "••4821 Equity" },
  { currency: "USD", available: 42_180_00, pending: 8_940_00, account: "••7734 Citi" },
  { currency: "EUR", available: 11_205_00, pending: 1_320_00, account: "••9910 Barclays" },
];

export interface FxRate {
  pair: string;
  from: Currency;
  to: Currency;
  rate: number;
  inverse: number;
  change: number; // 24h %
  updated: string;
}

export const fxRates: FxRate[] = [
  {
    pair: "USD/KES",
    from: "USD",
    to: "KES",
    rate: 129.25,
    inverse: 0.007737,
    change: 0.4,
    updated: "12s ago",
  },
  {
    pair: "EUR/KES",
    from: "EUR",
    to: "KES",
    rate: 139.84,
    inverse: 0.007151,
    change: -0.2,
    updated: "18s ago",
  },
  {
    pair: "GBP/KES",
    from: "GBP",
    to: "KES",
    rate: 163.41,
    inverse: 0.00612,
    change: 0.1,
    updated: "24s ago",
  },
  {
    pair: "USD/EUR",
    from: "USD",
    to: "EUR",
    rate: 0.9244,
    inverse: 1.0818,
    change: 0.3,
    updated: "9s ago",
  },
];

export function convertMinor(amountMinor: number, rate: number) {
  return (amountMinor / 100) * rate;
}

export interface ActivityEvent {
  id: string;
  kind: "payment" | "payout" | "webhook" | "kyc" | "refund" | "fx";
  title: string;
  detail: string;
  at: string;
}

export const activityFeed: ActivityEvent[] = [
  {
    id: "act_91",
    kind: "payment",
    title: "Payment succeeded",
    detail: "ORDER-10257 · M-Pesa · KES 12,481.00",
    at: "12s ago",
  },
  {
    id: "act_90",
    kind: "webhook",
    title: "Webhook delivered",
    detail: "payment.success → merchant.co.ke · 200 in 412ms",
    at: "1m ago",
  },
  {
    id: "act_89",
    kind: "fx",
    title: "FX conversion quoted",
    detail: "USD 2,400.00 → KES 310,200.00 @ 129.25",
    at: "6m ago",
  },
  {
    id: "act_88",
    kind: "payout",
    title: "Payout processing",
    detail: "po_01JA2K · M-Pesa B2C · KES 48,500.00",
    at: "19m ago",
  },
  {
    id: "act_87",
    kind: "refund",
    title: "Refund issued",
    detail: "rfd_77Q1 · ORDER-10240 · KES 2,500.00",
    at: "42m ago",
  },
  {
    id: "act_86",
    kind: "kyc",
    title: "KYC approved",
    detail: "Duka Fresh Ltd · limits raised to KES 50M/day",
    at: "1h ago",
  },
  {
    id: "act_85",
    kind: "payment",
    title: "Payment failed",
    detail: "ORDER-10251 · Card · declined_insufficient_funds",
    at: "1h ago",
  },
];

export interface TimelineEvent {
  at: string;
  label: string;
  detail: string;
  done: boolean;
}

export function paymentTimeline(p: Payment): TimelineEvent[] {
  const failed = p.status === "FAILED" || p.status === "EXPIRED" || p.status === "CANCELLED";
  const refunded = p.status === "REFUNDED" || p.status === "PARTIALLY_REFUNDED";
  const pending = p.status === "PENDING" || p.status === "PROCESSING" || p.status === "CREATED";
  return [
    {
      at: p.created_at,
      label: "Payment created",
      detail: `POST /api/v1/payments · ${p.reference}`,
      done: true,
    },
    {
      at: p.created_at,
      label: p.provider === "card" ? "Card authorized" : "STK push sent",
      detail: p.provider_reference ?? "awaiting provider reference",
      done: !pending || failed,
    },
    failed
      ? {
          at: p.created_at,
          label: "Payment failed",
          detail: "declined_by_provider · retry scheduled",
          done: true,
        }
      : {
          at: p.created_at,
          label: "Payment captured",
          detail: `net ${formatMoney(p.net_amount)} · fee ${formatMoney(p.fee_amount)}`,
          done: !pending,
        },
    {
      at: p.created_at,
      label: "Webhook delivered",
      detail: "payment.success → your endpoint · 200",
      done: !pending && !failed,
    },
    ...(refunded
      ? [
          {
            at: p.created_at,
            label: "Refund issued",
            detail: "ledger reversal posted",
            done: true,
          } as TimelineEvent,
        ]
      : []),
  ];
}

export const testCards = [
  {
    brand: "Visa",
    number: "4111 1111 1111 1111",
    expiry: "12/29",
    cvc: "Any 3 digits",
    result: "Always succeeds",
  },
  {
    brand: "Mastercard",
    number: "5555 5555 5555 4444",
    expiry: "12/29",
    cvc: "Any 3 digits",
    result: "Always succeeds",
  },
  {
    brand: "Visa",
    number: "4000 0000 0000 0002",
    expiry: "12/29",
    cvc: "Any 3 digits",
    result: "Always declines",
  },
  {
    brand: "M-Pesa sandbox",
    number: "254708374149",
    expiry: "STK auto-approve",
    cvc: "—",
    result: "Simulator number",
  },
];

export interface ApiLog {
  id: string;
  method: string;
  path: string;
  code: number;
  ms: number;
  at: string;
  key: string;
}

export const apiLogs: ApiLog[] = [
  {
    id: "req_7f21c9a",
    method: "POST",
    path: "/api/v1/payments",
    code: 201,
    ms: 184,
    at: "12:04:11",
    key: "sk_test_…44ab",
  },
  {
    id: "req_7f21b77",
    method: "GET",
    path: "/api/v1/payments/ORDER-10257/verify",
    code: 200,
    ms: 96,
    at: "12:03:48",
    key: "sk_test_…44ab",
  },
  {
    id: "req_7f219e2",
    method: "POST",
    path: "/api/v1/payouts",
    code: 422,
    ms: 61,
    at: "11:58:02",
    key: "sk_live_…9f2c",
  },
  {
    id: "req_7f218aa",
    method: "POST",
    path: "/api/v1/refunds",
    code: 201,
    ms: 142,
    at: "11:41:37",
    key: "sk_live_…9f2c",
  },
  {
    id: "req_7f215f0",
    method: "GET",
    path: "/api/v1/settlements?date=2026-09-16",
    code: 200,
    ms: 73,
    at: "10:12:55",
    key: "sk_live_…9f2c",
  },
];

export const onboardingSteps = [
  {
    id: "email",
    label: "Verify your work email",
    detail: "Confirmed 2026-09-12",
    done: true,
    to: "/dashboard/settings",
  },
  {
    id: "business",
    label: "Add business details",
    detail: "KRA PIN + directors",
    done: true,
    to: "/dashboard/settings",
  },
  {
    id: "kyc",
    label: "Complete KYC review",
    detail: "2 of 4 documents approved",
    done: false,
    to: "/dashboard/settings",
  },
  {
    id: "link",
    label: "Create your first payment link",
    detail: "No code needed",
    done: false,
    to: "/dashboard/payment-links",
  },
  {
    id: "live",
    label: "Go live",
    detail: "Limits rise to KES 50M/day",
    done: false,
    to: "/dashboard/developers",
  },
];
