/**
 * Thin client for the Laravel API.
 *
 * The dashboard previously rendered entirely from `src/lib/mock.ts` and never
 * spoke to the backend at all. This is the first real wire: auth only. The
 * rest of the dashboard still runs on fixtures.
 *
 * Auth is bearer-token, not cookie/stateful, so there is no CSRF dance and no
 * dependency on Sanctum's `stateful` domain list matching the Vite port.
 */

import type { ComplianceDocument, CompliancePerson } from "@/lib/compliance";

const TOKEN_KEY = "pf-auth-token";

/** Set VITE_API_URL in .env to point at a non-default backend. */
const CONFIGURED_API_URL: string =
  (import.meta.env["VITE_API_URL"] as string | undefined)?.replace(/\/$/, "") ??
  "https://icolinktechnologiesltd.co.ke";

const LOOPBACK_URL = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i;
const LOOPBACK_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

/**
 * A localhost API only exists on the machine running it. When the dev site is
 * opened from a phone (http://192.168.x.x:8080), "localhost" would be the phone
 * itself and every call would fail. So on any other host, a localhost API is
 * reached through the server that sent the page instead (`npm run dev` and
 * `npm run phone` both forward /api to VITE_API_URL): same origin, so it works
 * on phone and desktop alike. A deployed API URL is never rewritten.
 */
function resolveApiUrl(): string {
  if (typeof window === "undefined") return CONFIGURED_API_URL;
  if (!LOOPBACK_URL.test(CONFIGURED_API_URL)) return CONFIGURED_API_URL;
  if (LOOPBACK_HOSTS.has(window.location.hostname)) return CONFIGURED_API_URL;
  return window.location.origin;
}

export const API_URL: string = resolveApiUrl();

export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string | null): void {
  try {
    if (token === null) localStorage.removeItem(TOKEN_KEY);
    else localStorage.setItem(TOKEN_KEY, token);
  } catch {
    /* private mode — session lasts only as long as the tab */
  }
}

/**
 * The dashboard's Test / Live switch (EnvProvider keeps this in step). Sent
 * with every call as X-ICOLINK-Mode so the API answers from that mode's
 * payments, balances and figures. Null outside the dashboard.
 */
let apiMode: "test" | "live" | null = null;

export function setApiMode(mode: "test" | "live" | null): void {
  apiMode = mode;
}

/** An error carrying the HTTP status, so callers can branch on 401 vs 422. */
export class ApiError extends Error {
  readonly status: number;
  readonly body: unknown;

  constructor(status: number, message: string, body: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  /** Send the stored bearer token. Default true. */
  auth?: boolean;
  signal?: AbortSignal;
  /** Extra headers, e.g. an Idempotency-Key. */
  headers?: Record<string, string>;
}

export async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, auth = true, signal } = options;

  const headers: Record<string, string> = {
    Accept: "application/json",
    ...options.headers,
  };
  // FormData (file uploads) sets its own multipart boundary header.
  const isForm = body instanceof FormData;
  if (body !== undefined && !isForm) headers["Content-Type"] = "application/json";

  const token = auth ? getToken() : null;
  if (token) headers["Authorization"] = `Bearer ${token}`;
  if (apiMode) headers["X-ICOLINK-Mode"] = apiMode;

  let response: Response;
  try {
    response = await fetch(`${API_URL}/api${path}`, {
      method,
      headers,
      ...(body !== undefined ? { body: isForm ? body : JSON.stringify(body) } : {}),
      ...(signal ? { signal } : {}),
    });
  } catch {
    // fetch only rejects on network-level failure, so this is "server down"
    // or CORS — worth a clearer message than "Failed to fetch".
    throw new ApiError(0, `Cannot reach the API at ${API_URL}. Is the backend running?`, null);
  }

  const text = await response.text();
  let payload: unknown = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = text;
    }
  }

  if (!response.ok) {
    const record = (payload ?? {}) as Record<string, unknown>;
    const message =
      typeof record["message"] === "string"
        ? record["message"]
        : `Request failed (${response.status})`;
    throw new ApiError(response.status, message, payload);
  }

  return payload as T;
}

/**
 * Fetch a private file (a compliance document, say) with the bearer token and
 * open it in a new tab. A plain link can't carry the token, so the file comes
 * down as a blob first. The tab is opened before the request so pop-up
 * blockers treat it as part of the click.
 */
export async function openFile(path: string): Promise<void> {
  const tab = window.open("", "_blank");
  const token = getToken();
  try {
    const response = await fetch(`${API_URL}/api${path}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!response.ok) throw new ApiError(response.status, "Couldn't open that file.", null);
    const url = URL.createObjectURL(await response.blob());
    if (tab) tab.location.href = url;
    else window.location.assign(url);
    // Long enough for the tab to load it.
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
  } catch (err) {
    tab?.close();
    throw err instanceof ApiError
      ? err
      : new ApiError(0, `Cannot reach the API at ${API_URL}. Is the backend running?`, null);
  }
}

/* ------------------------------------------------------------------ types */

export interface ApiUser {
  id: number;
  name: string;
  email: string;
  role: string;
  two_factor_enabled: boolean;
  /** Operator access: may act across every merchant on the gateway. */
  is_platform_admin?: boolean;
  merchant?: { id: string; trading_name: string; status: string } | null;
}

/* ------------------------------------------------- operator console types */

export type MerchantStatus = "pending" | "active" | "suspended" | "rejected";

export interface AdminOverview {
  window_days: number;
  /** Minor units (cents). Gross settled across every merchant. */
  volume: number;
  /** Minor units. What the gateway itself earned in fees. */
  fees: number;
  transactions: number;
  success_rate: number;
  merchants: { total: number; active: number; pending: number; suspended: number };
  users: { total: number; platform_admins: number; with_two_factor: number };
  payouts_pending: number;
  volume_series: { day: string; volume: number; fees: number; count: number }[];
  provider_split: Record<string, number>;
  top_merchants: {
    public_id: string;
    trading_name: string;
    status: MerchantStatus;
    volume: number;
    fees: number;
    count: number;
  }[];
  billing: {
    invoices: number;
    outstanding_invoices: number;
    outstanding_amount: number;
    invoiced_total: number;
    collected_total: number;
    receipts: number;
    receipts_total: number;
  };
  content: {
    blog_posts: number;
    published_blog_posts: number;
    portfolio_items: number;
    published_portfolio_items: number;
  };
  invoice_status_split: Record<string, number>;
  receipt_status_split: Record<string, number>;
  billing_series: { month: string; label: string; invoiced: number; collected: number }[];
  recent_invoices: {
    id: string;
    invoice_number: string;
    customer_name: string;
    total_amount: number;
    balance_due: number;
    status: string;
    invoice_date: string | null;
    due_date: string | null;
  }[];
  recent_receipts: {
    id: string;
    receipt_number: string;
    customer_name: string;
    total: number;
    amount_paid: number;
    status: string;
    payment_date: string | null;
  }[];
  recent_blog_posts: {
    id: string;
    title: string;
    slug: string;
    category: string;
    status: string;
    published_at: string | null;
    image_url: string | null;
  }[];
  recent_portfolio_items: {
    id: string;
    title: string;
    category: string;
    status: string;
    uploaded_at: string | null;
    image_url: string | null;
  }[];
}

/** A line item on an invoice or receipt. Amounts are minor units (cents). */
export interface AdminDocumentItem {
  description: string;
  quantity: number;
  unit_price: number;
  amount: number;
}

export interface AdminInvoice {
  id: string;
  invoice_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string | null;
  customer_location: string | null;
  client_account_number: string | null;
  plan_name: string;
  plan_price: number;
  plan_speed: string | null;
  items: AdminDocumentItem[];
  features: string[];
  connection_type: string;
  invoice_date: string | null;
  due_date: string | null;
  status: string;
  payment_method: string;
  payment_terms: string;
  subtotal: number;
  tax_rate: number;
  tax_amount: number;
  discount: number;
  discount_type: string;
  total_amount: number;
  amount_paid: number;
  balance_due: number;
  notes: string | null;
  terms: string | null;
  paid_at: string | null;
  payment_history: {
    amount: number;
    method: string | null;
    reference: string | null;
    date: string;
  }[];
  billing_cycle: string;
  next_billing_date: string | null;
  sent_to_customer: boolean;
  last_sent_at: string | null;
  send_count: number;
  created_at: string;
  updated_at: string;
}

export type AdminInvoicePayload = Omit<
  Partial<AdminInvoice>,
  | "id"
  | "invoice_number"
  | "subtotal"
  | "tax_amount"
  | "total_amount"
  | "balance_due"
  | "paid_at"
  | "payment_history"
  | "sent_to_customer"
  | "last_sent_at"
  | "send_count"
  | "created_at"
  | "updated_at"
  | "items"
> & {
  items?: { description: string; quantity: number; unit_price: number }[];
};

export interface AdminReceipt {
  id: string;
  receipt_number: string;
  invoice_id: string | null;
  invoice_number: string | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string | null;
  customer_location: string | null;
  items: AdminDocumentItem[];
  subtotal: number;
  tax_rate: number;
  tax_amount: number;
  discount: number;
  discount_type: string;
  total: number;
  amount_paid: number;
  balance: number;
  payment_method: string;
  payment_date: string | null;
  receipt_date: string | null;
  status: string;
  service_description: string | null;
  plan_name: string | null;
  plan_price: number;
  plan_speed: string | null;
  notes: string | null;
  terms: string | null;
  payment_reference: string | null;
  transaction_id: string | null;
  bank_reference: string | null;
  sent_to_customer: boolean;
  sent_via_email: boolean;
  sent_at: string | null;
  send_count: number;
  refund_amount: number;
  refund_reason: string | null;
  refunded_at: string | null;
  created_at: string;
  updated_at: string;
}

export type AdminReceiptPayload = Omit<
  Partial<AdminReceipt>,
  | "id"
  | "receipt_number"
  | "subtotal"
  | "tax_amount"
  | "total"
  | "balance"
  | "sent_to_customer"
  | "sent_via_email"
  | "sent_at"
  | "send_count"
  | "refunded_at"
  | "created_at"
  | "updated_at"
  | "items"
> & {
  items?: { description: string; quantity: number; unit_price: number }[];
};

export interface AdminBlogPost {
  id: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string | null;
  content: string;
  image_url: string | null;
  status: string;
  published_at: string | null;
  author_name: string | null;
  author_email: string | null;
  created_at: string;
  updated_at: string;
}

export type AdminBlogPostPayload = Partial<
  Pick<
    AdminBlogPost,
    "title" | "slug" | "category" | "excerpt" | "content" | "image_url" | "status" | "published_at"
  >
>;

export interface AdminPortfolioItem {
  id: string;
  title: string;
  slug: string;
  category: string;
  description: string;
  image_url: string | null;
  status: string;
  uploaded_at: string | null;
  author_name: string | null;
  created_at: string;
  updated_at: string;
}

export type AdminPortfolioPayload = Partial<
  Pick<
    AdminPortfolioItem,
    "title" | "slug" | "category" | "description" | "image_url" | "status" | "uploaded_at"
  >
>;

export interface AdminInternetPackage {
  id: string;
  location: string;
  name: string;
  speed_mbps: number;
  price: number;
  ideal_for: string | null;
  features: string[];
  excluded_features: string[];
  popular: boolean;
  sort_order: number;
  status: string;
  created_at: string | null;
  updated_at: string | null;
}

export type AdminInternetPackagePayload = Partial<
  Pick<
    AdminInternetPackage,
    | "location"
    | "name"
    | "speed_mbps"
    | "price"
    | "ideal_for"
    | "features"
    | "excluded_features"
    | "popular"
    | "sort_order"
    | "status"
  >
>;

export interface AdminClientAccount {
  id: string;
  account_number: string;
  name: string;
  email: string | null;
  phone: string | null;
  location: string | null;
  address: string | null;
  package_name: string | null;
  plan_speed: string | null;
  plan_price: number;
  status: string;
  created_at: string | null;
  updated_at: string | null;
}

export interface AdminServiceRequest {
  id: string;
  source: string;
  name: string;
  phone: string;
  email: string | null;
  location: string | null;
  address: string | null;
  reason: string | null;
  topic: string | null;
  message: string | null;
  package: {
    id: string;
    name: string;
    speed_mbps: number;
    price: number;
  } | null;
  package_name: string | null;
  plan_speed: string | null;
  plan_price: number;
  status: string;
  admin_notes: string | null;
  client_account: AdminClientAccount | null;
  contacted_at: string | null;
  closed_at: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface PublicBlogPost {
  id: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string | null;
  content: string;
  image_url: string | null;
  published_at: string | null;
  author_name: string | null;
}

export interface PublicPortfolioItem {
  id: string;
  title: string;
  slug: string;
  category: string;
  description: string;
  image_url: string | null;
  uploaded_at: string | null;
}

export interface PublicInternetPackage {
  id: string;
  location: string;
  name: string;
  speed_mbps: number;
  price: number;
  ideal_for: string | null;
  features: string[];
  excluded_features: string[];
  popular: boolean;
  sort_order: number;
}

export interface PublicPackagesResponse {
  data: {
    locations: string[];
    packages: Record<string, PublicInternetPackage[]>;
  };
}

export interface PublicServiceRequestPayload {
  source: "contact_form" | "package_request";
  name: string;
  phone: string;
  email?: string | null;
  location?: string | null;
  address?: string | null;
  reason?: string | null;
  topic?: string | null;
  message?: string | null;
  package_id?: string | null;
  package_name?: string | null;
  plan_speed?: string | null;
  plan_price?: number | null;
}

export interface PublicServiceRequestResult {
  data: {
    id: string;
    status: string;
    created_at: string | null;
    wa_url: string;
    whatsapp_number: string;
    message_text: string;
  };
}

export interface AdminMerchant {
  id: string;
  trading_name: string;
  legal_name: string | null;
  email: string | null;
  country: string | null;
  status: MerchantStatus;
  users_count: number;
  volume: number;
  fees: number;
  transactions: number;
  created_at: string;
}

/** A merchant's KYC application, as submitted. */
export interface AdminApplication {
  status: string;
  submitted_at: string | null;
  /** What the API still counts as outstanding (see ComplianceProfile::missingFields). */
  missing: string[];
  business: {
    trading_name: string | null;
    legal_name: string | null;
    business_type: string | null;
    registration_type: string | null;
    registration_number: string | null;
    registration_date: string | null;
    tax_pin: string | null;
    vat_number: string | null;
    industry: string | null;
    category: string | null;
    size: string | null;
    annual_volume: string | null;
    description: string | null;
    country: string | null;
  };
  contact: {
    name: string | null;
    email: string | null;
    phone: string | null;
    support_email: string | null;
    dispute_email: string | null;
    address: string | null;
    city: string | null;
    county: string | null;
    postal_code: string | null;
    registered_address: string | null;
    website: string | null;
    twitter: string | null;
    facebook: string | null;
    instagram: string | null;
  };
  people: CompliancePerson[];
  /** The business's own documents; each person's ID is on the person. */
  documents: ComplianceDocument[];
  settlement: {
    method: string | null;
    currency: string | null;
    bank_name: string | null;
    account_name: string | null;
    account_number: string | null;
    branch_code: string | null;
    account_type: string | null;
    mpesa_number: string | null;
  };
  declarations: {
    terms_accepted: boolean;
    privacy_accepted: boolean;
    aml_acknowledged: boolean;
    data_processing_accepted: boolean;
    signatory_name: string | null;
    signatory_title: string | null;
  };
}

export interface AdminMerchantDetail {
  id: string;
  trading_name: string;
  legal_name: string | null;
  email: string | null;
  phone: string | null;
  country: string | null;
  status: MerchantStatus;
  review_notes: string | null;
  reviewed_at: string | null;
  reviewed_by: string | null;
  created_at: string;
  application: AdminApplication | null;
  volume: number;
  fees: number;
  transactions: number;
  users: {
    id: number;
    name: string;
    email: string;
    role: string;
    two_factor_enabled: boolean;
  }[];
}

export interface AdminPage<T> {
  data: T[];
  meta: { total: number; per_page: number; current_page: number; last_page: number };
}

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: string;
  is_platform_admin: boolean;
  two_factor_enabled: boolean;
  merchant: { id: string; trading_name: string } | null;
  created_at: string;
}

export interface AdminPayment {
  id: number;
  reference: string;
  amount: number;
  fee_amount: number;
  currency: string;
  provider: string;
  status: string;
  merchant: { id: string; trading_name: string } | null;
  created_at: string;
}

/**
 * A live transfer, refund or settlement an operator has to act on: send it by
 * hand (no automatic rail for that channel) or chase it (the rail never
 * answered).
 */
export interface AdminDisbursement {
  kind: "transfer" | "refund" | "settlement";
  id: string;
  merchant: { id: string | null; name: string | null };
  amount: number;
  currency: string;
  /** Where the money goes, e.g. "Equity Bank 0170298845123 (ICOLINK Technologies Ltd)". */
  destination: string | null;
  note: string | null;
  why: "send_by_hand" | "no_answer";
  created_at: string | null;
}

/** A payment held because what arrived didn't match what was asked. */
export interface AdminPaymentReview {
  reference: string;
  merchant: { id: string | null; name: string | null };
  amount: number;
  /** What the provider says was actually paid. */
  paid_amount: number | null;
  currency: string;
  reason: string | null;
  receipt: string | null;
  livemode: boolean;
  created_at: string | null;
}

export interface AdminAuditEntry {
  id: number;
  actor: string;
  action: string;
  resource: string | null;
  ip: string | null;
  is_operator_action: boolean;
  merchant: { id: string; trading_name: string } | null;
  created_at: string;
}

export interface AdminHealth {
  window_hours: number;
  providers: {
    provider: string;
    attempts: number;
    succeeded: number;
    failed: number;
    success_rate: number;
  }[];
  webhooks: { delivered: number; failed: number; queued: number };
  recent_webhook_problems: {
    id: number;
    event: string;
    status: string;
    attempts: number;
    response_code: number | null;
    merchant: string | null;
    created_at: string;
  }[];
}

export interface AdminMerchantPage {
  data: AdminMerchant[];
  meta: { total: number; per_page: number; current_page: number; last_page: number };
}

/** Login either completes, or stops and asks for a second factor. */
export type LoginResult =
  | { two_factor_required: false; user: ApiUser; token: string }
  | { two_factor_required: true; challenge: string; expires_in: number };

/** One row of the 409 chooser returned when an email owns several businesses. */
export interface BusinessChoice {
  merchant_id: string | null;
  trading_name: string;
}

export interface BusinessSummary {
  merchant_id: string | null;
  trading_name: string;
  status?: string;
  current: boolean;
}

export interface ChallengeResult {
  user: ApiUser;
  token: string;
  recovery_codes_remaining: number;
  used_recovery_code: boolean;
}

/* --------------------------------------------------------------- requests */

/** Builds a query string, dropping empty values. */
export function qs(params: Record<string, string | number | boolean | undefined>): string {
  const q = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === "" || value === false) continue;
    q.set(key, String(value));
  }
  const out = q.toString();
  return out ? `?${out}` : "";
}

/**
 * Operator console. Every one of these answers 404 unless the signed-in user
 * carries the platform-admin flag, so a merchant user sees nothing at all.
 */
export const adminApi = {
  overview: (days = 30) => apiFetch<AdminOverview>(`/v1/admin/overview?days=${days}`),

  merchants: (
    params: { search?: string; status?: string; page?: number; per_page?: number } = {},
  ) => apiFetch<AdminMerchantPage>(`/v1/admin/merchants${qs(params)}`),

  merchant: (id: string) => apiFetch<AdminMerchantDetail>(`/v1/admin/merchants/${id}`),

  /** Opens one of the merchant's KYC documents in a new tab. */
  openDocument: (merchantId: string, documentId: number) =>
    openFile(`/v1/admin/merchants/${merchantId}/documents/${documentId}`),

  /** `reason` is required by the API when declining or suspending. */
  setMerchantStatus: (id: string, status: MerchantStatus, reason?: string) =>
    apiFetch<{ id: string; status: MerchantStatus; review_notes: string | null }>(
      `/v1/admin/merchants/${id}/status`,
      { method: "PATCH", body: reason ? { status, reason } : { status } },
    ),

  users: (params: { search?: string; filter?: string; page?: number; per_page?: number } = {}) =>
    apiFetch<AdminPage<AdminUser>>(`/v1/admin/users${qs(params)}`),

  payments: (
    params: {
      search?: string;
      status?: string;
      provider?: string;
      page?: number;
      per_page?: number;
    } = {},
  ) => apiFetch<AdminPage<AdminPayment>>(`/v1/admin/payments${qs(params)}`),

  audit: (
    params: { search?: string; operators_only?: boolean; page?: number; per_page?: number } = {},
  ) => apiFetch<AdminPage<AdminAuditEntry>>(`/v1/admin/audit${qs(params)}`),

  health: (hours = 24) => apiFetch<AdminHealth>(`/v1/admin/health?hours=${hours}`),

  disbursements: () =>
    apiFetch<{ data: AdminDisbursement[]; reviews: AdminPaymentReview[] }>(
      "/v1/admin/disbursements",
    ),

  /** Record that the money was sent (with its reference) or couldn't be (with why). */
  completeDisbursement: (
    kind: AdminDisbursement["kind"],
    id: string,
    body: { outcome: "success"; reference: string } | { outcome: "failed"; reason: string },
  ) =>
    apiFetch<{ id: string; status: string }>(`/v1/admin/disbursements/${kind}/${id}`, {
      method: "POST",
      body,
    }),

  /** Credit a held payment to the merchant, or reject it. */
  reviewPayment: (reference: string, body: { decision: "credit" | "reject"; note: string }) =>
    apiFetch<{ reference: string; status: string }>(
      `/v1/admin/payments/${encodeURIComponent(reference)}/review`,
      { method: "POST", body },
    ),

  invoices: (params: { search?: string; status?: string; page?: number; per_page?: number } = {}) =>
    apiFetch<AdminPage<AdminInvoice>>(`/v1/admin/invoices${qs(params)}`),
  invoice: (id: string) => apiFetch<{ data: AdminInvoice }>(`/v1/admin/invoices/${id}`),
  createInvoice: (body: AdminInvoicePayload) =>
    apiFetch<{ data: AdminInvoice }>("/v1/admin/invoices", { method: "POST", body }),
  updateInvoice: (id: string, body: AdminInvoicePayload) =>
    apiFetch<{ data: AdminInvoice }>(`/v1/admin/invoices/${id}`, { method: "PATCH", body }),
  deleteInvoice: (id: string) => apiFetch<null>(`/v1/admin/invoices/${id}`, { method: "DELETE" }),
  markInvoicePaid: (
    id: string,
    body: { payment_method?: string; payment_reference?: string } = {},
  ) =>
    apiFetch<{ data: AdminInvoice }>(`/v1/admin/invoices/${id}/mark-paid`, {
      method: "POST",
      body,
    }),
  generateReceiptFromInvoice: (id: string) =>
    apiFetch<{ data: AdminReceipt }>(`/v1/admin/invoices/${id}/receipt`, { method: "POST" }),

  receipts: (params: { search?: string; status?: string; page?: number; per_page?: number } = {}) =>
    apiFetch<AdminPage<AdminReceipt>>(`/v1/admin/receipts${qs(params)}`),
  receipt: (id: string) => apiFetch<{ data: AdminReceipt }>(`/v1/admin/receipts/${id}`),
  createReceipt: (body: AdminReceiptPayload) =>
    apiFetch<{ data: AdminReceipt }>("/v1/admin/receipts", { method: "POST", body }),
  updateReceipt: (id: string, body: AdminReceiptPayload) =>
    apiFetch<{ data: AdminReceipt }>(`/v1/admin/receipts/${id}`, { method: "PATCH", body }),
  deleteReceipt: (id: string) => apiFetch<null>(`/v1/admin/receipts/${id}`, { method: "DELETE" }),
  markReceiptPaid: (
    id: string,
    body: { payment_method?: string; payment_reference?: string } = {},
  ) =>
    apiFetch<{ data: AdminReceipt }>(`/v1/admin/receipts/${id}/mark-paid`, {
      method: "POST",
      body,
    }),
  refundReceipt: (id: string, body: { refund_amount: number; refund_reason?: string }) =>
    apiFetch<{ data: AdminReceipt }>(`/v1/admin/receipts/${id}/refund`, {
      method: "POST",
      body,
    }),

  blogPosts: (
    params: {
      search?: string;
      status?: string;
      category?: string;
      page?: number;
      per_page?: number;
    } = {},
  ) => apiFetch<AdminPage<AdminBlogPost>>(`/v1/admin/blog-posts${qs(params)}`),
  blogPost: (id: string) => apiFetch<{ data: AdminBlogPost }>(`/v1/admin/blog-posts/${id}`),
  createBlogPost: (body: AdminBlogPostPayload) =>
    apiFetch<{ data: AdminBlogPost }>("/v1/admin/blog-posts", { method: "POST", body }),
  updateBlogPost: (id: string, body: AdminBlogPostPayload) =>
    apiFetch<{ data: AdminBlogPost }>(`/v1/admin/blog-posts/${id}`, { method: "PATCH", body }),
  deleteBlogPost: (id: string) =>
    apiFetch<null>(`/v1/admin/blog-posts/${id}`, { method: "DELETE" }),

  portfolioItems: (
    params: {
      search?: string;
      status?: string;
      category?: string;
      page?: number;
      per_page?: number;
    } = {},
  ) => apiFetch<AdminPage<AdminPortfolioItem>>(`/v1/admin/portfolio-items${qs(params)}`),
  portfolioItem: (id: string) =>
    apiFetch<{ data: AdminPortfolioItem }>(`/v1/admin/portfolio-items/${id}`),
  createPortfolioItem: (body: AdminPortfolioPayload) =>
    apiFetch<{ data: AdminPortfolioItem }>("/v1/admin/portfolio-items", { method: "POST", body }),
  updatePortfolioItem: (id: string, body: AdminPortfolioPayload) =>
    apiFetch<{ data: AdminPortfolioItem }>(`/v1/admin/portfolio-items/${id}`, {
      method: "PATCH",
      body,
    }),
  deletePortfolioItem: (id: string) =>
    apiFetch<null>(`/v1/admin/portfolio-items/${id}`, { method: "DELETE" }),

  uploadImage: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return apiFetch<{ data: { url: string; path: string } }>("/v1/admin/uploads/image", {
      method: "POST",
      body: form,
    });
  },

  packages: (
    params: {
      search?: string;
      status?: string;
      location?: string;
      page?: number;
      per_page?: number;
    } = {},
  ) => apiFetch<AdminPage<AdminInternetPackage>>(`/v1/admin/packages${qs(params)}`),
  package: (id: string) => apiFetch<{ data: AdminInternetPackage }>(`/v1/admin/packages/${id}`),
  createPackage: (body: AdminInternetPackagePayload) =>
    apiFetch<{ data: AdminInternetPackage }>("/v1/admin/packages", { method: "POST", body }),
  updatePackage: (id: string, body: AdminInternetPackagePayload) =>
    apiFetch<{ data: AdminInternetPackage }>(`/v1/admin/packages/${id}`, {
      method: "PATCH",
      body,
    }),
  deletePackage: (id: string) =>
    apiFetch<null>(`/v1/admin/packages/${id}`, { method: "DELETE" }),

  serviceRequests: (
    params: {
      search?: string;
      status?: string;
      source?: string;
      page?: number;
      per_page?: number;
    } = {},
  ) => apiFetch<AdminPage<AdminServiceRequest>>(`/v1/admin/service-requests${qs(params)}`),
  serviceRequest: (id: string) =>
    apiFetch<{ data: AdminServiceRequest }>(`/v1/admin/service-requests/${id}`),
  updateServiceRequest: (
    id: string,
    body: { status?: string; admin_notes?: string | null },
  ) =>
    apiFetch<{ data: AdminServiceRequest }>(`/v1/admin/service-requests/${id}`, {
      method: "PATCH",
      body,
    }),
  createClientAccount: (id: string) =>
    apiFetch<{ data: AdminClientAccount; request: AdminServiceRequest }>(
      `/v1/admin/service-requests/${id}/account`,
      { method: "POST" },
    ),
  createInvoiceFromRequest: (id: string, body: AdminInvoicePayload & { send?: boolean }) =>
    apiFetch<{ data: AdminInvoice; delivery: { email_sent: boolean; message: string }; request: AdminServiceRequest }>(
      `/v1/admin/service-requests/${id}/invoice`,
      { method: "POST", body },
    ),
  createReceiptFromRequest: (id: string, body: AdminReceiptPayload & { send?: boolean }) =>
    apiFetch<{ data: AdminReceipt; delivery: { email_sent: boolean; message: string }; request: AdminServiceRequest }>(
      `/v1/admin/service-requests/${id}/receipt`,
      { method: "POST", body },
    ),
};

export const publicApi = {
  blogPosts: (
    params: { search?: string; category?: string; page?: number; per_page?: number } = {},
  ) => apiFetch<AdminPage<PublicBlogPost>>(`/v1/public/blog-posts${qs(params)}`, { auth: false }),
  blogPost: (slug: string) =>
    apiFetch<{ data: PublicBlogPost }>(`/v1/public/blog-posts/${encodeURIComponent(slug)}`, {
      auth: false,
    }),
  portfolio: (
    params: { search?: string; category?: string; page?: number; per_page?: number } = {},
  ) =>
    apiFetch<AdminPage<PublicPortfolioItem>>(`/v1/public/portfolio${qs(params)}`, { auth: false }),
  packages: () => apiFetch<PublicPackagesResponse>("/v1/public/packages", { auth: false }),
  submitServiceRequest: (body: PublicServiceRequestPayload) =>
    apiFetch<PublicServiceRequestResult>("/v1/public/service-requests", {
      method: "POST",
      auth: false,
      body,
    }),
};

export const authApi = {
  login: (email: string, password: string, merchant_id?: string) =>
    apiFetch<LoginResult>("/v1/auth/login", {
      method: "POST",
      auth: false,
      body: merchant_id ? { email, password, merchant_id } : { email, password },
    }),

  /** Second leg of sign-in: a TOTP, or a recovery code. */
  verifyTwoFactor: (challenge: string, input: { code?: string; recovery_code?: string }) =>
    apiFetch<ChallengeResult>("/v1/auth/two-factor/challenge", {
      method: "POST",
      auth: false,
      body: { challenge, ...input },
    }),

  register: (body: {
    first_name: string;
    last_name: string;
    email: string;
    password: string;
    country: string;
    trading_name?: string;
    phone?: string;
    business_type?: "starter" | "registered";
    is_developer?: boolean;
  }) =>
    apiFetch<{ user: ApiUser; token: string }>("/v1/auth/register", {
      method: "POST",
      auth: false,
      body,
    }),

  me: () => apiFetch<{ data: ApiUser }>("/v1/auth/me"),

  logout: () => apiFetch<{ message: string }>("/v1/auth/logout", { method: "POST" }),

  profile: {
    /** Update the signed-in user's own name and email. */
    update: (body: { name: string; email: string }) =>
      apiFetch<{ user: ApiUser }>("/v1/auth/profile", { method: "PATCH", body }),

    /** Change the signed-in user's own password. */
    changePassword: (body: {
      current_password: string;
      password: string;
      password_confirmation: string;
    }) => apiFetch<{ message: string }>("/v1/auth/password", { method: "POST", body }),
  },

  businesses: {
    /** Every business this email address can sign into. */
    list: () => apiFetch<{ businesses: BusinessSummary[] }>("/v1/auth/businesses"),

    /** Add another business to the signed-in email address. */
    create: (body: { trading_name: string; country: string; password: string }) =>
      apiFetch<{ merchant: ApiUser["merchant"]; user: ApiUser; token: string }>(
        "/v1/auth/businesses",
        { method: "POST", body },
      ),

    /** Swap the session to a sibling business owned by the same email. */
    switch: (merchant_id: string) =>
      apiFetch<{ user: ApiUser; token: string }>("/v1/auth/switch", {
        method: "POST",
        body: { merchant_id },
      }),
  },

  twoFactor: {
    /** Mint a secret and return the QR payload. Not enforced until confirmed. */
    enable: () =>
      apiFetch<{ secret: string; otpauth_url: string }>("/v1/auth/two-factor/enable", {
        method: "POST",
      }),

    /** Prove the authenticator is in sync; returns the one-time recovery codes. */
    confirm: (code: string) =>
      apiFetch<{ message: string; recovery_codes: string[] }>("/v1/auth/two-factor/confirm", {
        method: "POST",
        body: { code },
      }),

    disable: (password: string) =>
      apiFetch<{ message: string }>("/v1/auth/two-factor/disable", {
        method: "POST",
        body: { password },
      }),

    regenerateRecoveryCodes: (password: string) =>
      apiFetch<{ recovery_codes: string[] }>("/v1/auth/two-factor/recovery-codes", {
        method: "POST",
        body: { password },
      }),
  },
};
