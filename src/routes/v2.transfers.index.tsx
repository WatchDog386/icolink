import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/v2/transfers/")({
  beforeLoad: () => {
    throw redirect({ to: "/v2/transfers/single", replace: true });
  },
});
