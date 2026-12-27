/**
 * Screenshots a rendered page at real widths, in both themes, through one
 * shared headless Chrome that stays open between runs.
 *
 *   node scripts/audit/shot.mjs /lessons/a/b/c --out dir/name
 *   node scripts/audit/shot.mjs file:///C:/x/mock.html --w 1440 --theme dark
 *
 * Options
 *   --out PATH      file prefix (default: sq-shot in the temp folder)
 *   --w 1440,390    widths; under 700 is emulated as a phone at 2x
 *   --theme light,dark   both from one page load (default: light)
 *   --sel CSS       clip to one element instead of the page
 *   --slices N      split the page into images N px tall (default 1800, 0 = one)
 *   --max N         at most N slices (default 6)
 *   --from Y        start the first slice at Y
 *   --eval JS       run before the picture (click, drag, set a slider)
 *   --wait MS       extra wait after load and after --eval (default 500)
 *   --h N           viewport height (default 900, phone 844)
 *   --reduced       emulate prefers-reduced-motion
 *   --fold          only the first viewport
 *   --close         shut the shared browser down
 *
 * If the dev server has a compile error anywhere, it waits up to 3 minutes for
 * the repair, and then fails without a picture.
 *
 * Prints one line per image, then a JSON line per view with the page height,
 * elements wider than the viewport, small text and any console errors.
 */
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { findChrome, Page, SHARED_PORT } from "./cdp.mjs";
import { useLessons as addLessons } from "./dev-lesson.mjs";
import { takeSlot } from "./limit.mjs";

const PORT = SHARED_PORT;
const BASE = process.env.SQ_BASE ?? "http://localhost:3000";

function parseArgs(argv) {
  const flags = new Set(["reduced", "fold", "close"]);
  const options = { urls: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (!arg.startsWith("--")) options.urls.push(arg);
    else if (flags.has(arg.slice(2))) options[arg.slice(2)] = true;
    else options[arg.slice(2)] = argv[(i += 1)];
  }
  return options;
}

async function browserVersion() {
  // Only a refused connection means that no browser runs. On a full machine a
  // running one can take seconds to answer, and a second one must not start.
  for (let attempt = 0; attempt < 6; attempt += 1) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/version`, {
        signal: AbortSignal.timeout(5000),
      });
      return res.ok ? await res.json() : null;
    } catch (error) {
      if (error.name !== "TimeoutError") return null;
    }
  }
  return null;
}

/** Starts the shared browser if none answers. One caller at a time: two that
 *  start together fight over the port, and the loser ends up listening on IPv6
 *  only, where nobody looks for it. */
async function ensureBrowser() {
  if (await browserVersion()) return;
  const release = await takeSlot("lessons");
  try {
    for (let i = 0; i < 6; i += 1) {
      if (await browserVersion()) return;
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
    spawn(
      findChrome(),
      [
        "--headless=new",
        `--remote-debugging-port=${PORT}`,
        "--remote-debugging-address=127.0.0.1",
        `--user-data-dir=${path.join(tmpdir(), `sq-shared-chrome-${Date.now()}`)}`,
        "--no-first-run",
        "--no-default-browser-check",
        "--disable-extensions",
        "--disable-background-networking",
        "--hide-scrollbars",
        "about:blank",
      ],
      { stdio: "ignore", detached: true },
    ).unref();
    for (let i = 0; i < 200; i += 1) {
      if (await browserVersion()) return;
      await new Promise((resolve) => setTimeout(resolve, 150));
    }
    throw new Error("the shared Chrome did not start");
  } finally {
    release();
  }
}

/** The shared browser is restarted now and then to free its memory. */
class BrowserGone extends Error {}

/** A tab in its own browser context, so another run's theme or saved progress
 *  cannot reach it. Chrome throws the context away when this process ends,
 *  however it ends; a leftover tab would keep its route busy on the server. */
async function openPrivatePage({ width, height, mobile, deviceScaleFactor }) {
  const connect = async (url) => {
    const ws = new WebSocket(url);
    await new Promise((resolve, reject) => {
      ws.addEventListener("open", resolve, { once: true });
      ws.addEventListener("error", reject, { once: true });
    });
    const page = new Page(ws);
    const send = page.send.bind(page);
    // Without this, a command to a closed browser waits a minute for its answer.
    page.send = async (...args) => {
      if (ws.readyState !== WebSocket.OPEN) throw new BrowserGone("the browser closed");
      return send(...args);
    };
    ws.addEventListener("close", () => {
      for (const { reject } of page.pending.values()) reject(new BrowserGone("the browser closed"));
      page.pending.clear();
    });
    return page;
  };
  const version = await browserVersion();
  if (!version) throw new BrowserGone("the browser does not answer");
  const browser = await connect(version.webSocketDebuggerUrl);
  const { browserContextId } = await browser.send("Target.createBrowserContext", { disposeOnDetach: true });
  const { targetId } = await browser.send("Target.createTarget", { url: "about:blank", browserContextId });
  const page = await connect(`ws://127.0.0.1:${PORT}/devtools/page/${targetId}`);
  await page.send("Page.enable");
  await page.send("Runtime.enable");
  await page.send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor, mobile });
  page.close = async () => {
    await browser.send("Target.disposeBrowserContext", { browserContextId }).catch(() => {});
    page.ws.close();
    browser.ws.close();
  };
  return page;
}

const PROBE = `(() => {
  const vw = document.documentElement.clientWidth;
  const wide = [], small = {};
  for (const el of document.body.querySelectorAll("*")) {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    if (r.right > vw + 1 && !el.closest("svg") && el.tagName !== "CANVAS") {
      let p = el.parentElement, scrolls = false;
      while (p) { const o = getComputedStyle(p).overflowX; if (o === "auto" || o === "scroll") { scrolls = true; break; } p = p.parentElement; }
      if (!scrolls && wide.length < 8) wide.push(el.tagName.toLowerCase() + "." + String(el.className).slice(0, 60) + " right=" + Math.round(r.right));
    }
    const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (own && !el.closest("math, .sr-only")) {
      let size = parseFloat(getComputedStyle(el).fontSize);
      const svg = el.closest("svg");
      if (svg && svg.getScreenCTM()) size *= Math.abs(svg.getScreenCTM().a);
      const key = size.toFixed(1);
      if (size < 15.5) small[key] = (small[key] || 0) + 1;
    }
  }
  return { height: document.documentElement.scrollHeight, scrollWidth: document.documentElement.scrollWidth, clientWidth: vw, wide, textUnder16: small };
})()`;

/**
 * While any file in use fails to compile, `next dev` answers 500 on every
 * route, also those that never import the file. Returns what is broken, or null.
 */
async function compileError(url) {
  if (!url.startsWith("http")) return null;
  const probe = await fetch(new URL("/manifest.webmanifest", url), { signal: AbortSignal.timeout(40_000) }).catch(() => null);
  if (probe?.status !== 500) return null;
  const data = (await probe.text()).match(/id="__NEXT_DATA__"[^>]*>(.*?)<\/script>/s)?.[1];
  try {
    return JSON.parse(data).err.message.replace(/\x1b\[\d+m/g, "").split("\n").slice(0, 2).join(" ");
  } catch {
    return "unknown file, see the dev server log";
  }
}

class Broken extends Error {}

/** One page load per width. The themes are switched on the loaded page, because
 *  loading is the slow part. */
async function capture(url, width, themes, options) {
  const phone = width < 700;
  const height = Number(options.h ?? (phone ? 844 : 900));
  const page = await openPrivatePage({
    width,
    height,
    mobile: phone,
    deviceScaleFactor: phone ? 2 : 1,
  });
  const setMedia = (theme) =>
    page.emulateMedia([
      { name: "prefers-color-scheme", value: theme },
      ...(options.reduced ? [{ name: "prefers-reduced-motion", value: "reduce" }] : []),
    ]);
  try {
    let theme = themes[0];
    await setMedia(theme);
    // Set the stored theme before any page script runs. file:// mocks read
    // the query string instead.
    await page.send("Page.addScriptToEvaluateOnNewDocument", {
      source: `try { localStorage.setItem("studyquantum:theme", ${JSON.stringify(theme)}) } catch {}
        document.addEventListener("DOMContentLoaded", () => document.documentElement.setAttribute("data-theme", ${JSON.stringify(theme)}));`,
    });
    const wait = Number(options.wait ?? 500);
    // The dev server restarts now and then. Wait for it instead of taking a
    // picture of the browser's error page.
    let status;
    for (let attempt = 0; ; attempt += 1) {
      status = await page.goto(url, { settleMs: wait, skeletonTimeoutMs: 20_000 });
      if (!(await page.eval("location.href")).startsWith("chrome-error:")) break;
      if (attempt === 5) throw new Error("the server refused the connection six times");
      await new Promise((resolve) => setTimeout(resolve, 6000));
    }
    const said = [...page.pageErrors, ...page.consoleMessages.map((m) => m.text), await page.eval("document.body.innerText")];
    if (said.some((text) => text.includes("has no development route"))) {
      throw new BrowserGone("the dev server had dropped this lesson");
    }
    const answer = await page.eval("performance.getEntriesByType('navigation')[0]?.responseStatus");
    const broken = answer === 500 ? await compileError(url) : null;
    if (broken) throw new Broken(broken);
    // Walk down the page once so lazy figures mount, then go back up.
    if (!options.fold) {
      await page.eval(`(async () => {
        const step = innerHeight * 0.8;
        for (let y = 0; y < Math.min(document.documentElement.scrollHeight, 40000); y += step) {
          scrollTo({ top: y, behavior: "instant" }); await new Promise((r) => setTimeout(r, 60));
        }
        scrollTo({ top: 0, behavior: "instant" });
        await document.fonts.ready;
        await new Promise((r) => setTimeout(r, 250));
      })()`);
    }
    if (options.eval) {
      const result = await page.eval(options.eval);
      if (result !== undefined) console.log(`eval ${width} ${theme}: ${JSON.stringify(result)}`);
      await new Promise((resolve) => setTimeout(resolve, wait));
    }
    for (theme of themes) {
    if (theme !== themes[0]) {
      await setMedia(theme);
      await page.eval(`document.documentElement.setAttribute("data-theme", ${JSON.stringify(theme)})`);
      await new Promise((resolve) => setTimeout(resolve, 350));
    }
    const out = [];
    const info = await page.eval(PROBE);
    const many = options.urls.length > 1;
    const slug = new URL(url).pathname.split("/").filter(Boolean).pop() ?? "home";
    const prefix = (options.out ?? path.join(tmpdir(), "sq-shot")) + (many ? `-${slug}` : "");
    mkdirSync(path.dirname(path.resolve(prefix)), { recursive: true });

    let clips;
    if (options.sel) {
      const box = await page.eval(`(() => {
        const el = document.querySelector(${JSON.stringify(options.sel)});
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { x: Math.max(0, r.x + scrollX - 8), y: Math.max(0, r.y + scrollY - 8), width: r.width + 16, height: r.height + 16 };
      })()`);
      if (!box) throw new Error(`nothing matches ${options.sel}`);
      clips = [box];
    } else if (options.fold) {
      clips = [{ x: 0, y: 0, width, height }];
    } else {
      const slice = Number(options.slices ?? 1800) || info.height;
      const from = Number(options.from ?? 0);
      clips = [];
      for (let y = from; y < info.height && clips.length < Number(options.max ?? 6); y += slice) {
        clips.push({ x: 0, y, width, height: Math.min(slice, info.height - y) });
      }
    }
    for (const [i, clip] of clips.entries()) {
      const { data } = await page.send("Page.captureScreenshot", {
        format: "jpeg",
        quality: 82,
        captureBeyondViewport: true,
        clip: { ...clip, scale: 1 },
      });
      const file = `${prefix}-${width}-${theme}${clips.length > 1 ? `-${i}` : ""}.jpg`;
      writeFileSync(file, Buffer.from(data, "base64"));
      out.push(file);
    }
    for (const file of out) console.log(file);
    console.log(
      JSON.stringify({
        url,
        width,
        theme,
        ...info,
        ...(status.timedOut || status.skeleton === "stuck" ? { NOT_READY: status } : {}),
        errors: [
          ...page.pageErrors,
          ...page.consoleMessages.filter((m) => m.type === "error").map((m) => m.text),
        ].map((text) => text.slice(0, 300)),
      }),
    );
    }
  } finally {
    await page.close();
  }
}

const options = parseArgs(process.argv.slice(2));
if (options.close) {
  const version = await browserVersion();
  if (!version) process.exit(0);
  const ws = new WebSocket(version.webSocketDebuggerUrl);
  await new Promise((resolve) => ws.addEventListener("open", resolve, { once: true }));
  ws.send(JSON.stringify({ id: 1, method: "Browser.close" }));
  await new Promise((resolve) => setTimeout(resolve, 500));
  process.exit(0);
}
if (options.urls.length === 0) {
  console.error("usage: node scripts/audit/shot.mjs <path or url> [options]");
  process.exit(2);
}
let failed = false;
for (const target of options.urls) {
  // Git Bash rewrites a leading "/" to its install folder; undo that.
  const route = target.replace(/^[A-Z]:\/Program Files\/Git/i, "").replace(/^(?!\/)/, "/");
  const url = /^(https?|file):/.test(target) ? target : BASE + route;
  for (const width of String(options.w ?? "1440,390").split(",").map(Number)) {
    // Someone's half-finished edit can break the server for a moment. Give the
    // slot back, wait up to three minutes for the repair, and try again.
    const giveUp = Date.now() + 180_000;
    let lost = 0;
    for (let retry = true; retry; ) {
      retry = false;
      const release = await takeSlot("browser");
      let broken;
      try {
        await ensureBrowser();
        // The dev server compiles only the lessons it is told about. Told here,
        // after the queue, because other lessons push the oldest ones out.
        const lesson = url.startsWith(BASE) && url.match(/\/lessons\/([^?#]+)/)?.[1];
        if (lesson && (await addLessons([lesson]))) await new Promise((resolve) => setTimeout(resolve, 1500));
        await capture(url, width, String(options.theme ?? "light").split(","), options);
      } catch (error) {
        if (error instanceof Broken) broken = error.message;
        else if (error instanceof BrowserGone && (lost += 1) < 3) retry = true;
        else {
          failed = true;
          console.error(`FAILED ${url} ${width}: ${error.message}`);
        }
      } finally {
        release();
      }
      if (retry) continue;
      if (!broken) break;
      console.error(`waiting, a file does not compile: ${broken}`);
      while (Date.now() < giveUp && !retry) {
        await new Promise((resolve) => setTimeout(resolve, 5000));
        retry = (await compileError(url)) === null;
      }
      if (!retry) {
        failed = true;
        console.error(`FAILED ${url} ${width}: no picture, still not compiling after 3 minutes: ${broken}`);
      }
    }
  }
}
// Let the closed sockets settle first: exiting at once trips a libuv assertion
// on Windows.
await new Promise((resolve) => setTimeout(resolve, 100));
process.exit(failed ? 1 : 0);
