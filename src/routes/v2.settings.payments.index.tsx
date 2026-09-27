import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/v2/settings/payments/")({
  beforeLoad: () => {
    throw redirect({ to: "/v2/settings/payments/collections", replace: true });
  },
});
