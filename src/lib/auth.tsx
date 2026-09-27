import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { ApiError, authApi, getToken, setToken, type ApiUser } from "@/lib/api";

/**
 * Session state for the dashboard.
 *
 * `status` distinguishes "we have not checked yet" from "checked, not signed
 * in" — without that the route guard would bounce every hard refresh to the
 * login page before the token had a chance to be validated.
 */
type AuthStatus = "loading" | "authenticated" | "anonymous";

interface AuthValue {
  status: AuthStatus;
  user: ApiUser | null;
  /** Adopt a token returned by login or the 2FA challenge. */
  signIn: (token: string, user: ApiUser) => void;
  signOut: () => Promise<void>;
  /** Re-read /auth/me, e.g. after toggling 2FA. */
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  /**
   * Always starts as "loading", including during SSR.
   *
   * Seeding this from getToken() looked cheaper but produced a hydration
   * mismatch: localStorage does not exist on the server, so SSR decided
   * "anonymous" and emitted a redirect, while the client — which can see the
   * token — decided "loading". A signed-in user refreshing the page could be
   * bounced to /login before the session check had a chance to run.
   */
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [user, setUser] = useState<ApiUser | null>(null);

  const loadSession = useCallback(async () => {
    if (!getToken()) {
      setUser(null);
      setStatus("anonymous");
      return;
    }
    try {
      const { data } = await authApi.me();
      setUser(data);
      setStatus("authenticated");
    } catch (error) {
      // A rejected token is a dead session; anything else (backend down) is
      // not the user's fault, but either way there is no usable session.
      if (error instanceof ApiError && error.status === 401) setToken(null);
      setUser(null);
      setStatus("anonymous");
    }
  }, []);

  useEffect(() => {
    void loadSession();
  }, [loadSession]);

  const signIn = useCallback((token: string, nextUser: ApiUser) => {
    setToken(token);
    setUser(nextUser);
    setStatus("authenticated");
  }, []);

  const signOut = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Revoking server-side is best-effort; the local session goes either way.
    }
    setToken(null);
    setUser(null);
    setStatus("anonymous");
  }, []);

  const value = useMemo<AuthValue>(
    () => ({ status, user, signIn, signOut, refresh: loadSession }),
    [status, user, signIn, signOut, loadSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * An approved business. Its users get the live dashboard at /v2; everyone
 * else stays on the onboarding dashboard at /dashboard until review is done.
 */
export function isApprovedMerchant(user: ApiUser | null | undefined): boolean {
  return Boolean(user?.merchant && ["active", "approved"].includes(user.merchant.status));
}

/**
 * The business owner: whoever creates a business gets the "admin" role.
 * Team members have other roles; they use the classic dashboard and never
 * see compliance.
 */
export function isBusinessAdmin(user: ApiUser | null | undefined): boolean {
  return user?.role === "admin";
}

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
