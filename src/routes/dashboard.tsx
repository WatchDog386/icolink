import { createFileRoute, Navigate } from "@tanstack/react-router";
import { Shell, merchantNav } from "@/components/app/Shell";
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
    return (
      <div className="grid min-h-screen place-items-center bg-white">
        <div className="flex flex-col items-center gap-3">
          <span className="size-6 animate-spin rounded-full border-2 border-gray-200 border-t-brand" />
          <p className="text-sm text-gray-500">Checking your session…</p>
        </div>
      </div>
    );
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
