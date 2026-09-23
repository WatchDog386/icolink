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
  merchant?: { id: number; trading_name: string; status: string } | null;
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
