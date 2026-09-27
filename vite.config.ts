// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  vite: {
    server: {
      watch: {
        // The Laravel app (vendor/, storage/logs, framework caches) and build output live in
        // this repo but are never imported by src/. Watching them floods the dev server's event
        // loop with chokidar work, which pushes the first SSR request past Vite's fixed 60s
        // module-runner timeout ("transport invoke timed out after 60000ms").
        ignored: ["**/backend/**", "**/.output/**", "**/.wrangler/**", "**/.kilo/**"],
      },
      // Transform the SSR graph at startup instead of on the first page request.
      warmup: {
        ssrFiles: [
          "./src/server.ts",
          "./src/start.ts",
          "./src/router.tsx",
          "./src/routeTree.gen.ts",
          "./src/routes/**/*.tsx",
        ],
      },
    },
  },
});
