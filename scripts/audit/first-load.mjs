/**
 * The JavaScript a first visit downloads, per kind of page, before any click.
 *
 *   npm run build && node scripts/audit/first-load.mjs
 *
 * `clientBoundary.test.ts` adds up source files over the whole site, which is a
 * proxy: it cannot say what one reader waits for. This starts the production
 * build, opens one page of each kind in Chrome, touches nothing, and adds up
 * the gzipped size of every script the page asked for.
 *
 * Two columns, because they answer different questions:
 *   page    scripts named in the HTML: what stands between the reader and a
 *           page that responds
 *   quiet   everything fetched by the time the page has gone quiet: also what
 *           loads after hydration (a simulator, the search page, the answer
 *           checker) and what Next prefetches for links in view
 *
 * Counting only the HTML would let code move into the second column and look
 * like a saving. Both have a limit. Exits 1 above either, 2 when it could not
 * measure. Sizes come from the files on disk, so a slow machine or a warm cache
 * does not change them.
 */
import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { Page, SHARED_PORT, launchChrome } from "./cdp.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const PORT = Number(process.env.PORT ?? 3417);
const BASE = `http://localhost:${PORT}`;
// The same variable next.config.ts reads, to measure a build kept in another folder.
const DIST = path.join(ROOT, process.env.NEXT_DIST_DIR || ".next");
// The search page is fetched at the latest 5 seconds after load.
const QUIET_MS = 7000;

/** Gzipped KB, 3 to 5% above the build of 2026-12-27. `null`: not set, only reported. */
const PAGES = [
  // The Library's open lesson brings its figure (about 8 KB), and the field its suggestions.
  { kind: "home", route: "/", page: 175, quiet: 293 },
  { kind: "lesson", route: "/lessons/quantum-computing/qubits-and-quantum-states/what-is-a-qubit", page: 255, quiet: 291 },
  { kind: "problem", route: "/problems/superposition-vs-mixture", page: 175, quiet: 193 },
  { kind: "simulator", route: "/simulators/bloch-sphere", page: 161, quiet: 306 },
  { kind: "course list", route: "/learn", page: 167, quiet: 328 },
  { kind: "glossary", route: "/glossary", page: 158, quiet: 168 },
  // Answers 404 while accounts are switched off, as they are until the keys exist.
  { kind: "account", route: "/account", page: null, quiet: null, optional: true },
];

const sizes = new Map();
/** Gzipped KB of a script of the build, by its address. */
function kb(url) {
  const file = path.join(DIST, decodeURIComponent(new URL(url, BASE).pathname.replace(/^\/_next\//, "")));
  if (!sizes.has(file)) sizes.set(file, gzipSync(readFileSync(file)).length / 1024);
  return sizes.get(file);
}
const sum = (urls) => [...urls].reduce((total, url) => total + kb(url), 0);
const isScript = (url) => /\/_next\/static\/[^?]*\.js(\?|$)/.test(url);
const bare = (url) => new URL(url, BASE).pathname;

/** Scripts the HTML names, without the `nomodule` one that only old browsers run. */
function namedIn(html) {
  const tags = html.match(/<(?:script|link)\b[^>]*>/g) ?? [];
  return new Set(
    tags
      .filter((tag) => !/\bnomodule\b/i.test(tag))
      .map((tag) => /\b(?:src|href)="([^"]+)"/.exec(tag)?.[1])
      .filter((url) => url && isScript(url))
      .map(bare)
  );
}

if (!existsSync(path.join(DIST, "BUILD_ID"))) {
  console.error(`No production build in ${DIST}. Run npm run build first.`);
  process.exit(2);
}

const server = spawn(process.execPath, [path.join(ROOT, "node_modules/next/dist/bin/next"), "start", "-p", String(PORT)], {
  cwd: ROOT,
  stdio: "ignore",
});
let chrome;
let failed = 0;
let unmeasured = 0;
try {
  const deadline = Date.now() + 60_000;
  for (;;) {
    if (server.exitCode !== null) throw new Error(`next start ended with code ${server.exitCode}; is port ${PORT} in use?`);
    if (await fetch(`${BASE}/robots.txt`).then((res) => res.ok, () => false)) break;
    if (Date.now() > deadline) throw new Error("next start did not answer within 60 s");
    await new Promise((resolve) => setTimeout(resolve, 300));
  }

  chrome = await launchChrome({ port: SHARED_PORT });
  console.log(`build ${readFileSync(path.join(DIST, "BUILD_ID"), "utf8").trim()}, KB gzipped (limit)`);
  for (const { kind, route, optional, ...limits } of PAGES) {
    // An error page is small, and would pass.
    const response = await fetch(BASE + route);
    if (!response.ok) {
      console.log(`${kind.padEnd(12)} not measured: ${route} answers ${response.status}`);
      if (!(optional && response.status === 404)) unmeasured += 1;
      continue;
    }
    const named = namedIn(await response.text());

    const page = await Page.open(chrome.port, { width: 1280, height: 900 });
    const asked = new Set();
    page.ws.addEventListener("message", (event) => {
      const { method, params } = JSON.parse(event.data);
      if (method === "Network.requestWillBeSent" && isScript(params.request.url)) asked.add(bare(params.request.url));
    });
    await page.send("Network.enable");
    const { timedOut } = await page.goto(BASE + route, { settleMs: QUIET_MS });
    await page.send("Page.close").catch(() => {});
    if (timedOut || asked.size === 0) {
      console.log(`${kind.padEnd(12)} not measured: ${timedOut ? "the page did not finish loading" : "no scripts seen"}`);
      unmeasured += 1;
      continue;
    }

    const measured = { page: sum(named), quiet: sum(asked) };
    const cells = Object.entries(measured).map(([name, value]) => {
      const limit = limits[name];
      const over = limit !== null && value > limit;
      if (over) failed += 1;
      return `${name} ${value.toFixed(1).padStart(6)} ${limit === null ? "(no limit)" : `(${limit})`}${over ? " OVER" : ""}`;
    });
    console.log(`${kind.padEnd(12)} ${cells.join("   ")}   ${asked.size} files`);
  }
} catch (error) {
  console.error(error.message);
  unmeasured += 1;
} finally {
  await chrome?.close();
  server.kill();
}
process.exit(failed > 0 ? 1 : unmeasured > 0 ? 2 : 0);
