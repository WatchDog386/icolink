import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { Shell, merchantNav } from "@/components/app/Shell";
import { ScreenLoader } from "@/components/app/LoadingOverlay";
import { toast } from "@/lib/actions";
import { authApi, getToken } from "@/lib/api";
import { isApprovedMerchant, useAuth } from "@/lib/auth";

export const Route = createFileRoute("/dashboard")({
  component: DashboardLayout,
});

/**
 * Session gate for the main dashboard.
 *
 * The check runs in the component rather than in `beforeLoad` because the
 * token lives in localStorage, which does not exist during SSR — a loader
 * guard would decide "anonymous" on the server and flash the login page on
 * every hard refresh. `status === "loading"` is the window while /auth/me is
 * in flight, and must not redirect.
 *
 * This is every merchant's home, before and after approval. Once a business
 * is approved its owner can also open the Command Center (/v2) from here, and
 * come back; both read the same API, so they always show the same data.
 */
function DashboardLayout() {
  const { status, user, signIn } = useAuth();
  const inReview = status === "authenticated" && !!user?.merchant && !isApprovedMerchant(user);
  const wasInReview = useRef(false);

  // While the business is in review, re-read the session now and then so the
  // dashboard switches to live as soon as it is approved, without signing out
  // and back in. Failures are ignored: a blip in the API must not end the
  // session.
  useEffect(() => {
    if (!inReview) return;
    wasInReview.current = true;
    const check = () => {
      const token = getToken();
      if (!token) return;
      authApi.me().then(
        ({ data }) => {
          if (isApprovedMerchant(data)) signIn(token, data);
        },
        () => {},
      );
    };
    const onVisible = () => document.visibilityState === "visible" && check();
    document.addEventListener("visibilitychange", onVisible);
    const timer = window.setInterval(check, 60_000);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.clearInterval(timer);
    };
  }, [inReview, signIn]);

  useEffect(() => {
    if (wasInReview.current && isApprovedMerchant(user)) {
      wasInReview.current = false;
      toast.success("Your business is approved. Live payments are now on.");
    }
  }, [user]);

  if (status === "loading") {
    return <ScreenLoader />;
  }

  if (status === "anonymous") {
    return <Navigate to="/login" replace />;
  }

  // Operators have their own console and no business of their own.
  if (user?.is_platform_admin && !user.merchant) {
    return <Navigate to="/admin" replace />;
  }

  return (
    <Shell
      groups={merchantNav}
      scope="Merchant workspace"
      account={user?.merchant?.trading_name ?? user?.name ?? "Your workspace"}
    />
  );
}
