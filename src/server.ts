import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

const DEFAULT_API_TARGETS = ["http://127.0.0.1:8000", "http://127.0.0.1:8080"];
let workingApiTarget: string | undefined;

function envValue(name: string): string | undefined {
  if (typeof process === "undefined") return undefined;
  return process.env[name];
}

function apiTargets(requestOrigin: string): string[] {
  const configured = [
    envValue("API_PROXY_TARGET"),
    envValue("BACKEND_URL"),
    envValue("VITE_API_URL"),
  ]
    .map((value) => value?.trim().replace(/\/+$/, ""))
    .filter((value): value is string => Boolean(value));

  const candidates = workingApiTarget
    ? [workingApiTarget]
    : configured.length > 0
      ? configured
      : DEFAULT_API_TARGETS;

  return candidates.filter((target) => {
    try {
      return new URL(target).origin !== requestOrigin;
    } catch {
      return false;
    }
  });
}

/**
 * Same-origin `/api/*` requests belong to Laravel, not to the SSR router.
 * Nginx sends the whole domain here, so forward them to the backend instead
 * of letting TanStack Start answer "Only HTML requests are supported here".
 */
async function proxyApiRequest(request: Request): Promise<Response | null> {
  const incoming = new URL(request.url);
  const targets = apiTargets(incoming.origin);
  if (targets.length === 0) return null;

  const headers = new Headers(request.headers);
  for (const name of ["connection", "content-length", "expect", "keep-alive", "te", "transfer-encoding", "upgrade"]) {
    headers.delete(name);
  }
  headers.set("x-forwarded-host", incoming.host);
  headers.set("x-forwarded-proto", incoming.protocol.replace(":", ""));
  const hasBody = request.method !== "GET" && request.method !== "HEAD";
  const body = hasBody ? await request.arrayBuffer() : undefined;

  for (const base of targets) {
    const target = new URL(base);
    headers.set("host", target.host);
    const init: RequestInit = {
      method: request.method,
      headers,
      redirect: "manual",
    };
    if (body) {
      init.body = body;
    }

    try {
      const upstream = await fetch(`${base}${incoming.pathname}${incoming.search}`, init);
      workingApiTarget = base;

      const responseHeaders = new Headers();
      upstream.headers.forEach((value, key) => {
        const lower = key.toLowerCase();
        if (lower === "content-encoding" || lower === "content-length" || lower === "transfer-encoding") {
          return;
        }
        responseHeaders.append(key, value);
      });
      const cookies = upstream.headers.getSetCookie?.() ?? [];
      if (cookies.length > 0) {
        responseHeaders.delete("set-cookie");
        for (const cookie of cookies) responseHeaders.append("set-cookie", cookie);
      }

      return new Response(upstream.body, {
        status: upstream.status,
        statusText: upstream.statusText,
        headers: responseHeaders,
      });
    } catch (error) {
      if (workingApiTarget === base) workingApiTarget = undefined;
      console.error(`API proxy: ${base} unreachable`, error);
    }
  }

  return Response.json(
    { message: "Cannot reach the API server. Please try again shortly." },
    { status: 502 },
  );
}

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    const pathname = new URL(request.url).pathname;
    if (pathname === "/api" || pathname.startsWith("/api/")) {
      const proxied = await proxyApiRequest(request);
      if (proxied) return proxied;
    }

    try {
      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      return await normalizeCatastrophicSsrResponse(response);
    } catch (error) {
      console.error(error);
      return new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
  },
};
