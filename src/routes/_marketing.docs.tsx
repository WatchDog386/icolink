import { createFileRoute, Outlet } from "@tanstack/react-router";
import { DocsChromeProvider, DocsMasthead } from "@/components/app/marketing/DocsChrome";

export const Route = createFileRoute("/_marketing/docs")({
  component: DocsLayout,
});

/**
 * Shell for the two documentation tabs. Holding the masthead here keeps the
 * Docs|API switcher and the search query alive across a move between
 * /docs and /docs/api, which each render their own sidebar and content.
 */
function DocsLayout() {
  return (
    <DocsChromeProvider>
      <DocsMasthead />
      <Outlet />
    </DocsChromeProvider>
  );
}
