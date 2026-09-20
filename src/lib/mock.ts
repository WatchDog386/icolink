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

export const disputes = [
  {
    id: "dsp_001",
    payment: "ORDER-10240",
    customer: "wanjiku@example.co.ke",
    amount: 250_000,
    status: "NEEDS_RESPONSE",
    reason: "Product not received",
    created: "2026-09-17",
  },
  {
    id: "dsp_002",
    payment: "ORDER-10236",
    customer: "otieno@example.co.ke",
    amount: 120_000,
    status: "UNDER_REVIEW",
    reason: "Duplicate charge",
    created: "2026-09-16",
  },
  {
    id: "dsp_003",
    payment: "ORDER-10229",
    customer: "achieng@example.co.ke",
    amount: 89_900,
    status: "WON",
    reason: "Fraudulent transaction",
    created: "2026-09-15",
  },
];

export const subaccounts = [
  {
    id: "sub_001",
    name: "Duka Fresh - Nairobi",
    email: "nairobi@dukafresh.co.ke",
    status: "ACTIVE",
    created: "2026-06-15",
  },
  {
    id: "sub_002",
    name: "Duka Fresh - Mombasa",
    email: "mombasa@dukafresh.co.ke",
    status: "ACTIVE",
    created: "2026-07-22",
  },
  {
    id: "sub_003",
    name: "Duka Fresh - Kisumu",
    email: "kisumu@dukafresh.co.ke",
    status: "PENDING",
    created: "2026-09-10",
  },
];

export const terminals = [
  {
    id: "trm_001",
    label: "Shop Counter #1",
    location: "Nairobi CBD",
    status: "ONLINE",
    lastSeen: "2 min ago",
  },
  {
    id: "trm_002",
    label: "Warehouse POS",
    location: "Industrial Area",
    status: "OFFLINE",
    lastSeen: "3 hours ago",
  },
  {
    id: "trm_003",
    label: "Pop-up Event",
    location: "Westlands Mall",
    status: "ONLINE",
    lastSeen: "1 min ago",
  },
];

export const subscribers = [
  {
    id: "sub_001",
    customer: "wanjiku@example.co.ke",
    email: "wanjiku@example.co.ke",
    plan: "Monthly Retainer",
    status: "ACTIVE",
    nextBilling: "2026-10-01",
  },
  {
    id: "sub_002",
    customer: "otieno@example.co.ke",
    email: "otieno@example.co.ke",
    plan: "Quarterly Support",
    status: "ACTIVE",
    nextBilling: "2026-10-15",
  },
  {
    id: "sub_003",
    customer: "achieng@example.co.ke",
    email: "achieng@example.co.ke",
    plan: "Annual License",
    status: "PAST_DUE",
    nextBilling: "2026-09-28",
  },
];

export const plans = [
  {
    id: "plan_001",
    name: "Monthly Retainer",
    amount: "KES 4,500.00",
    interval: "monthly",
    currency: "KES",
    subscribers: 12,
    status: "ACTIVE",
  },
  {
    id: "plan_002",
    name: "Quarterly Support",
    amount: "KES 12,000.00",
    interval: "quarterly",
    currency: "KES",
    subscribers: 8,
    status: "ACTIVE",
  },
  {
    id: "plan_003",
    name: "Annual License",
    amount: "KES 45,000.00",
    interval: "yearly",
    currency: "KES",
    subscribers: 24,
    status: "ACTIVE",
  },
];

export const subscriptions = [
  {
    id: "subs_001",
    customer: "wanjiku@example.co.ke",
    plan: "Monthly Retainer",
    status: "ACTIVE",
    currentPeriodEnd: "2026-10-01",
    cancelAt: null,
  },
  {
    id: "subs_002",
    customer: "otieno@example.co.ke",
    plan: "Quarterly Support",
    status: "ACTIVE",
    currentPeriodEnd: "2026-10-15",
    cancelAt: null,
  },
  {
    id: "subs_003",
    customer: "achieng@example.co.ke",
    plan: "Annual License",
    status: "PAST_DUE",
    currentPeriodEnd: "2026-09-28",
    cancelAt: "2026-09-28",
  },
];

export const products = [
  {
    id: "prod_001",
    name: "Website Development",
    description: "Custom business website with CMS",
    price: "KES 150,000.00",
    currency: "KES",
    active: true,
  },
  {
    id: "prod_002",
    name: "Mobile App Development",
    description: "Cross-platform mobile application",
    price: "KES 300,000.00",
    currency: "KES",
    active: true,
  },
  {
    id: "prod_003",
    name: "SEO Optimization",
    description: "Search engine optimization package",
    price: "KES 50,000.00",
    currency: "KES",
    active: false,
  },
];

export const storefronts = [
  {
    id: "store_001",
    name: "Duka Fresh Shop",
    slug: "duka-fresh",
    status: "LIVE",
    products: 12,
    created: "2026-07-15",
  },
  {
    id: "store_002",
    name: "Event Tickets",
    slug: "events",
    status: "DRAFT",
    products: 3,
    created: "2026-09-10",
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

export interface ComplianceStep {
  id: string;
  label: string;
  detail?: string;
  fields: ComplianceField[];
}

export interface ComplianceField {
  id: string;
  label: string;
  type: "text" | "select" | "textarea" | "number";
  required: boolean;
  options?: { value: string; label: string }[];
  placeholder?: string;
}

export interface ComplianceProfile {
  id: string;
  country: string;
  industry: string;
  category: string;
  tradingName: string;
  size: string;
  annualVolume: string;
  description: string;
  businessType: string;
}

export const complianceSteps: ComplianceStep[] = [
  {
    id: "profile",
    label: "Profile",
    detail: "Basic business information",
    fields: [
      { id: "country", label: "Country", type: "select", required: true, options: [{ value: "KE", label: "Kenya" }, { value: "UG", label: "Uganda" }, { value: "TZ", label: "Tanzania" }], placeholder: "Select country" },
      { id: "industry", label: "Industry", type: "select", required: true, options: [{ value: "digital", label: "Digital services" }, { value: "retail", label: "Retail" }, { value: "hospitality", label: "Hospitality" }, { value: "professional", label: "Professional services" }], placeholder: "Select industry" },
      { id: "category", label: "Category", type: "text", required: true, placeholder: "e.g. Web development and programming" },
      { id: "tradingName", label: "Trading name", type: "text", required: true, placeholder: "Business trading name" },
      { id: "size", label: "Size", type: "select", required: true, options: [{ value: "1-5", label: "1 - 5 people" }, { value: "6-20", label: "6 - 20 people" }, { value: "21-50", label: "21 - 50 people" }, { value: "51-200", label: "51 - 200 people" }, { value: "200+", label: "200+ people" }], placeholder: "Select size" },
      { id: "annualVolume", label: "Annual projected sales volume", type: "text", required: true, placeholder: "e.g. KES 100,000" },
      { id: "description", label: "Description", type: "textarea", required: true, placeholder: "Describe your business activities" },
      { id: "businessType", label: "Business type", type: "select", required: true, options: [{ value: "starter", label: "Starter Business" }, { value: "growth", label: "Growth Business" }, { value: "enterprise", label: "Enterprise" }], placeholder: "Select business type" },
    ],
  },
  {
    id: "contact",
    label: "Contact",
    detail: "Primary contact information",
    fields: [
      { id: "contactName", label: "Contact name", type: "text", required: true, placeholder: "Full name" },
      { id: "contactEmail", label: "Email", type: "text", required: true, placeholder: "email@company.com" },
      { id: "contactPhone", label: "Phone", type: "text", required: true, placeholder: "+254 7xx xxx xxx" },
      { id: "address", label: "Physical address", type: "textarea", required: true, placeholder: "Street, City, County" },
      { id: "website", label: "Website", type: "text", required: false, placeholder: "https://company.com" },
    ],
  },
  {
    id: "owner",
    label: "Owner",
    detail: "Beneficial owner details",
    fields: [
      { id: "ownerName", label: "Owner name", type: "text", required: true, placeholder: "Full legal name" },
      { id: "ownerIdType", label: "ID type", type: "select", required: true, options: [{ value: "national_id", label: "National ID" }, { value: "passport", label: "Passport" }], placeholder: "Select ID type" },
      { id: "ownerIdNumber", label: "ID number", type: "text", required: true, placeholder: "ID/passport number" },
      { id: "ownerDob", label: "Date of birth", type: "text", required: true, placeholder: "YYYY-MM-DD" },
      { id: "ownerNationality", label: "Nationality", type: "text", required: true, placeholder: "Kenyan" },
      { id: "ownershipPercent", label: "Ownership %", type: "number", required: true, placeholder: "100" },
    ],
  },
  {
    id: "account",
    label: "Account",
    detail: "Bank account for settlements",
    fields: [
      { id: "bankName", label: "Bank name", type: "select", required: true, options: [{ value: "equity", label: "Equity Bank" }, { value: "kcb", label: "KCB" }, { value: "coop", label: "Co-operative Bank" }, { value: "abs", label: "ABSA" }, { value: "standard", label: "Standard Chartered" }], placeholder: "Select bank" },
      { id: "accountName", label: "Account name", type: "text", required: true, placeholder: "As on bank records" },
      { id: "accountNumber", label: "Account number", type: "text", required: true, placeholder: "Account number" },
      { id: "branchCode", label: "Branch code", type: "text", required: true, placeholder: "Branch/sort code" },
      { id: "accountType", label: "Account type", type: "select", required: true, options: [{ value: "current", label: "Current" }, { value: "savings", label: "Savings" }], placeholder: "Select type" },
    ],
  },
  {
    id: "agreement",
    label: "Service agreement",
    detail: "Terms and compliance agreements",
    fields: [
      { id: "termsAccepted", label: "Terms of service", type: "text", required: true, placeholder: "Accept terms" },
      { id: "privacyAccepted", label: "Privacy policy", type: "text", required: true, placeholder: "Accept privacy policy" },
      { id: "amlAcknowledged", label: "AML compliance", type: "text", required: true, placeholder: "Acknowledge AML obligations" },
      { id: "dataProcessing", label: "Data processing agreement", type: "text", required: true, placeholder: "Accept DPA" },
    ],
  },
];

export const initialComplianceProfile: ComplianceProfile = {
  id: "prof_001",
  country: "KE",
  industry: "digital",
  category: "Web development and programming",
  tradingName: "Invotech solutions",
  size: "1-5",
  annualVolume: "KES 100,000",
  description: "Invotech Solutions is a Nairobi-based freelance digital solutions business specializing in custom website development, mobile applications, and software solutions for businesses and individuals. We help clients build modern, responsive, and scalable digital products including business websites, web applications, e-commerce platforms, and custom software systems tailored to their needs. Our services focus on delivering reliable, user-friendly, and high-performance technology solutions for startups, small businesses, and growing brands.",
  businessType: "starter",
};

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
