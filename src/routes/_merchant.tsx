import { createFileRoute } from "@tanstack/react-router";
import { Shell, merchantNav } from "@/components/app/Shell";

export const Route = createFileRoute("/_merchant")({
  component: () => (
    <Shell groups={merchantNav} scope="Merchant workspace" account="Duka Fresh" environment="Sandbox" />
  ),
});
