import { apiFetch, qs } from "@/lib/api";

/**
 * Client for the live dashboard (/v2/*), the one an approved merchant sees.
 *
 * Unlike the pre-approval dashboard, which renders demo fixtures from
 * `mock.ts`, every list here is the merchant's own data from the Laravel API.
 * A freshly approved account therefore starts empty, as it should.
 *
 * Money is always in minor units (cents), as the API sends it.
 */

/** Laravel's paginated resource collection, trimmed to what the UI reads. */
export interface Paginated<T> {
  data: T[];
  meta: { total: number; per_page: number; current_page: number; last_page: number };
}

type Params = Record<string, string | number | boolean | undefined>;

export interface LivePayment {
  id: string;
  reference: string;
  provider_reference: string | null;
  customer: string | null;
  amount: number;
  fee_amount: number;
  net_amount: number;
  currency: string;
  provider: string;
  status: string;
  /** False for test-mode payments: no real money moved. */
  livemode: boolean;
  /** The provider's receipt, e.g. the M-Pesa confirmation code. */
  receipt: string | null;
  checkout_url: string | null;
  created_at: string | null;
}

export interface LiveCustomer {
  id: string;
  email: string;
  phone: string | null;
  first_seen: string | null;
  payments: number | null;
  spend: number | null;
}

export interface LiveRefund {
  id: string;
  payment: string | null;
  amount: number;
  currency: string;
  type: string;
  status: string;
  /** Why the refund couldn't be sent; its money went back to the balance. */
  failure_reason?: string | null;
  /** Sent by a ICOLINK operator by hand (no automatic rail for it). */
  awaiting_operator?: boolean;
  livemode?: boolean;
  completed_at?: string | null;
  created: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  reason?: string | null;
  /** From the refunded payment. */
  transaction_amount?: number | null;
  channel?: string | null;
  customer?: string | null;
}

export interface LiveDispute {
  id: string;
  payment: string | null;
  customer: string | null;
  amount: number;
  currency: string;
  status: string;
  reason: string | null;
  created: string | null;
  respond_by?: string | null;
  updated_at?: string | null;
}

export interface LivePaymentPage {
  id: string;
  title: string;
  amount: number;
  currency: string;
  uses: number | null;
  status: string;
  expires: string | null;
  url: string;
  created?: string | null;
}

/** What Paystack calls a payout: money settled to the merchant's own account. */
export interface LiveSettlement {
  id: string;
  /** Scheduled from collections, or a withdrawal the business asked for. */
  kind: "settlement" | "withdrawal";
  period: string | null;
  gross: number;
  fees: number;
  /** Refunds and transfers already paid out of these collections. */
  deductions: number;
  net: number;
  currency: string;
  status: string;
  /** "Equity Bank •••• 5123 (ICOLINK Technologies Ltd)" */
  destination: string | null;
  /** The bank or M-Pesa reference once it's sent. */
  reference: string | null;
  failure_reason: string | null;
  settled_at: string | null;
}

/** Someone the business sends transfers to. */
export interface LiveRecipient {
  id: string;
  name: string;
  type: "mpesa" | "airtel" | "bank";
  /** 2547XXXXXXXX for mobile money, the account number for a bank. */
  account: string;
  bank: string | null;
  created: string | null;
}

/** Money sent out of the balance to a recipient (the API's `payouts`). */
export interface LiveTransfer {
  id: string;
  amount: number;
  currency: string;
  /** How it was sent, e.g. "M-Pesa 254712345678 (Juma)". */
  channel: string;
  /** Null when the recipient has since been removed. */
  recipient?: LiveRecipient | null;
  reason?: string | null;
  status: string;
  failure_reason?: string | null;
  /** The M-Pesa or bank reference once it's sent. */
  reference?: string | null;
  awaiting_operator?: boolean;
  livemode?: boolean;
  requested: string | null;
  created_at?: string | null;
  settled_at: string | null;
}

/** Where settlements and withdrawals are paid. */
export interface LivePayoutAccount {
  id: string;
  kind: "bank" | "mpesa";
  /** Bank name, or "M-Pesa Paybill" / "M-Pesa Till" / "M-Pesa". */
  provider: string;
  name: string;
  number: string;
  branch: string | null;
  currency: string;
  primary: boolean;
}

/** The Settings pages' preferences, kept on the business. */
export interface BusinessPreferences {
  contact: {
    generalEmail: string;
    supportEmail: string;
    supportPhone: string;
    disputeEmails: string;
    website: string;
  };
  notifications: Record<
    | "successfulPayments"
    | "failedPayments"
    | "payouts"
    | "transfers"
    | "refunds"
    | "weeklySummary"
    | "customerReceipts"
    | "customerRefunds"
    | "subscriptionReminders",
    boolean
  >;
  collections: {
    mpesa: boolean;
    airtel: boolean;
    card: boolean;
    pesalink: boolean;
    usd: boolean;
    feeBearer: "business" | "customer";
    receipts: boolean;
  };
  /** manual: kept in the balance until the business withdraws it. */
  payouts: { schedule: "daily" | "weekly" | "monthly" | "manual"; receipts: boolean };
  system: { timezone: string; dateFormat: string; currency: string };
}

export interface LivePlan {
  id: string;
  name: string;
  amount: number;
  currency: string;
  interval: string;
  status: string;
  subscribers: number | null;
  created?: string | null;
}

export interface LiveSubscriber {
  id: string;
  customer: string | null;
  email: string | null;
  plan: string | null;
  status: string;
  nextBilling: string | null;
  since?: string | null;
}

export interface LiveSubscription {
  id: string;
  customer: string | null;
  plan: string | null;
  status: string;
  currentPeriodEnd: string | null;
  cancelAt: string | null;
  amount?: number | null;
  currency?: string | null;
  created?: string | null;
}

export interface LiveSubaccount {
  id: string;
  name: string;
  email: string;
  status: string;
  created: string | null;
}

export interface LiveAuditLog {
  id: string;
  actor: string;
  action: string;
  resource: string | null;
  ip: string | null;
  at: string | null;
  created_at?: string | null;
  user_agent?: string | null;
}

export interface LiveApiKey {
  id: string;
  label: string;
  prefix: string;
  env: "test" | "live";
  status: string;
  created: string | null;
  lastUsed: string;
}

export interface LiveWebhookEndpoint {
  id: number;
  url: string;
  status: string;
  created_at: string | null;
}

export interface LiveWebhookDelivery {
  id: string;
  event: string;
  url: string | null;
  code: number | null;
  attempts: number;
  status: string;
  at: string | null;
}

export interface LiveBusiness {
  id: string;
  trading_name: string;
  legal_name: string | null;
  email: string | null;
  phone: string | null;
  country: string | null;
  status: string;
  created_at: string | null;
}

export interface TeamMember {
  id: number;
  name: string;
  email: string;
  role: string;
  two_factor_enabled: boolean;
  joined: string | null;
  /** The signed-in user. */
  you: boolean;
}

export interface LiveProduct {
  id: string;
  name: string;
  description: string | null;
  price: number;
  currency: string;
  active: boolean;
  created?: string | null;
}

export interface LiveStorefront {
  id: string;
  name: string;
  slug: string;
  status: string;
  products: number | null;
  created: string | null;
}

export interface LiveTerminal {
  id: string;
  label: string;
  location: string;
  status: string;
  lastSeen: string | null;
}

export interface LiveReport {
  id: string;
  kind: string;
  format: string;
  status: string;
  filename: string | null;
}

export interface LiveFxRate {
  pair: string;
  from: string;
  to: string;
  rate: number;
  change: number;
}

export interface Insights {
  window_days: number;
  currency: string;
  currencies: string[];
  revenue: number;
  transactions: number;
  successful: number;
  failed: number;
  abandoned: number;
  /** Null when there were no attempts in the window. */
  success_rate: number | null;
  abandonment_rate: number | null;
  average_value: number;
  /** Null when nothing is waiting to settle. */
  pending_settlements: number | null;
  open_disputes: number;
  revenue_series: { day: string; provider: string; amount: number; count: number }[];
  payment_issues: { provider: string; count: number }[];
}

export interface BalanceEntry {
  id: string;
  type: "credit" | "debit";
  amount: number;
  balance_after: number;
  narration: string | null;
  reference: string | null;
  created_at: string | null;
}

export interface BalanceHistory extends Paginated<BalanceEntry> {
  currency: string;
  balance: number;
}

const list =
  <T>(path: string) =>
  (params: Params = {}) =>
    apiFetch<Paginated<T>>(`${path}${qs(params)}`);

const create =
  <T, B>(path: string) =>
  (body: B) =>
    apiFetch<{ data: T }>(path, { method: "POST", body });

export const liveApi = {
  insights: (params: { days: number; currency: string }) =>
    apiFetch<Insights>(`/v1/insights${qs(params)}`),

  payments: list<LivePayment>("/v1/payments"),
  /**
   * Start a payment: sends the M-Pesa or Airtel Money prompt, or opens card
   * checkout. The key makes a retried click return the same payment.
   */
  createPayment: (
    body: {
      amount: number;
      email: string;
      payment_method: "mpesa" | "airtel" | "card";
      phone?: string;
    },
    idempotencyKey: string,
  ) =>
    apiFetch<{ data: LivePayment; message: string }>("/v1/payments", {
      method: "POST",
      body,
      headers: { "Idempotency-Key": idempotencyKey },
    }),
  verifyPayment: (reference: string) =>
    apiFetch<{ data: LivePayment }>(`/v1/payments/${encodeURIComponent(reference)}/verify`),
  /** Test mode only: finish a pending test payment as paid or failed. */
  simulatePayment: (reference: string, outcome: "success" | "failed") =>
    apiFetch<{ data: LivePayment }>(`/v1/payments/${encodeURIComponent(reference)}/simulate`, {
      method: "POST",
      body: { outcome },
    }),

  customers: list<LiveCustomer>("/v1/customers"),
  createCustomer: create<LiveCustomer, { email: string; phone?: string }>("/v1/customers"),

  refunds: list<LiveRefund>("/v1/refunds"),
  createRefund: create<
    LiveRefund,
    { payment: string; amount?: number; type: "full" | "partial"; reason?: string }
  >("/v1/refunds"),

  disputes: list<LiveDispute>("/v1/disputes"),
  /** Accept (the customer is refunded) or decline with evidence for their bank. */
  respondDispute: (id: string, body: { action: "accept" | "decline"; evidence?: string }) =>
    apiFetch<{ data: LiveDispute }>(`/v1/disputes/${id}/respond`, { method: "POST", body }),

  paymentPages: list<LivePaymentPage>("/v1/payment-links"),
  createPaymentPage: create<
    LivePaymentPage,
    { title: string; amount: number; currency?: string; expires?: string }
  >("/v1/payment-links"),

  settlements: list<LiveSettlement>("/v1/settlements"),
  /** Live mode only: pay part of the balance to a payout account (the primary if none given) now. */
  withdraw: create<LiveSettlement, { amount: number; currency?: string; payout_account?: string }>(
    "/v1/withdrawals",
  ),

  payoutAccounts: () => apiFetch<{ data: LivePayoutAccount[] }>("/v1/payout-accounts"),
  createPayoutAccount: create<
    LivePayoutAccount,
    {
      kind: "bank" | "mpesa";
      provider: string;
      name: string;
      number: string;
      branch?: string;
      primary?: boolean;
    }
  >("/v1/payout-accounts"),
  makePrimaryPayoutAccount: (id: string) =>
    apiFetch<{ data: LivePayoutAccount }>(`/v1/payout-accounts/${id}/primary`, {
      method: "POST",
    }),
  removePayoutAccount: (id: string) =>
    apiFetch<{ message: string }>(`/v1/payout-accounts/${id}`, { method: "DELETE" }),

  recipients: () => apiFetch<{ data: LiveRecipient[] }>("/v1/transfer-recipients"),
  createRecipient: create<
    LiveRecipient,
    { name: string; type: LiveRecipient["type"]; account: string; bank?: string }
  >("/v1/transfer-recipients"),
  removeRecipient: (id: string) =>
    apiFetch<{ message: string }>(`/v1/transfer-recipients/${id}`, { method: "DELETE" }),

  transfers: list<LiveTransfer>("/v1/payouts"),
  /** Checks and takes the balance, then sends it to the recipient. */
  createTransfer: create<
    LiveTransfer,
    { recipient: string; amount: number; currency?: string; reason?: string }
  >("/v1/payouts"),

  balanceHistory: (params: { currency?: string; page?: number } = {}) =>
    apiFetch<BalanceHistory>(`/v1/balance/history${qs(params)}`),

  plans: list<LivePlan>("/v1/plans"),
  createPlan: create<
    LivePlan,
    { name: string; amount: number; interval: string; currency?: string }
  >("/v1/plans"),

  subscribers: list<LiveSubscriber>("/v1/subscribers"),
  subscriptions: list<LiveSubscription>("/v1/subscriptions"),
  cancelSubscription: (id: string) =>
    apiFetch<{ data: LiveSubscription }>(`/v1/subscriptions/${id}/cancel`, { method: "POST" }),

  subaccounts: list<LiveSubaccount>("/v1/subaccounts"),
  createSubaccount: create<LiveSubaccount, { name: string; email: string }>("/v1/subaccounts"),

  auditLogs: list<LiveAuditLog>("/v1/audit-logs"),

  apiKeys: list<LiveApiKey>("/v1/api-keys"),
  createApiKey: (body: { label: string; env: "test" | "live" }) =>
    apiFetch<{ data: LiveApiKey; secret: string }>("/v1/api-keys", { method: "POST", body }),
  // The resource id is "key_12" but the routes take the bare number.
  rotateApiKey: (id: string) =>
    apiFetch<{ data: LiveApiKey; secret: string }>(
      `/v1/api-keys/${id.replace(/^key_/, "")}/rotate`,
      { method: "POST" },
    ),
  revokeApiKey: (id: string) =>
    apiFetch<{ message: string }>(`/v1/api-keys/${id.replace(/^key_/, "")}`, {
      method: "DELETE",
    }),

  webhookEndpoints: list<LiveWebhookEndpoint>("/v1/webhook-endpoints"),
  createWebhookEndpoint: create<LiveWebhookEndpoint, { url: string }>("/v1/webhook-endpoints"),
  testWebhookEndpoint: (id: number) =>
    apiFetch<{ data: LiveWebhookDelivery }>(`/v1/webhook-endpoints/${id}/test`, {
      method: "POST",
    }),
  webhookDeliveries: list<LiveWebhookDelivery>("/v1/webhook-deliveries"),
  replayWebhook: (id: string) =>
    apiFetch<{ data: LiveWebhookDelivery }>(`/v1/webhook-deliveries/${id}/replay`, {
      method: "POST",
    }),

  team: () => apiFetch<{ data: TeamMember[] }>("/v1/team"),

  products: list<LiveProduct>("/v1/products"),
  createProduct: create<
    LiveProduct,
    { name: string; price: number; description?: string; currency?: string }
  >("/v1/products"),
  storefronts: list<LiveStorefront>("/v1/storefronts"),
  createStorefront: create<LiveStorefront, { name: string }>("/v1/storefronts"),
  terminals: list<LiveTerminal>("/v1/terminals"),
  createTerminal: create<LiveTerminal, { label: string; location: string }>("/v1/terminals"),
  reports: list<LiveReport>("/v1/reports"),
  createReport: create<LiveReport, { kind: string; format?: "csv" | "pdf" }>("/v1/reports"),
  /** The finished file's contents. Report ids are "exp_12"; the route takes the number. */
  downloadReport: (id: string) =>
    apiFetch<string>(`/v1/reports/${id.replace(/^exp_/, "")}/download`),
  createSubscription: create<LiveSubscription, { email: string; plan: string }>(
    "/v1/subscriptions",
  ),
  fxRates: () => apiFetch<{ data: LiveFxRate[] }>("/v1/fx-rates"),

  business: () => apiFetch<{ data: LiveBusiness }>("/v1/settings"),
  preferences: () => apiFetch<{ data: BusinessPreferences }>("/v1/settings/preferences"),
  /** Only the sections and keys sent change. */
  updatePreferences: (body: {
    [S in keyof BusinessPreferences]?: Partial<BusinessPreferences[S]>;
  }) =>
    apiFetch<{ data: BusinessPreferences }>("/v1/settings/preferences", { method: "PATCH", body }),
  updateBusiness: (
    body: Partial<Pick<LiveBusiness, "trading_name" | "legal_name" | "email" | "phone">>,
  ) => apiFetch<{ data: LiveBusiness }>("/v1/settings", { method: "PATCH", body }),
};
