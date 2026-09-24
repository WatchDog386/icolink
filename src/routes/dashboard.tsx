import { createFileRoute, Navigate } from "@tanstack/react-router";
import { Shell, merchantNav } from "@/components/app/Shell";
import { LoadingOverlay } from "@/components/app/LoadingOverlay";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/dashboard")({
  component: DashboardLayout,
});

/**
 * Session gate for the whole dashboard.
 *
 * The check runs in the component rather than in `beforeLoad` because the
 * token lives in localStorage, which does not exist during SSR — a loader
 * guard would decide "anonymous" on the server and flash the login page on
 * every hard refresh. `status === "loading"` is the window while /auth/me is
 * in flight, and must not redirect.
 */
function DashboardLayout() {
  const { status, user } = useAuth();

  if (status === "loading") {
    return <LoadingOverlay />;
  }

  if (status === "anonymous") {
    return <Navigate to="/login" replace />;
  }

  return (
    <Shell
      groups={merchantNav}
      scope="Merchant workspace"
      account={user?.merchant?.trading_name ?? user?.name ?? "Your workspace"}
    />
  );
}
