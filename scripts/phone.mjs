/**
 * `npm run phone`: the site as a phone should see it, on this PC's Wi-Fi.
 *
 * `npm run dev` serves ~300 separate, untranspiled modules compiled on demand.
 * That is fine on this machine but a phone over Wi-Fi can sit on a blank page
 * spinner for ages (or fail outright on an older browser). This builds the
 * production bundle instead (a few minified files, for a Node server rather
 * than Cloudflare), serves it on every interface, and forwards /api to the
 * Laravel backend in .env, so phones sign in through the same origin.
 *
 *   npm run phone            → http://<this PC's Wi-Fi IP>:3000
 *   PORT=4000 npm run phone  → another port
 */
import { spawn, spawnSync } from "node:child_process";
import http from "node:http";
import os from "node:os";
import { loadEnv } from "vite";

const PORT = Number(process.env.PORT ?? 3000);
const INNER_PORT = PORT + 1;
const api = new URL(
  loadEnv("production", process.cwd(), "VITE_")["VITE_API_URL"] ?? "http://localhost:8000",
);

console.log("Building the production bundle…");
const build = spawnSync("npx vite build", {
  stdio: "inherit",
  shell: true,
  env: { ...process.env, NITRO_PRESET: "node-server" },
});
if (build.status !== 0) process.exit(build.status ?? 1);

// The built site, on a private port; the proxy below is what phones talk to.
const site = spawn(process.execPath, [".output/server/index.mjs"], {
  stdio: "inherit",
  env: { ...process.env, PORT: String(INNER_PORT), HOST: "127.0.0.1" },
});
site.on("exit", (code) => process.exit(code ?? 0));
process.on("SIGINT", () => site.kill());

function forward(req, res, target) {
  const upstream = http.request(
    {
      hostname: target.hostname,
      port: target.port,
      path: req.url,
      method: req.method,
      headers: { ...req.headers, host: target.host },
    },
    (answer) => {
      res.writeHead(answer.statusCode ?? 502, answer.headers);
      answer.pipe(res);
    },
  );
  upstream.on("error", () => {
    if (!res.headersSent) res.writeHead(502, { "content-type": "text/plain" });
    res.end(`Can't reach ${target.host}`);
  });
  req.pipe(upstream);
}

const siteTarget = new URL(`http://127.0.0.1:${INNER_PORT}`);

const server = http.createServer((req, res) => {
  forward(req, res, req.url?.startsWith("/api/") ? api : siteTarget);
});

server.on("error", (err) => {
  console.error(
    err.code === "EADDRINUSE"
      ? `\nPort ${PORT} is already in use — is \`npm run phone\` already running? Stop it, or use PORT=4000.`
      : err,
  );
  site.kill();
  process.exit(1);
});

server.listen(PORT, "0.0.0.0", () => {
  const lan = Object.values(os.networkInterfaces())
    .flat()
    .filter((n) => n && n.family === "IPv4" && !n.internal)
    .map((n) => `http://${n.address}:${PORT}`);
  console.log(`\nOpen on your phone (same Wi-Fi):\n  ${lan.join("\n  ")}`);
  console.log(`API calls go to ${api.origin}\n`);
});
