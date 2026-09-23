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

const TOKEN_KEY = "pf-auth-token";

/** Set VITE_API_URL in .env to point at a non-default backend. */
export const API_URL: string =
  (import.meta.env["VITE_API_URL"] as string | undefined)?.replace(/\/$/, "") ??
  "http://localhost:8000";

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
}

export async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, auth = true, signal } = options;

  const headers: Record<string, string> = {
    Accept: "application/json",
  };
  if (body !== undefined) headers["Content-Type"] = "application/json";

  const token = auth ? getToken() : null;
  if (token) headers["Authorization"] = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(`${API_URL}/api${path}`, {
      method,
      headers,
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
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
  business: {
    trading_name: string | null;
    business_type: string | null;
    industry: string | null;
    category: string | null;
    size: string | null;
    annual_volume: string | null;
    description: string | null;
    website: string | null;
    country: string | null;
    address: string | null;
  };
  contact: { name: string | null; email: string | null; phone: string | null };
  owner: {
    name: string | null;
    id_type: string | null;
    id_number: string | null;
    dob: string | null;
    nationality: string | null;
    ownership_percent: number | null;
  };
  settlement: {
    bank_name: string | null;
    account_name: string | null;
    account_number: string | null;
    branch_code: string | null;
    account_type: string | null;
  };
  declarations: {
    terms_accepted: boolean;
    privacy_accepted: boolean;
    aml_acknowledged: boolean;
    data_processing_accepted: boolean;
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

export interface ChallengeResult {
  user: ApiUser;
  token: string;
  recovery_codes_remaining: number;
  used_recovery_code: boolean;
}

/* --------------------------------------------------------------- requests */

/** Builds a query string, dropping empty values. */
function qs(params: Record<string, string | number | boolean | undefined>): string {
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

  merchants: (params: { search?: string; status?: string; page?: number } = {}) =>
    apiFetch<AdminMerchantPage>(`/v1/admin/merchants${qs(params)}`),

  merchant: (id: string) => apiFetch<AdminMerchantDetail>(`/v1/admin/merchants/${id}`),

  /** `reason` is required by the API when declining or suspending. */
  setMerchantStatus: (id: string, status: MerchantStatus, reason?: string) =>
    apiFetch<{ id: string; status: MerchantStatus; review_notes: string | null }>(
      `/v1/admin/merchants/${id}/status`,
      { method: "PATCH", body: reason ? { status, reason } : { status } },
    ),

  users: (params: { search?: string; filter?: string; page?: number } = {}) =>
    apiFetch<AdminPage<AdminUser>>(`/v1/admin/users${qs(params)}`),

  payments: (params: { search?: string; status?: string; provider?: string; page?: number } = {}) =>
    apiFetch<AdminPage<AdminPayment>>(`/v1/admin/payments${qs(params)}`),

  audit: (params: { search?: string; operators_only?: boolean; page?: number } = {}) =>
    apiFetch<AdminPage<AdminAuditEntry>>(`/v1/admin/audit${qs(params)}`),

  health: (hours = 24) => apiFetch<AdminHealth>(`/v1/admin/health?hours=${hours}`),
};

export const authApi = {
  login: (email: string, password: string) =>
    apiFetch<LoginResult>("/v1/auth/login", {
      method: "POST",
      auth: false,
      body: { email, password },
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
