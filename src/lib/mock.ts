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
  currency: string;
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
    created_at: new Date(Date.UTC(2026, 8, 17, 9, 0) - i * 108e6).toISOString(),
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
    account: "M-Pesa · 0712 ••• 204",
    requested: "2026-09-17",
    transactions: 38,
  },
  {
    id: "po_01J9ZX",
    amount: 12_300_000,
    status: "SUCCESS",
    channel: "Bank / Pesalink",
    account: "Equity Bank · ••4821",
    requested: "2026-09-15",
    transactions: 96,
  },
  {
    id: "po_01J9TT",
    amount: 2_100_000,
    status: "FAILED",
    channel: "M-Pesa B2C",
    account: "M-Pesa · 0712 ••• 204",
    requested: "2026-09-14",
    transactions: 17,
  },
  {
    id: "po_01J9PQ",
    amount: 7_640_000,
    status: "REQUESTED",
    channel: "Bank / Pesalink",
    account: "Equity Bank · ••4821",
    requested: "2026-09-13",
    transactions: 61,
  },
  {
    id: "po_01J9KM",
    amount: 9_215_000,
    status: "SUCCESS",
    channel: "Bank / Pesalink",
    account: "Equity Bank · ••4821",
    requested: "2026-09-12",
    transactions: 74,
  },
  {
    id: "po_01J9FD",
    amount: 5_480_000,
    status: "SUCCESS",
    channel: "M-Pesa B2C",
    account: "M-Pesa · 0712 ••• 204",
    requested: "2026-09-11",
    transactions: 45,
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

export interface Refund {
  id: string;
  payment: string;
  customer: string;
  email: string;
  amount: number;
  transactionAmount: number;
  type: string;
  status: string;
  channel: string;
  rrn: string | null;
  initiatedBy: string;
  created: string;
  refundedAt: string | null;
  customerNote: string;
  merchantNote: string;
  /** Why a refund is stuck, when it needs the merchant's help. */
  issue: string | null;
}

export const refunds: Refund[] = [
  {
    id: "rfd_77Q1",
    payment: "ORDER-10240",
    customer: "Brian Otieno",
    email: "otieno@example.co.ke",
    amount: 563_600,
    transactionAmount: 563_600,
    type: "FULL",
    status: "PROCESSED",
    channel: "M-Pesa",
    rrn: "SIG4K7PQ2L",
    initiatedBy: "grace@ICOLINK.io",
    created: "2026-09-16T10:52:00Z",
    refundedAt: "2026-09-16T10:53:00Z",
    customerNote: "Refund for transaction ORDER-10240",
    merchantNote: "Order cancelled before dispatch",
    issue: null,
  },
  {
    id: "rfd_77P8",
    payment: "ORDER-10236",
    customer: "Achieng Odhiambo",
    email: "achieng@example.co.ke",
    amount: 120_000,
    transactionAmount: 271_200,
    type: "PARTIAL",
    status: "PENDING",
    channel: "Card",
    rrn: null,
    initiatedBy: "grace@ICOLINK.io",
    created: "2026-09-16T08:14:00Z",
    refundedAt: null,
    customerNote: "Refund for transaction ORDER-10236",
    merchantNote: "Two items were out of stock",
    issue: null,
  },
  {
    id: "rfd_77N4",
    payment: "ORDER-10244",
    customer: "Wanjiku Kamau",
    email: "wanjiku@example.co.ke",
    amount: 856_000,
    transactionAmount: 856_000,
    type: "FULL",
    status: "NEEDS_ATTENTION",
    channel: "Airtel Money",
    rrn: null,
    initiatedBy: "ICOLINK",
    created: "2026-09-15T13:20:00Z",
    refundedAt: null,
    customerNote: "Refund for transaction ORDER-10244",
    merchantNote: "Duplicate order",
    issue:
      "The customer's Airtel Money line is no longer active. Retry the refund to their bank account.",
  },
  {
    id: "rfd_77K9",
    payment: "ORDER-10248",
    customer: "Faith Kiplagat",
    email: "kiplagat@example.co.ke",
    amount: 1_148_400,
    transactionAmount: 1_148_400,
    type: "FULL",
    status: "PROCESSED",
    channel: "Card",
    rrn: "638512004417",
    initiatedBy: "peter@icolink.co.ke",
    created: "2026-09-11T16:05:00Z",
    refundedAt: "2026-09-12T09:30:00Z",
    customerNote: "Refund for transaction ORDER-10248",
    merchantNote: "Client cancelled installation",
    issue: null,
  },
];

export const paymentLinks = [
  {
    id: "lnk_abc123",
    title: "ICOLINK Internet",
    type: "Payment",
    amount: null as number | null,
    slug: "icolink",
    payments: 248,
    status: "ACTIVE",
    created: "2026-02-11",
    description: "Pay your ICOLINK internet bill with M-Pesa, Airtel Money or card.",
  },
  {
    id: "lnk_ff8821",
    title: "Home Fibre 8 Mbps",
    type: "Subscription",
    amount: 150_000 as number | null,
    slug: "veg-box",
    payments: 42,
    status: "ACTIVE",
    created: "2026-03-14",
    description: "8 Mbps home internet for browsing, streaming and connected homes.",
  },
  {
    id: "lnk_31c7aa",
    title: "Installation fee",
    type: "Payment",
    amount: 350_000 as number | null,
    slug: "stall-fee",
    payments: 31,
    status: "ACTIVE",
    created: "2026-07-01",
    description: "One-off professional internet installation and router setup.",
  },
  {
    id: "lnk_7d20e4",
    title: "Mesh WiFi & routers",
    type: "Product",
    amount: null as number | null,
    slug: "wifi",
    payments: 12,
    status: "ACTIVE",
    created: "2026-08-20",
    description: "Choose a WiFi mesh unit or router and we will deliver it.",
  },
  {
    id: "lnk_92bb01",
    title: "Festive installation deposits",
    type: "Payment",
    amount: 100_000 as number | null,
    slug: "easter",
    payments: 64,
    status: "INACTIVE",
    created: "2026-03-02",
    description: "Deposit for festive-season internet installations.",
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
    name: "ICOLINK Technologies Ltd",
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
    payment: "ORDER-10242",
    customer: "Daniel Mutiso",
    email: "mutiso@example.co.ke",
    amount: 709_800,
    category: "Chargeback",
    reason: "Product not received",
    status: "NEEDS_RESPONSE",
    created: "2026-09-17",
    dueBy: "2026-09-24" as string | null,
    resolvedAt: null as string | null,
  },
  {
    id: "dsp_002",
    payment: "ORDER-10243",
    customer: "Faith Kiplagat",
    email: "kiplagat@example.co.ke",
    amount: 782_900,
    category: "Fraud claim",
    reason: "Customer says they did not authorise this M-Pesa payment",
    status: "UNDER_REVIEW",
    created: "2026-09-16",
    dueBy: null as string | null,
    resolvedAt: null as string | null,
  },
  {
    id: "dsp_003",
    payment: "ORDER-10234",
    customer: "Wanjiku Kamau",
    email: "wanjiku@example.co.ke",
    amount: 125_000,
    category: "Chargeback",
    reason: "Duplicate charge",
    status: "WON",
    created: "2026-09-10",
    dueBy: null as string | null,
    resolvedAt: "2026-09-15" as string | null,
  },
  {
    id: "dsp_004",
    payment: "ORDER-10235",
    customer: "Brian Otieno",
    email: "otieno@example.co.ke",
    amount: 198_100,
    category: "Chargeback",
    reason: "Item not as described",
    status: "LOST",
    created: "2026-09-02",
    dueBy: null as string | null,
    resolvedAt: "2026-09-09" as string | null,
  },
];

export const subaccounts = [
  {
    id: "sub_001",
    name: "ICOLINK - Nyahururu",
    email: "nyahururu@icolink.co.ke",
    bank: "Equity Bank Kenya",
    account: "••••4821",
    split: 80,
    code: "ACCT_5m1fzvc6kgb6e0h",
    status: "ACTIVE",
    created: "2026-06-15",
  },
  {
    id: "sub_002",
    name: "ICOLINK - Ol Kalou",
    email: "olkalou@icolink.co.ke",
    bank: "KCB Bank Kenya",
    account: "••••1190",
    split: 80,
    code: "ACCT_dk0mv2jox31qheh",
    status: "ACTIVE",
    created: "2026-07-22",
  },
  {
    id: "sub_003",
    name: "ICOLINK - Maralal",
    email: "maralal@icolink.co.ke",
    bank: "Co-operative Bank of Kenya",
    account: "••••7302",
    split: 70,
    code: "ACCT_8qw2xnf4ld7ta1r",
    status: "ACTIVE",
    created: "2026-08-01",
  },
  {
    id: "sub_004",
    name: "Nyahururu Cyber Hub",
    email: "pay@nyahururucyber.co.ke",
    bank: "NCBA Bank Kenya",
    account: "••••5518",
    split: 60,
    code: "ACCT_p3z9c0vbe6yk2ms",
    status: "PENDING",
    created: "2026-09-10",
  },
];

export const terminals = [
  {
    id: "trm_001",
    label: "Nyahururu Office",
    serial: "2232LK37",
    location: "Nyahururu",
    status: "ONLINE",
    lastSeen: "2 min ago",
    battery: 82,
  },
  {
    id: "trm_002",
    label: "Ol Kalou Agent Point",
    serial: "2232LK08",
    location: "Ol Kalou",
    status: "OFFLINE",
    lastSeen: "3 hours ago",
    battery: 14,
  },
  {
    id: "trm_003",
    label: "Ma4 Community Point",
    serial: "2232LK05",
    location: "Ma4",
    status: "ONLINE",
    lastSeen: "1 min ago",
    battery: 67,
  },
  {
    id: "trm_004",
    label: "Maralal Agent Point",
    serial: "2232SC04",
    location: "Maralal",
    status: "ONLINE",
    lastSeen: "6 min ago",
    battery: 91,
  },
  {
    id: "trm_005",
    label: "Unnamed",
    serial: "20332863",
    location: "Not assigned",
    status: "OFFLINE",
    lastSeen: "Never",
    battery: 0,
  },
];

/** Paystack-style virtual terminals: a till code plus a printable QR poster. */
export const virtualTerminals = [
  {
    id: "vt_001",
    name: "Front counter",
    code: "9880388720",
    status: "ACTIVE",
    destination: "ICOLINK (main account)",
    staff: 2,
    created: "2026-08-02",
  },
  {
    id: "vt_002",
    name: "Delivery riders",
    code: "9880388735",
    status: "ACTIVE",
    destination: "ICOLINK - Nyahururu",
    staff: 6,
    created: "2026-08-14",
  },
  {
    id: "vt_003",
    name: "Gikomba market stall",
    code: "9880388741",
    status: "INACTIVE",
    destination: "ICOLINK (main account)",
    staff: 1,
    created: "2026-09-01",
  },
];

export const subscribers = [
  {
    id: "sbr_001",
    customer: "Wanjiku Kamau",
    email: "wanjiku@example.co.ke",
    plan: "Home Fibre 8 Mbps",
    subscriptions: 1,
    spent: 3_300_000,
    status: "ACTIVE",
    nextBilling: "2026-09-24",
    since: "2026-05-02",
  },
  {
    id: "sbr_002",
    customer: "Brian Otieno",
    email: "otieno@example.co.ke",
    plan: "Business Fibre 30 Mbps",
    subscriptions: 1,
    spent: 2_700_000,
    status: "ACTIVE",
    nextBilling: "2026-10-01",
    since: "2026-04-01",
  },
  {
    id: "sbr_003",
    customer: "Achieng Odhiambo",
    email: "achieng@example.co.ke",
    plan: "Office Fibre 30 Mbps",
    subscriptions: 1,
    spent: 8_400_000,
    status: "ATTENTION",
    nextBilling: "2026-09-20",
    since: "2026-02-20",
  },
  {
    id: "sbr_004",
    customer: "Daniel Mutiso",
    email: "mutiso@example.co.ke",
    plan: "Home Fibre 8 Mbps",
    subscriptions: 1,
    spent: 2_100_000,
    status: "NON_RENEWING",
    nextBilling: "2026-09-21",
    since: "2026-06-15",
  },
  {
    id: "sbr_005",
    customer: "Faith Kiplagat",
    email: "kiplagat@example.co.ke",
    plan: "Quarterly Business Fibre",
    subscriptions: 2,
    spent: 3_650_000,
    status: "ACTIVE",
    nextBilling: "2026-11-03",
    since: "2026-08-03",
  },
];

export const plans = [
  {
    id: "plan_001",
    code: "PLN_gx2wn530m0i3w3m",
    name: "Home Fibre 8 Mbps",
    amount: 150_000,
    interval: "weekly",
    currency: "KES",
    subscribers: 42,
    revenue: 18_900_000,
    status: "ACTIVE",
    created: "2026-03-14",
  },
  {
    id: "plan_002",
    code: "PLN_7ahb1f0q2kt5dze",
    name: "Business Fibre 30 Mbps",
    amount: 450_000,
    interval: "monthly",
    currency: "KES",
    subscribers: 18,
    revenue: 24_300_000,
    status: "ACTIVE",
    created: "2026-02-01",
  },
  {
    id: "plan_003",
    code: "PLN_c9m4w2e8nv6r1yx",
    name: "Office Fibre 30 Mbps",
    amount: 1_200_000,
    interval: "monthly",
    currency: "KES",
    subscribers: 6,
    revenue: 43_200_000,
    status: "ACTIVE",
    created: "2026-01-20",
  },
  {
    id: "plan_004",
    code: "PLN_q1s8j3u7lf0d4gb",
    name: "Quarterly Business Fibre",
    amount: 2_800_000,
    interval: "quarterly",
    currency: "KES",
    subscribers: 4,
    revenue: 11_200_000,
    status: "ACTIVE",
    created: "2026-05-11",
  },
  {
    id: "plan_005",
    code: "PLN_e5v2k9h6c3p8tzw",
    name: "Festive Fibre Offer",
    amount: 850_000,
    interval: "annually",
    currency: "KES",
    subscribers: 0,
    revenue: 5_950_000,
    status: "ARCHIVED",
    created: "2025-11-15",
  },
];

export const subscriptions = [
  {
    id: "subs_001",
    code: "SUB_vsyqdmlzble3uii",
    customer: "Wanjiku Kamau",
    email: "wanjiku@example.co.ke",
    plan: "Home Fibre 8 Mbps",
    amount: 150_000,
    status: "ACTIVE",
    nextPayment: "2026-09-24" as string | null,
    created: "2026-05-02",
  },
  {
    id: "subs_002",
    code: "SUB_0k3m8x2qw9ht7lp",
    customer: "Brian Otieno",
    email: "otieno@example.co.ke",
    plan: "Business Fibre 30 Mbps",
    amount: 450_000,
    status: "ACTIVE",
    nextPayment: "2026-10-01" as string | null,
    created: "2026-04-01",
  },
  {
    id: "subs_003",
    code: "SUB_4n7c1v5b9z2dxqe",
    customer: "Achieng Odhiambo",
    email: "achieng@example.co.ke",
    plan: "Office Fibre 30 Mbps",
    amount: 1_200_000,
    status: "ATTENTION",
    nextPayment: "2026-09-20" as string | null,
    created: "2026-02-20",
  },
  {
    id: "subs_004",
    code: "SUB_8r2t6y0u4i1opas",
    customer: "Daniel Mutiso",
    email: "mutiso@example.co.ke",
    plan: "Home Fibre 8 Mbps",
    amount: 150_000,
    status: "NON_RENEWING",
    nextPayment: "2026-09-21" as string | null,
    created: "2026-06-15",
  },
  {
    id: "subs_005",
    code: "SUB_2d5f8g1h4j7klzx",
    customer: "Faith Kiplagat",
    email: "kiplagat@example.co.ke",
    plan: "Quarterly Business Fibre",
    amount: 2_800_000,
    status: "ACTIVE",
    nextPayment: "2026-11-03" as string | null,
    created: "2026-08-03",
  },
  {
    id: "subs_006",
    code: "SUB_6c9v3b7n1m5qwer",
    customer: "Wanjiru Njoroge",
    email: "njoroge@example.co.ke",
    plan: "Business Fibre 30 Mbps",
    amount: 450_000,
    status: "CANCELLED",
    nextPayment: null as string | null,
    created: "2026-01-10",
  },
  {
    id: "subs_007",
    code: "SUB_1a4s7d0f3g6hjkl",
    customer: "Kevin Mwangi",
    email: "mwangi@example.co.ke",
    plan: "Festive Fibre Offer",
    amount: 850_000,
    status: "COMPLETED",
    nextPayment: null as string | null,
    created: "2025-12-01",
  },
];

export const products = [
  {
    id: "prod_001",
    name: "4G LTE Router",
    price: 25_000,
    stock: 40 as number | null,
    sold: 186,
    kind: "fruit",
  },
  {
    id: "prod_002",
    name: "WiFi 6 Mesh Unit",
    price: 32_000,
    stock: 24 as number | null,
    sold: 94,
    kind: "juice",
  },
  {
    id: "prod_003",
    name: "Home Fibre 8 Mbps",
    price: 150_000,
    stock: null as number | null,
    sold: 312,
    kind: "veg",
  },
  {
    id: "prod_004",
    name: "Outdoor CPE Antenna",
    price: 55_000,
    stock: 0 as number | null,
    sold: 141,
    kind: "eggs",
  },
  {
    id: "prod_005",
    name: "Installation & Setup",
    price: 98_000,
    stock: 15 as number | null,
    sold: 58,
    kind: "grain",
  },
  {
    id: "prod_006",
    name: "CCTV Camera Kit",
    price: 12_000,
    stock: 60 as number | null,
    sold: 402,
    kind: "dairy",
  },
];

export const storefronts = [
  {
    id: "store_001",
    name: "ICOLINK Internet Shop",
    slug: "icolink",
    status: "PUBLISHED",
    products: ["prod_001", "prod_002", "prod_003", "prod_005", "prod_006"],
    created: "2026-07-15",
    description: "ICOLINK internet plans, routers and installation add-ons.",
  },
  {
    id: "store_002",
    name: "Festive Fibre Offers",
    slug: "wifi",
    status: "DRAFT",
    products: ["prod_002", "prod_004"],
    created: "2026-09-10",
    description: "Festive internet and WiFi upgrade offers.",
  },
];

export const auditLogs = [
  {
    id: "aud_5526",
    actor: "Grace Wanjiru",
    email: "grace@ICOLINK.io",
    action: "page.create",
    activity: "created a new payment link - Home Fibre 8 Mbps",
    ip: "41.90.12.8",
    userAgent: "Chrome 140 on Windows",
    at: "2026-09-17T11:02:00+03:00",
  },
  {
    id: "aud_5525",
    actor: "Grace Wanjiru",
    email: "grace@ICOLINK.io",
    action: "refund.create",
    activity: "initiated a refund of KES 5,636.00 on ORDER-10240",
    ip: "41.90.12.8",
    userAgent: "Chrome 140 on Windows",
    at: "2026-09-16T13:52:00+03:00",
  },
  {
    id: "aud_5524",
    actor: "Peter Kariuki",
    email: "peter@icolink.co.ke",
    action: "subaccount.update",
    activity: "updated the split on subaccount ICOLINK - Nyahururu to 80%",
    ip: "197.232.4.19",
    userAgent: "Safari 18 on macOS",
    at: "2026-09-16T09:40:00+03:00",
  },
  {
    id: "aud_5523",
    actor: "dev@icolink.co.ke",
    email: "dev@icolink.co.ke",
    action: "api_key.revoke",
    activity: "revoked a test secret key ending in 3f9a",
    ip: "197.232.4.19",
    userAgent: "Firefox 131 on Ubuntu",
    at: "2026-09-15T18:44:00+03:00",
  },
  {
    id: "aud_5522",
    actor: "Grace Wanjiru",
    email: "grace@ICOLINK.io",
    action: "team.invite",
    activity: "invited dev@icolink.co.ke to the team as a Developer",
    ip: "41.90.12.8",
    userAgent: "Chrome 140 on Windows",
    at: "2026-09-15T17:10:00+03:00",
  },
  {
    id: "aud_5521",
    actor: "Mercy Chebet",
    email: "mercy@icolink.co.ke",
    action: "customer.blacklist",
    activity: "blacklisted customer fraud.test@example.com",
    ip: "105.163.1.77",
    userAgent: "Chrome 140 on Android",
    at: "2026-09-14T12:05:00+03:00",
  },
  {
    id: "aud_5520",
    actor: "Grace Wanjiru",
    email: "grace@ICOLINK.io",
    action: "session.login",
    activity: "logged in",
    ip: "41.90.12.8",
    userAgent: "Chrome 140 on Windows",
    at: "2026-09-14T08:01:00+03:00",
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
    code: "CUS_w7k2p9xq1mz4",
    name: "Wanjiku Kamau",
    email: "wanjiku@example.co.ke",
    phone: "+254 712 ••• 204" as string | null,
    payments: 18,
    spend: 8_420_000,
    first: "2026-04-02",
    blacklisted: false,
  },
  {
    id: "cus_002",
    code: "CUS_o4t8n2vz6cq1",
    name: "Brian Otieno",
    email: "otieno@example.co.ke",
    phone: "+254 722 ••• 771" as string | null,
    payments: 6,
    spend: 1_950_000,
    first: "2026-06-21",
    blacklisted: false,
  },
  {
    id: "cus_003",
    code: "CUS_a9c3h5e1lw8r",
    name: "Achieng Odhiambo",
    email: "achieng@example.co.ke",
    phone: "+254 733 ••• 030" as string | null,
    payments: 31,
    spend: 14_310_000,
    first: "2026-01-14",
    blacklisted: false,
  },
  {
    id: "cus_004",
    code: "CUS_m2u6t0s4o9kd",
    name: "Daniel Mutiso",
    email: "mutiso@example.co.ke",
    phone: null as string | null,
    payments: 9,
    spend: 4_806_000,
    first: "2026-03-08",
    blacklisted: false,
  },
  {
    id: "cus_005",
    code: "CUS_k5p1l7g3a2vn",
    name: "Faith Kiplagat",
    email: "kiplagat@example.co.ke",
    phone: "+254 710 ••• 918" as string | null,
    payments: 12,
    spend: 6_275_000,
    first: "2026-02-27",
    blacklisted: false,
  },
  {
    id: "cus_006",
    code: "CUS_f0r8d4t2e6sx",
    name: "Fraud Test",
    email: "fraud.test@example.com",
    phone: null as string | null,
    payments: 0,
    spend: 0,
    first: "2026-09-14",
    blacklisted: true,
  },
];

/** Display name for a payment's customer email, from the directory above. */
/** A display name from an email address ("otieno@…" → "Otieno"); "—" when unknown. */
export function customerName(email: string | null | undefined) {
  if (!email) return "—";
  // "njeri.wambui@gmail.com" reads as "Njeri Wambui".
  const local = email.split("@")[0] ?? email;
  return local
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function channelLabel(provider: Provider | string | null | undefined) {
  if (!provider) return "—";
  return provider === "mpesa"
    ? "M-Pesa"
    : provider === "airtel"
      ? "Airtel Money"
      : provider === "card"
        ? "Card"
        : provider;
}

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
    detail: "ICOLINK Technologies Ltd · limits raised to KES 50M/day",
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

/**
 * What the payment record shows, and nothing more: when it was created,
 * whether the provider acknowledged it, and how it ended.
 */
export function paymentTimeline(p: Payment): TimelineEvent[] {
  const failed = p.status === "FAILED" || p.status === "EXPIRED" || p.status === "CANCELLED";
  const refunded = p.status === "REFUNDED" || p.status === "PARTIALLY_REFUNDED";
  const pending = p.status === "PENDING" || p.status === "PROCESSING" || p.status === "CREATED";
  const channel = channelLabel(p.provider);
  return [
    {
      at: p.created_at,
      label: "Payment created",
      detail: p.reference,
      done: true,
    },
    {
      at: p.created_at,
      label: `Sent to ${channel}`,
      detail: p.provider_reference ?? "Waiting for the provider's reference",
      done: Boolean(p.provider_reference),
    },
    failed
      ? {
          at: p.created_at,
          label: "Payment failed",
          detail: `${channel} did not complete the payment`,
          done: true,
        }
      : {
          at: p.created_at,
          label: pending ? "Waiting for the customer" : "Payment captured",
          detail: `Net ${formatMoney(p.net_amount, p.currency)} · fee ${formatMoney(p.fee_amount, p.currency)}`,
          done: !pending,
        },
    ...(refunded
      ? [{ at: p.created_at, label: "Refunded", detail: "Returned to the customer", done: true }]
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
    to: "/dashboard/compliance",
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

/* ------------------------------------------------------------------ */
/* Paystack-parity fixtures: home analytics, splits, orders, invoices  */
/* ------------------------------------------------------------------ */

/** Daily revenue for the Home chart: 30 days ending 17 Sep 2026. */
export const dailyVolume = Array.from({ length: 30 }, (_, i) => {
  const date = new Date(Date.UTC(2026, 8, 17 - 29 + i));
  // Busier on Fridays and Saturdays, quiet on Sundays, like a busy internet provider.
  const base = [9, 14, 16, 15, 18, 22, 20][date.getUTCDay()]!;
  const wobble = ((i * 37) % 11) - 5;
  const volume = (base * 1000 + wobble * 700) * 100;
  return {
    date: date.toISOString().slice(0, 10),
    volume,
    count: Math.round(volume / 100 / 850),
  };
});

/** Why payments failed, by provider result code. */
export const paymentIssues = [
  { reason: "Customer cancelled the M-Pesa prompt", code: "1032", count: 14 },
  { reason: "M-Pesa prompt timed out", code: "1037", count: 9 },
  { reason: "Insufficient funds", code: "1", count: 6 },
  { reason: "Card declined by the bank", code: "05", count: 4 },
  { reason: "Wrong M-Pesa PIN", code: "2001", count: 2 },
];

export interface SplitAccount {
  subaccount: string;
  /** Percent for a percentage split, minor units for a flat split. */
  share: number;
}

export const transactionSplits = [
  {
    id: "spl_001",
    code: "SPL_f97ead0a1c",
    name: "Nyahururu branch",
    type: "percentage" as "percentage" | "flat",
    currency: "KES",
    active: true,
    dynamic: false,
    bearer: "all",
    accounts: [
      { subaccount: "sub_001", share: 20 },
      { subaccount: "sub_003", share: 20 },
    ] as SplitAccount[],
    transactions: 128,
    created: "2026-06-20",
  },
  {
    id: "spl_002",
    code: "SPL_c1b3e88d2f",
    name: "Field agents",
    type: "flat" as "percentage" | "flat",
    currency: "KES",
    active: true,
    dynamic: false,
    bearer: "account",
    accounts: [
      { subaccount: "sub_003", share: 5_000 },
      { subaccount: "sub_004", share: 7_500 },
    ] as SplitAccount[],
    transactions: 44,
    created: "2026-08-05",
  },
  {
    id: "spl_003",
    code: "SPL_9a7c2e1f4b",
    name: "Plan-specific splits",
    type: "percentage" as "percentage" | "flat",
    currency: "KES",
    active: true,
    dynamic: true,
    bearer: "all-proportional",
    accounts: [{ subaccount: "sub_002", share: 30 }] as SplitAccount[],
    transactions: 17,
    created: "2026-08-28",
  },
  {
    id: "spl_004",
    code: "SPL_0d4e6b2a7e",
    name: "Old Ol Kalou split",
    type: "percentage" as "percentage" | "flat",
    currency: "KES",
    active: false,
    dynamic: false,
    bearer: "all",
    accounts: [{ subaccount: "sub_002", share: 50 }] as SplitAccount[],
    transactions: 203,
    created: "2026-03-02",
  },
];

export const orders = [
  {
    id: "117919",
    storefront: "ICOLINK Internet Shop",
    customer: "Wanjiku Kamau",
    email: "wanjiku@example.co.ke",
    phone: "+254 712 ••• 204",
    items: [
      { product: "4G LTE Router", qty: 2, price: 25_000 },
      { product: "CCTV Camera Kit", qty: 3, price: 12_000 },
    ],
    shipping: 20_000,
    status: "DELIVERED",
    address: "Nyahururu",
    created: "2026-09-16T10:12:00+03:00",
    deliveredAt: "2026-09-16T15:40:00+03:00" as string | null,
  },
  {
    id: "117918",
    storefront: "ICOLINK Internet Shop",
    customer: "Brian Otieno",
    email: "otieno@example.co.ke",
    phone: "+254 722 ••• 771",
    items: [{ product: "Home Fibre 8 Mbps", qty: 1, price: 150_000 }],
    shipping: 0,
    status: "PENDING",
    address: "Pickup — Nyahururu office",
    created: "2026-09-17T08:30:00+03:00",
    deliveredAt: null as string | null,
  },
  {
    id: "117915",
    storefront: "ICOLINK Internet Shop",
    customer: "Daniel Mutiso",
    email: "mutiso@example.co.ke",
    phone: "+254 701 ••• 552",
    items: [
      { product: "Installation & Setup", qty: 1, price: 98_000 },
      { product: "WiFi 6 Mesh Unit", qty: 2, price: 32_000 },
    ],
    shipping: 30_000,
    status: "DELIVERED",
    address: "Ol Kalou",
    created: "2026-09-14T17:05:00+03:00",
    deliveredAt: "2026-09-15T11:20:00+03:00" as string | null,
  },
  {
    id: "117911",
    storefront: "Festive Fibre Offers",
    customer: "Faith Kiplagat",
    email: "kiplagat@example.co.ke",
    phone: "+254 710 ••• 918",
    items: [{ product: "Outdoor CPE Antenna", qty: 2, price: 55_000 }],
    shipping: 20_000,
    status: "CANCELLED",
    address: "Maralal",
    created: "2026-09-12T12:48:00+03:00",
    deliveredAt: null as string | null,
  },
];

export const invoices = [
  {
    id: "INV_0017",
    customer: "Nyahururu Boys High School",
    email: "bursar@nyahururuboys.ac.ke",
    amount: 2_240_000,
    status: "DRAFT",
    type: "Professional",
    description: "Dedicated school fibre — October",
    created: "2026-09-17",
    due: "2026-10-01",
  },
  {
    id: "INV_0016",
    customer: "Achieng Odhiambo",
    email: "achieng@example.co.ke",
    amount: 350_000,
    status: "OVERDUE",
    type: "Simple",
    description: "Home Fibre 30 Mbps installation",
    created: "2026-08-20",
    due: "2026-09-03",
  },
  {
    id: "INV_0015",
    customer: "Ol Kalou Coffee Works",
    email: "accounts@olkaloucoffee.co.ke",
    amount: 1_275_000,
    status: "PENDING",
    type: "Professional",
    description: "Business Fibre 25 Mbps — September",
    created: "2026-09-12",
    due: "2026-09-26",
  },
  {
    id: "INV_0014",
    customer: "Maralal Lodge & Camp",
    email: "procurement@maralallodge.co.ke",
    amount: 4_850_000,
    status: "PAID",
    type: "Professional",
    description: "Business Fibre 30 Mbps — September",
    created: "2026-09-02",
    due: "2026-09-16",
  },
  {
    id: "INV_0013",
    customer: "Nyahururu Bistro",
    email: "accounts@nyahururubistro.co.ke",
    amount: 1_960_000,
    status: "PAID",
    type: "Professional",
    description: "Business Fibre 30 Mbps — August",
    created: "2026-08-18",
    due: "2026-09-01",
  },
];

export const teamMembers = [
  {
    id: "usr_01",
    name: "Grace Wanjiru",
    email: "grace@ICOLINK.io",
    role: "Owner",
    status: "ACTIVE",
    lastActive: "Just now",
  },
  {
    id: "usr_02",
    name: "Peter Kariuki",
    email: "peter@icolink.co.ke",
    role: "Admin",
    status: "ACTIVE",
    lastActive: "2 hours ago",
  },
  {
    id: "usr_03",
    name: "Mercy Chebet",
    email: "mercy@icolink.co.ke",
    role: "Customer Support",
    status: "ACTIVE",
    lastActive: "Yesterday",
  },
  {
    id: "usr_04",
    name: "—",
    email: "dev@icolink.co.ke",
    role: "Developer",
    status: "PENDING",
    lastActive: "Invite sent 15 Sep",
  },
];
