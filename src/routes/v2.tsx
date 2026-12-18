import { createFileRoute, Navigate } from "@tanstack/react-router";
import { LiveShell } from "@/components/app/live/LiveShell";
import { ScreenLoader } from "@/components/app/LoadingOverlay";
import { isApprovedMerchant, isBusinessAdmin, useAuth } from "@/lib/auth";

export const Route = createFileRoute("/v2")({
  head: () => ({
    meta: [{ title: "ICOLINK Dashboard" }, { name: "robots", content: "noindex" }],
  }),
  component: LiveLayout,
});

/**
 * The new dashboard, for the owner of an approved business. Team members
 * and businesses still in review use the classic dashboard.
 *
 * Checked in the component, not `beforeLoad`, for the same reason as
 * /dashboard: the token lives in localStorage, which SSR cannot see. A
 * business still in review is sent back to the onboarding dashboard.
 */
function LiveLayout() {
  const { status, user } = useAuth();

  if (status === "loading") return <ScreenLoader className="bg-lv-canvas" />;
  if (status === "anonymous") return <Navigate to="/login" replace />;
  // Operators have their own console and no business of their own.
  if (user?.is_platform_admin && !user.merchant) return <Navigate to="/admin" replace />;
  if (!isApprovedMerchant(user) || !isBusinessAdmin(user)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <LiveShell />;
}
