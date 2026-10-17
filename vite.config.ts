// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { loadEnv } from "vite";

/** The Laravel API, from .env (VITE_API_URL). */
const apiTarget =
  loadEnv("development", process.cwd(), "VITE_")["VITE_API_URL"]?.replace(/\/$/, "") ??
  "http://localhost:8000";

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  vite: {
    server: {
      // A phone on the Wi-Fi can't reach "localhost:8000" (that's the phone), so off this
      // machine the site calls /api on the dev server, which forwards it here (see src/lib/api.ts).
      proxy: {
        "/api": { target: apiTarget, changeOrigin: true },
      },
      watch: {
        // The Laravel app (vendor/, storage/logs, framework caches) and build output live in
        // this repo but are never imported by src/. Watching them floods the dev server's event
        // loop with chokidar work, which pushes the first SSR request past Vite's fixed 60s
        // module-runner timeout ("transport invoke timed out after 60000ms").
        // The Android project (Gradle caches) is the same story.
        ignored: [
          "**/backend/**",
          "**/.output/**",
          "**/.wrangler/**",
          "**/.kilo/**",
          "**/android/**",
        ],
      },
      // Transform the SSR graph at startup instead of on the first page request.
      warmup: {
        // The browser side of the phone flow (splash → sign-in → dashboard), compiled
        // up front so a phone on a forwarded port isn't left waiting on each first request.
        clientFiles: [
          "./src/router.tsx",
          "./src/routes/__root.tsx",
          "./src/routes/_marketing.tsx",
          "./src/routes/login.tsx",
          "./src/routes/login-success.tsx",
          "./src/routes/dashboard.tsx",
          "./src/routes/dashboard.index.tsx",
          "./src/components/app/Shell.tsx",
          "./src/components/app/MobileNav.tsx",
        ],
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
