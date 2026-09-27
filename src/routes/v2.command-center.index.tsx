import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/v2/command-center/")({
  beforeLoad: () => {
    throw redirect({ to: "/v2/command-center/conversations", replace: true });
  },
});
