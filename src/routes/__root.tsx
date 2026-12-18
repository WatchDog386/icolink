import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useLocation,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, useState, useRef, type ReactNode } from "react";
import { ArrowLeft, House } from "lucide-react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { Toaster } from "../components/ui/sonner";
import { AuthProvider } from "../lib/auth";
import { LoadingOverlay } from "../components/app/LoadingOverlay";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center bg-mist px-5 py-10">
      <main className="mx-auto grid w-full max-w-6xl items-center gap-5 md:grid-cols-[1.15fr_0.85fr] md:gap-12">
        <section className="order-2 md:order-1">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-brand-ink">
            Error 404
          </p>
          <h1 className="mt-4 max-w-lg font-display text-3xl font-bold leading-tight text-ink md:text-4xl">
            It seems you’ve hit a dead end
          </h1>
          <p className="mt-4 max-w-md text-base leading-7 text-muted-foreground">
            Let’s help you find your way back.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => window.history.back()}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-border bg-white px-5 text-sm font-semibold text-foreground transition-colors hover:bg-accent"
            >
              <ArrowLeft size={16} aria-hidden="true" />
              Go back
            </button>
            <Link
              to="/"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <House size={16} aria-hidden="true" />
              Go home
            </Link>
          </div>
          <p className="mt-10 text-xs text-muted-foreground">
            <a
              href="https://storyset.com/web"
              target="_blank"
              rel="noreferrer"
              className="underline decoration-border underline-offset-4 transition-colors hover:text-foreground"
            >
              Web illustrations by Storyset
            </a>
          </p>
        </section>
        <img
          src="/404-storyset.png"
          alt="Two people reconnecting a plug beneath a 404 page not found sign"
          className="order-1 mx-auto aspect-[4/3] w-full max-w-[620px] object-contain md:order-2"
        />
      </main>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "ICOLINK Technologies Limited | Fast, Reliable Internet" },
      {
        name: "description",
        content:
          "Fast, reliable and affordable internet solutions for homes, businesses and communities.",
      },
      { name: "author", content: "ICOLINK Technologies Limited" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&family=Plus+Jakarta+Sans:wght@500;600;700;800&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Roboto:wght@300;400;500;600;700&family=Outfit:wght@300;400;500;600;700&display=swap",
      },
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.ico", sizes: "any" },
      { rel: "icon", href: "/icolink-favicon.png", type: "image/png" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

/** Signed-in areas, which show their own centred loader while a page's data loads. */
const APP_AREAS = /^\/(dashboard|admin|v2|businesses)(\/|$)/;

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const location = useLocation();
  const prevPathRef = useRef(location.pathname);
  const [isNavigating, setIsNavigating] = useState(false);

  useEffect(() => {
    if (location.pathname !== prevPathRef.current) {
      prevPathRef.current = location.pathname;
      setIsNavigating(true);
      const timer = setTimeout(() => setIsNavigating(false), 300);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [location.pathname]);

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Outlet />
        {isNavigating && !APP_AREAS.test(location.pathname) && <LoadingOverlay />}
        <Toaster position="top-right" richColors closeButton />
      </AuthProvider>
    </QueryClientProvider>
  );
}
