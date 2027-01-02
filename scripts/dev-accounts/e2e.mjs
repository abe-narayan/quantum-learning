/**
 * Accounts, sync and email, checked in a real headless Chrome against the local
 * stand-in. Nothing leaves this computer.
 *
 *   node scripts/dev-accounts/e2e.mjs
 *
 * It uses a stand-in already running on port 3200, or starts one and stops it
 * again. It reads the stand-in's own records (.dev-accounts/db.json and outbox/)
 * to see what really reached the "server". Every run signs up new addresses, so
 * it can be repeated; after several runs in one hour the rate limits answer, and
 * a restart of the stand-in (with db.json deleted) clears them.
 *
 * The check with accounts switched off uses the ordinary dev server, by default
 * http://localhost:3000 (PLAIN_SITE to change it). It is skipped, and said so,
 * if nothing is there.
 */
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, openSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { launchChrome, Page } from "../audit/cdp.mjs";
import { useLessons as addLessonRoutes } from "../audit/dev-lesson.mjs";
import { takeSlot } from "../audit/limit.mjs";
import { DEV_KEYS } from "./server.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const SITE = `http://localhost:${process.env.DEV_ACCOUNTS_SITE_PORT ?? 3200}`;
const STAND_IN = `http://127.0.0.1:${process.env.DEV_ACCOUNTS_PORT ?? 54329}`;
const PLAIN = process.env.PLAIN_SITE ?? "http://localhost:3000";
const DATA = path.join(ROOT, ".dev-accounts");
const SHOTS = path.join(DATA, "shots");

const LESSONS = [
  "quantum-computing/qubits-and-quantum-states/global-and-relative-phase",
  "quantum-computing/qubits-and-quantum-states/dirac-notation",
  "quantum-computing/qubits-and-quantum-states/building-qubit-circuits",
  "quantum-computing/qubits-and-quantum-states/quantum-gates",
];
const [L1, L2, L3] = LESSONS.map((slug) => `studyquantum:lesson-progress:${slug}`);
const PROBLEM = "one-state-density-matrix-choice";
const P1 = `studyquantum:problem-progress:${PROBLEM}`;

const run = Date.now().toString(36);
const GOOGLE_READER = `reader-g-${run}@example.com`;
const EMAIL_READER = `reader-e-${run}@example.com`;
const PASSWORD_READER = `reader-p-${run}@example.com`;

/** A change to any file makes a development server reload every open tab, and
 *  other work may be going on in this folder. Its socket is left open; the text
 *  messages, which order the reloads, are not heard. */
const NO_HOT_RELOAD = `window.WebSocket = class extends WebSocket {
  set onmessage(handler) {
    super.onmessage = this.url.includes("/_next/") ? (event) => typeof event.data !== "string" && handler(event) : handler;
  }
};`;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function ok(condition, what) {
  if (!condition) throw new Error(`not true: ${what}`);
}

// ---- What reached the stand-in ----

function db() {
  const file = path.join(DATA, "db.json");
  // The stand-in writes the file on its first change.
  if (!existsSync(file)) return { users: {}, sessions: {}, otps: {}, tables: {}, mail: [] };
  return JSON.parse(readFileSync(file, "utf8"));
}

const userOf = (email) => Object.values(db().users).find((user) => user.email === email);

const rowsOf = (table, email) => {
  const id = userOf(email)?.id;
  return (db().tables[table] ?? []).filter((row) => id && (row.user_id ?? row.id) === id);
};

/** The reader's stored progress, as the database has it. */
const stored = (email) => Object.fromEntries(rowsOf("progress", email).map((row) => [row.key, row.value]));

/** Mail to one address, oldest first, read from the outbox files. */
function mailTo(address) {
  return (db().mail ?? [])
    .filter((mail) => mail.to.includes(address))
    .map((mail) => ({ ...mail, text: readFileSync(path.join(DATA, "outbox", `${mail.base}.txt`), "utf8") }));
}

// Generous: a development server compiles each page the first time it is asked.
async function until(check, label, timeout = 180_000) {
  const deadline = Date.now() + timeout;
  let last;
  for (;;) {
    try {
      const value = await check();
      if (value) return value;
      last = undefined;
    } catch (error) {
      last = error;
    }
    if (Date.now() > deadline) throw new Error(`timed out waiting for ${label}${last ? `: ${last.message}` : ""}`);
    await sleep(250);
  }
}

// ---- The browser ----

const errors = [];
const tabs = new Set();
let chrome;
let browser;
let current;

async function socket(url) {
  const ws = new WebSocket(url);
  await new Promise((resolve, reject) => {
    ws.addEventListener("open", resolve, { once: true });
    ws.addEventListener("error", reject, { once: true });
  });
  return ws;
}

/** Its own cookies and storage, as another device would have. */
async function device(name) {
  const { browserContextId } = await browser.send("Target.createBrowserContext", {});
  const context = { name, browserContextId, requests: [] };
  context.tab = () => openTab(context);
  return context;
}

async function openTab(context) {
  const { targetId } = await browser.send("Target.createTarget", {
    url: "about:blank",
    browserContextId: context.browserContextId,
  });
  const ws = await socket(`ws://127.0.0.1:${chrome.port}/devtools/page/${targetId}`);
  const page = new Page(ws);
  page.targetId = targetId;
  page.port = chrome.port;
  await page.send("Page.enable");
  await page.send("Runtime.enable");
  await page.send("Network.enable");
  await page.send("Page.addScriptToEvaluateOnNewDocument", { source: NO_HOT_RELOAD });
  await page.send("Emulation.setDeviceMetricsOverride", { width: 1200, height: 900, deviceScaleFactor: 1, mobile: false });
  ws.addEventListener("message", (event) => {
    const message = JSON.parse(event.data);
    if (message.method === "Network.requestWillBeSent") {
      const { url, method } = message.params.request;
      context.requests.push({ url, method });
    }
    if (message.method === "Runtime.exceptionThrown") {
      const detail = message.params.exceptionDetails;
      errors.push(`${context.name}: ${(detail.exception?.description ?? detail.text).split("\n")[0]}`);
    }
  });

  const tab = {
    page,
    context,
    eval: (expression) => page.eval(expression),
    wait: (expression, label = expression, timeout) => until(() => page.eval(expression), `${label} (${context.name})`, timeout),
    async goto(url) {
      current = tab;
      const address = url.startsWith("http") ? url : SITE + url;
      const lesson = new URL(address).pathname.match(/^\/lessons\/(.+)$/)?.[1];
      for (let attempt = 1; ; attempt += 1) {
        // A development server opens a lesson only while it has a route of its
        // own, and it drops the routes unused for longest.
        if (lesson) await addLessonRoutes([lesson]);
        // Not Page.navigate: it gives up after a minute, and a first compile can take longer.
        await page.eval("window.__left = true");
        await page.eval(`void setTimeout(() => location.assign(${JSON.stringify(address)}), 0)`);
        await tab.wait("!window.__left && document.readyState === 'complete'", `the page ${url}`, 300_000);
        await page.waitForContent({ timeoutMs: 60_000 });
        if (!lesson || attempt === 4) return;
        await sleep(1000);
        // No body while the page is being replaced, as when the sync asks its question.
        if (!(await page.eval(`document.body?.innerText.includes("This lesson did not load") ?? false`))) return;
        await sleep(5000);
      }
    },
    text: () => page.eval("document.body.innerText"),
    sees: (words, timeout) =>
      tab.wait(`document.body && document.body.innerText.includes(${JSON.stringify(words)})`, `"${words}"`, timeout),
    path: () => page.eval("location.pathname + location.search"),
    /** Clicks the visible control with these words, once React has taken it over. */
    async click(words) {
      current = tab;
      await tab.wait(
        `(() => {
          const want = ${JSON.stringify(words)};
          const el = [...document.querySelectorAll("button, a, summary")].find((node) =>
            node.getClientRects().length && node.textContent.replace(/[✓\\s]+/g, " ").trim() === want);
          if (!el || !Object.keys(el).some((key) => key.startsWith("__reactProps"))) return false;
          el.click();
          return true;
        })()`,
        `the control "${words}"`,
      );
    },
    /** Sets a field the way typing does, so that React hears of it. */
    async fill(selector, value) {
      current = tab;
      await tab.wait(
        `(() => {
          const el = document.querySelector(${JSON.stringify(selector)});
          if (!el) return false;
          const hydrated = Object.keys(el).some((key) => key.startsWith("__reactProps"));
          // The stand-in's own pages have no React to wait for.
          if (!hydrated && location.port !== ${JSON.stringify(new URL(STAND_IN).port)}) return false;
          const proto = el instanceof HTMLSelectElement ? HTMLSelectElement : el instanceof HTMLTextAreaElement ? HTMLTextAreaElement : HTMLInputElement;
          Object.getOwnPropertyDescriptor(proto.prototype, "value").set.call(el, ${JSON.stringify(value)});
          el.dispatchEvent(new Event("input", { bubbles: true }));
          el.dispatchEvent(new Event("change", { bubbles: true }));
          return true;
        })()`,
        `the field ${selector}`,
      );
    },
    async tick(selector) {
      current = tab;
      await tab.wait(
        `(() => {
          const el = document.querySelector(${JSON.stringify(selector)});
          if (!el || !Object.keys(el).some((key) => key.startsWith("__reactProps"))) return false;
          if (!el.checked) el.click();
          return el.checked;
        })()`,
        `the box ${selector}`,
      );
    },
    local: async (key) => {
      const raw = await page.eval(`localStorage.getItem(${JSON.stringify(key)})`);
      try {
        return raw === null ? null : JSON.parse(raw);
      } catch {
        return raw;
      }
    },
    cookies: async () => (await page.send("Network.getCookies", { urls: [SITE] })).cookies,
    offline: (offline) =>
      page.send("Network.emulateNetworkConditions", { offline, latency: 0, downloadThroughput: -1, uploadThroughput: -1 }),
    async picture(name) {
      mkdirSync(SHOTS, { recursive: true });
      writeFileSync(path.join(SHOTS, `${name}.png`), await page.screenshot());
    },
  };
  tabs.add(tab);
  tab.close = async () => {
    tabs.delete(tab);
    await browser.send("Target.closeTarget", { targetId }).catch(() => {});
    ws.close();
  };
  return tab;
}

const apiRequests = (context) => context.requests.filter((r) => new URL(r.url).pathname.startsWith("/api/"));

const signedIn = (tab) => tab.eval(`fetch("/api/me").then((r) => r.json()).then((me) => me.signedIn)`);

// ---- What a reader does ----

async function markDone(tab, slug) {
  await tab.goto(`/lessons/${slug}`);
  await tab.click("Mark as done");
  await tab.wait(`localStorage.getItem("studyquantum:lesson-progress:${slug}")?.includes('"completed":true')`, "lesson marked");
}

async function solveProblem(tab) {
  await tab.goto(`/problems/${PROBLEM}`);
  await tab.tick('input[name="answer"][value="a"]');
  await tab.click("Check answer");
  await tab.wait(`localStorage.getItem(${JSON.stringify(P1)})?.includes('"solved":true')`, "problem solved");
}

/** Pages that invite, with words that show each has read the browser of a
 *  reader who finished a lesson and solved a problem. */
const INVITING = { "/": "Keep learning", "/progress": "1 lesson completed", "/review": "Coming up" };

/** The invitation as a reader meets it: a link on the screen, not one that is only in the HTML. */
const INVITED = `[...document.querySelectorAll('a[href^="/account?next="]')].some((a) => a.getClientRects().length > 0)`;

async function seesNoInvitation(tab, when, pages = INVITING) {
  for (const [route, words] of Object.entries(pages)) {
    await tab.goto(route);
    await tab.sees(words);
    await sleep(500);
    ok(!(await tab.eval(INVITED)), `no invitation on ${route} ${when}`);
    ok(!(await tab.text()).includes("Make a free account"), `nor its words on ${route} ${when}`);
  }
}

async function answerAge(tab, year) {
  await tab.fill('select[name="birth-month"]', "3");
  await tab.fill('select[name="birth-year"]', String(year));
  await tab.click("Continue");
}

async function throughGoogle(tab, email) {
  await tab.click("Continue with Google");
  await tab.sees("Stand-in for Google");
  await tab.fill("#email", email);
  await tab.eval(`document.querySelector("form button").click()`);
  await tab.wait(`location.origin === ${JSON.stringify(SITE)} && location.pathname === "/account"`, "back on the site", 180_000);
}

/** Presses what asks for an email and returns the new one from the outbox. */
async function mailAfter(tab, email, button) {
  // One email a minute for an address, as the real service has it.
  await sleep(Math.max(0, (db().otps[email]?.sentAt ?? 0) + 61_000 - Date.now()));
  const before = mailTo(email).length;
  await tab.click(button);
  const mail = await until(() => mailTo(email)[before], `the email to ${email}`, 180_000);
  return { mail, code: mail.text.match(/^\s*(\d{6})\s*$/m)?.[1] };
}

/** Asks for a sign-in email without a password. */
async function askForCode(tab, email) {
  await tab.click("Use an emailed code instead");
  await tab.fill('input[name="email"]', email);
  const { mail, code } = await mailAfter(tab, email, "Email me a code");
  const link = mail.text.match(/https?:\/\/\S+\/account\/confirm#token_hash=[\w-]+/)?.[0];
  ok(code && link, "the sign-in email holds a code and a link");
  return { code, link };
}

/** A browser that has had an account opens on sign-in already. */
async function toSignIn(tab) {
  const button = (words) =>
    `[...document.querySelectorAll("button")].some((b) => b.textContent.trim() === ${JSON.stringify(words)})`;
  await tab.wait(`${button("I already have an account")} || ${button("Make a new account")}`, "the sign-in panel");
  if (await tab.eval(button("I already have an account"))) await tab.click("I already have an account");
}

async function returningByEmail(tab, email) {
  await tab.goto("/account");
  await toSignIn(tab);
  return askForCode(tab, email);
}

/** The line that says whose account this is has the focus. */
const focusOnAccount = (tab) =>
  tab.wait(`document.activeElement?.id === "signed-in-as"`, "focus on the signed-in line", 30_000);

async function typeCode(tab, code, button = "Sign in") {
  await tab.fill('input[name="code"]', code);
  await tab.click(button);
}

/** What the end of the second finished lesson asks. */
const GOAL = "How many days a week would you like to study?";

/** The popup, as a reader sees it. */
const POPUP = `[...document.querySelectorAll("section")].some((s) => s.getClientRects().length && s.textContent.includes("Take your progress with you?"))`;

// ---- The checks ----

const results = [];

async function step(name, body) {
  const started = Date.now();
  try {
    await body();
  } catch (error) {
    results.push(`FAIL ${name}`);
    console.error(`FAIL ${name}\n  ${error.message}`);
    if (current) {
      await current.picture("failure").catch(() => {});
      const where = await current.path().catch(() => "?");
      const words = await current.text().catch(() => "");
      console.error(`  at ${where}\n  page: ${words.replace(/\s+/g, " ").slice(0, 600)}`);
    }
    // Later steps still run, so that one run shows everything that is wrong.
    return;
  } finally {
    // What a device keeps is in its context. Open tabs only slow the machine.
    await Promise.all([...tabs].map((tab) => tab.close()));
  }
  results.push(`PASS ${name}`);
  console.log(`PASS ${name} (${((Date.now() - started) / 1000).toFixed(0)} s)`);
}

async function answers(url, timeout) {
  try {
    return (await fetch(url, { signal: AbortSignal.timeout(timeout) })).status;
  } catch {
    return 0;
  }
}

/** Starts the stand-in and the site unless they are already there. */
async function startStandIn(attempt = 1) {
  if (await answers(STAND_IN, 2000)) {
    console.log("using the stand-in already running");
    await until(async () => (await answers(`${SITE}/account`, 120_000)) === 200, "the site", 600_000);
    return () => {};
  }
  mkdirSync(DATA, { recursive: true });
  const log = openSync(path.join(DATA, "e2e.log"), "w");
  const nextEnv = path.join(ROOT, "next-env.d.ts");
  const before = existsSync(nextEnv) ? readFileSync(nextEnv, "utf8") : null;
  const child = spawn(process.execPath, [path.join(ROOT, "scripts/dev-accounts/server.mjs")], {
    cwd: ROOT,
    stdio: ["ignore", log, log],
  });
  let exited = false;
  child.on("exit", () => {
    exited = true;
  });
  const stop = () => {
    // The site is a child of the stand-in, so the whole tree of this one process goes.
    if (!exited && process.platform === "win32") spawnSync("taskkill", ["/PID", String(child.pid), "/T", "/F"], { stdio: "ignore" });
    else if (!exited) child.kill("SIGINT");
    // Next points this file at whichever folder ran last.
    if (before !== null) writeFileSync(nextEnv, before);
  };
  try {
    await until(async () => exited || (await answers(`${SITE}/account`, 120_000)) === 200, "the site", 600_000);
  } catch (error) {
    stop();
    throw error;
  }
  if (!exited) return stop;
  stop();
  // On Windows the development server can fail to start on a file another program holds.
  if (attempt === 1) return startStandIn(2);
  throw new Error("the stand-in stopped while starting; see .dev-accounts/e2e.log");
}

async function checks() {
  const laptop = await device("laptop");
  const phone = await device("phone");

  await step("a visitor makes no /api request, and finds the invitations", async () => {
    const a = await laptop.tab();
    await a.goto("/");
    await markDone(a, LESSONS[0]);
    await a.wait(INVITED, "the offer under the first lesson");
    await a.sees("You can delete it at any time.");
    ok(!(await a.text()).includes(GOAL), "and no second question");
    await solveProblem(a);
    await sleep(7000);
    ok(!(await a.eval(INVITED)), "no offer under the next finished work");
    ok(!(await a.eval(POPUP)), "no popup after one lesson and one problem");
    for (const route of Object.keys(INVITING)) {
      await a.goto(route);
      await a.wait(INVITED, `the invitation on ${route}`, 30_000);
    }
    // Reached from another page, the home page has no script to pick its line.
    await a.click("StudyQuantum");
    await a.wait(`location.pathname === "/" && ${INVITED}`, "the invitation on / by a link");
    ok(!(await a.text()).includes("You don’t need an account."), "one of the two lines, not both");
    await a.click("Make a free account");
    await a.wait(`location.pathname + location.search === "/account?next=/"`, "the account page");
    await a.sees("When were you born?");
    await sleep(3000);
    ok(apiRequests(laptop).length === 0, `no /api request, saw ${apiRequests(laptop).map((r) => r.url)}`);
  });

  await step("one \"No thanks\" ends every invitation in that browser", async () => {
    const reader = await device("reader who says no");
    const tab = await reader.tab();
    await solveProblem(tab);
    await tab.wait(INVITED, "the offer under the first solved problem");
    await markDone(tab, LESSONS[0]);
    await sleep(1000);
    ok(!(await tab.eval(INVITED)), "the offer in the page comes once");
    await tab.goto("/progress");
    await tab.click("No thanks");
    await tab.sees("OK. You can make one later from Account.");
    ok(await tab.eval(`document.activeElement?.textContent.startsWith("OK. You can")`), "the answer has the focus");
    await tab.click("StudyQuantum");
    await tab.wait(`location.pathname === "/"`, "the home page by a link");
    await tab.sees("Free, with no ads. You don’t need an account.");
    ok(!(await tab.eval(INVITED)), "no invitation on / by a link");
    await seesNoInvitation(tab, "after No thanks");
    await markDone(tab, LESSONS[1]);
    await tab.sees(GOAL);
    await markDone(tab, LESSONS[2]);
    await sleep(3000);
    ok(!(await tab.eval(POPUP)), "no popup after a third lesson either");
    ok(apiRequests(reader).length === 0, `no /api request, saw ${apiRequests(reader).map((r) => r.url)}`);
  });

  await step("the popup comes after a third lesson, does not take the focus, and stays away after Not now", async () => {
    const reader = await device("reader with a popup");
    const tab = await reader.tab();
    await markDone(tab, LESSONS[0]);
    await sleep(3000);
    ok(!(await tab.eval(POPUP)), "none after the first lesson");
    await markDone(tab, LESSONS[1]);
    await tab.sees(GOAL);
    await tab.click("Not now");
    await sleep(3000);
    ok(!(await tab.eval(POPUP)) && !(await tab.eval(INVITED)), "no offer on the page that asked about a goal, answered or not");
    await markDone(tab, LESSONS[2]);
    ok(!(await tab.eval(POPUP)), "none at the very moment of finishing");
    await tab.wait(POPUP, "the popup", 15_000);
    await tab.sees("Your 3 finished lessons are saved in this browser only.");
    ok(!(await tab.eval(`document.activeElement?.closest("section")?.textContent.includes("Take your progress with you?") ?? false`)), "the focus stays where it was");
    await tab.picture("popup");
    await tab.click("Not now");
    ok(!(await tab.eval(POPUP)), "gone after Not now");
    ok(await tab.eval(`document.activeElement?.textContent.startsWith("OK. You can make one later")`), "the answer has the focus");
    await markDone(tab, LESSONS[3]);
    await sleep(3000);
    ok(!(await tab.eval(POPUP)), "not again on the next lesson");
    // Fifteen days and three finished things later.
    await tab.eval(`localStorage.setItem("studyquantum:account-offer", "asked 1 " + (Date.now() - 15 * 86400000) + " 0")`);
    await solveProblem(tab);
    await tab.wait(POPUP, "the popup once more", 15_000);
    const escape = (from) => tab.eval(`${from}.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }))`);
    await escape("document.body");
    ok(await tab.eval(POPUP), "Escape meant for something else leaves it");
    await escape(`document.querySelector('section a[href^="/account?next="]')`);
    await tab.wait(`!(${POPUP})`, "Escape inside closes it");
    ok((await tab.local("studyquantum:account-offer")) === "no", "a second Not now is a no");
    ok(apiRequests(reader).length === 0, `no /api request, saw ${apiRequests(reader).map((r) => r.url)}`);
  });

  await step("the popup and the goal question are never on one page, and the popup gives way to the focus", async () => {
    const tab = await (await device("reader who ignores questions")).tab();
    await markDone(tab, LESSONS[0]);
    await markDone(tab, LESSONS[1]);
    await tab.sees(GOAL);
    await sleep(3000);
    ok(!(await tab.eval(POPUP)), "not both at once");
    await tab.goto(`/lessons/${LESSONS[2]}`);
    await tab.sees("Mark as done");
    ok(!(await tab.text()).includes(GOAL), "an unfinished lesson asks nothing");
    await markDone(tab, LESSONS[2]);
    await tab.wait(POPUP, "the popup after a third lesson", 15_000);
    ok(!(await tab.text()).includes(GOAL), "and then no goal question");
    await tab.eval(`document.getElementById("main-content").focus()`);
    await sleep(300);
    ok(await tab.eval(POPUP), "a click on plain text, which focuses the page around it, leaves it");
    // A control right under the card, reached by keyboard.
    await tab.eval(`(() => {
      const card = [...document.querySelectorAll("section")].find((s) => s.textContent.includes("Take your progress with you?")).getBoundingClientRect();
      const b = document.createElement("button");
      b.style.cssText = \`position:fixed;left:\${card.left + 20}px;top:\${card.top + 20}px;width:40px;height:40px\`;
      document.body.append(b);
      b.focus();
    })()`);
    await tab.wait(`!(${POPUP})`, "the card gives way");
    ok((await tab.local("studyquantum:account-offer")).startsWith("asked 1 "), "and that is not a no");
  });

  await step("a reader who has moved on is not stopped by the popup", async () => {
    const tab = await (await device("busy reader")).tab();
    await markDone(tab, LESSONS[0]);
    await markDone(tab, LESSONS[1]);
    await markDone(tab, LESSONS[2]);
    await tab.eval("document.body.click()");
    await sleep(3000);
    ok(!(await tab.eval(POPUP)), "no popup after a click");
  });

  await step("under 13 is stopped and nothing reaches the server", async () => {
    const child = await device("child");
    const tab = await child.tab();
    const users = Object.keys(db().users).length;
    await tab.goto("/account");
    await answerAge(tab, new Date().getFullYear() - 10);
    await tab.sees("You can’t make an account here.");
    await tab.goto("/account");
    await tab.sees("You can’t make an account here.");
    ok((await tab.cookies()).some((c) => c.name === "sq_age_no"), "the refusal is remembered");
    const home = { "/": "Free, with no ads. You don’t need an account." };
    await seesNoInvitation(tab, "after the refusal", home);
    // The cookie goes when the browser closes. The invitations stay away.
    await tab.page.send("Network.deleteCookies", { name: "sq_age_no", url: SITE });
    ok(!(await tab.cookies()).some((c) => c.name === "sq_age_no"), "as after a closed browser");
    await seesNoInvitation(tab, "in a new session", home);
    ok(apiRequests(child).length === 0, "no /api request");
    ok(Object.keys(db().users).length === users, "no new user");
  });

  await step("sign up with Google after the age question, and choose an email", async () => {
    const a = await laptop.tab();
    await a.goto("/account");
    await answerAge(a, 2000);
    await throughGoogle(a, GOOGLE_READER);
    await a.sees("Your account is ready. Want any emails?");
    ok(!(await a.eval(`[...document.querySelectorAll('input[type="checkbox"]')].some((box) => box.checked)`)), "nothing ticked");
    await a.tick('input[name="progress"]');
    await a.click("Save my choices");
    await a.sees(`Signed in as ${GOOGLE_READER}`);
    await a.sees("Saved to your account.");
    ok(await a.eval(`document.querySelector('input[name="progress"]').checked`), "the settings show the box just ticked");
    await until(() => stored(GOOGLE_READER)[P1]?.solved && stored(GOOGLE_READER)[L1]?.completed, "the earlier work on the server");
    ok(rowsOf("email_choices", GOOGLE_READER).some((r) => r.list === "progress" && r.enabled && r.wording), "the choice is recorded with its words");
    await a.picture("signed-in");
    await seesNoInvitation(a, "while signed in");
  });

  await step("the lesson and problem arrive on a second device", async () => {
    const b = await phone.tab();
    await b.goto("/account");
    await toSignIn(b);
    await throughGoogle(b, GOOGLE_READER);
    await b.sees(`Signed in as ${GOOGLE_READER}`);
    await until(async () => (await b.local(L1))?.completed && (await b.local(P1))?.solved, "both on the phone");
    await b.goto(`/lessons/${LESSONS[0]}`);
    await b.sees("Marked done");
  });

  await step("undoing a finished lesson is kept on both devices", async () => {
    const a = await laptop.tab();
    const b = await phone.tab();
    await a.goto(`/lessons/${LESSONS[0]}`);
    await a.click("Done");
    await until(() => stored(GOOGLE_READER)[L1]?.completed === false, "the undo on the server");
    await b.goto(`/lessons/${LESSONS[0]}`);
    await until(async () => (await b.local(L1))?.completed === false, "the undo on the phone");
    await b.sees("Mark as done");
  });

  await step("work done offline is merged later", async () => {
    const b = await phone.tab();
    await b.goto(`/lessons/${LESSONS[1]}`);
    await sleep(4000);
    await b.offline(true);
    await b.click("Mark as done");
    await sleep(6000);
    ok(!stored(GOOGLE_READER)[L2]?.completed, "nothing arrives while offline");
    await b.offline(false);
    await until(() => stored(GOOGLE_READER)[L2]?.completed, "the offline lesson on the server");
    const a = await laptop.tab();
    await a.goto("/progress");
    await until(async () => (await a.local(L2))?.completed, "the offline lesson on the laptop");
  });

  await step("two tabs refresh the session at once and both stay signed in", async () => {
    const a = await laptop.tab();
    await a.goto("/progress");
    const second = await laptop.tab();
    await second.goto("/progress");
    await sleep(3000);
    await a.page.send("Network.deleteCookies", { name: "sq_at", url: SITE });
    const both = await Promise.all([signedIn(a), signedIn(second)]);
    ok(both[0] && both[1], `both answered signed in, got ${both}`);
    ok(await signedIn(second), "still signed in afterwards");
    ok((await a.cookies()).some((c) => c.name === "sq_at"), "a new access cookie");
  });

  await step("sign out on one device only", async () => {
    const a = await laptop.tab();
    const b = await phone.tab();
    await b.goto("/progress");
    await a.goto("/account");
    await a.click("Sign out");
    await a.sees("You’re signed out.");
    ok(!(await a.cookies()).some((c) => ["sq_at", "sq_rt", "sq_in"].includes(c.name)), "the laptop's cookies are gone");
    ok(await signedIn(b), "the phone is still signed in");
    ok((await a.local(L2))?.completed, "the laptop keeps its progress");
    await seesNoInvitation(a, "after signing out");
  });

  await step("download my data", async () => {
    const b = await phone.tab();
    const folder = mkdtempSync(path.join(tmpdir(), "sq-e2e-"));
    await browser.send("Browser.setDownloadBehavior", {
      behavior: "allow",
      browserContextId: phone.browserContextId,
      downloadPath: folder,
    });
    await b.goto("/account");
    await b.click("Download my data");
    const file = await until(() => readdirSync(folder).find((name) => name.endsWith(".json")), "the downloaded file");
    const data = JSON.parse(readFileSync(path.join(folder, file), "utf8"));
    const text = JSON.stringify(data);
    ok(data.account.email === GOOGLE_READER, "the file names the account");
    ok(text.includes(P1) && text.includes(L2), "the file holds the progress");
    rmSync(folder, { recursive: true, force: true });
  });

  await step("sign up with a code read from the outbox", async () => {
    const c = await (await device("tablet")).tab();
    await c.goto("/account");
    await answerAge(c, 2000);
    const { code } = await askForCode(c, EMAIL_READER);
    await typeCode(c, code, "Finish");
    await c.sees("Want any emails?");
    await c.click("No thanks");
    await c.sees(`Signed in as ${EMAIL_READER}`);
    await focusOnAccount(c);
    ok(rowsOf("email_choices", EMAIL_READER).length === 0, "no thanks stores no yes");
    ok(rowsOf("profiles", EMAIL_READER).length === 1, "one profile");
  });

  await step("sign up with a password, sign in with it elsewhere, then replace a forgotten one", async () => {
    const home = await (await device("password at home")).tab();
    await home.goto("/account");
    await answerAge(home, 2000);
    await home.fill('input[name="email"]', PASSWORD_READER);
    await home.fill('input[name="new-password"]', "short");
    await home.click("Create account");
    await home.sees("Use at least 10 characters.");
    await home.picture("password-new");
    await home.fill('input[name="new-password"]', "correct horse battery");
    const first = await mailAfter(home, PASSWORD_READER, "Create account");
    ok(!first.mail.text.includes("token_hash"), "no link in this email");
    await typeCode(home, first.code, "Finish");
    await home.sees("Want any emails?");
    await home.click("No thanks");
    await home.sees(`Signed in as ${PASSWORD_READER}`);

    const library = await (await device("password at the library")).tab();
    await library.goto("/account");
    await toSignIn(library);
    await library.fill('input[name="email"]', PASSWORD_READER);
    await library.fill('input[name="password"]', "not the password");
    await library.click("Sign in");
    await library.sees("That email and password don’t match.");
    await library.picture("password-wrong");
    await library.fill('input[name="password"]', "correct horse battery");
    await library.click("Sign in");
    await library.sees(`Signed in as ${PASSWORD_READER}`);

    const phoneTab = await (await device("password forgotten")).tab();
    await phoneTab.goto("/account");
    await toSignIn(phoneTab);
    await phoneTab.click("Forgot your password?");
    await phoneTab.sees("Choose a new password");
    await phoneTab.fill('input[name="email"]', PASSWORD_READER);
    await phoneTab.fill('input[name="new-password"]', "a second long one");
    await phoneTab.picture("password-forgot");
    const second = await mailAfter(phoneTab, PASSWORD_READER, "Email me a code");
    await typeCode(phoneTab, second.code);
    await phoneTab.sees(`Signed in as ${PASSWORD_READER}`);
    ok(!(await signedIn(home)) && !(await signedIn(library)), "the other devices are signed out");

    // And from the settings of a signed-in reader.
    await phoneTab.click("Set or change your password");
    await phoneTab.fill('input[name="new-password"]', "the third long one");
    const third = await mailAfter(phoneTab, PASSWORD_READER, "Email me a code");
    await typeCode(phoneTab, third.code, "Save password");
    ok(!(await phoneTab.text()).includes("Keep me signed in"), "not asked again to stay signed in");
    await phoneTab.sees("Your password is saved.");
    ok(await signedIn(phoneTab), "still signed in here");
    await phoneTab.picture("password-settings");
  });

  await step("the emailed link signs in only on its button, then waits for the address to be checked", async () => {
    const asking = await (await device("asking")).tab();
    const { link } = await returningByEmail(asking, EMAIL_READER);
    const other = await device("library computer");
    const d = await other.tab();
    await markDone(d, LESSONS[2]);
    await d.goto(link);
    await d.sees("Press the button to finish signing in");
    await sleep(2000);
    ok(!(await d.cookies()).some((x) => x.name === "sq_in"), "opening the link signs nobody in");
    await d.click("Sign in");
    await d.sees("Check the address");
    await d.sees(EMAIL_READER);
    await sleep(6000);
    ok(!stored(EMAIL_READER)[L3], "nothing is sent before the answer");
    await d.picture("check-address");
    await d.click("Yes, that’s me");
    await focusOnAccount(d);
    await until(() => stored(EMAIL_READER)[L3]?.completed, "the lesson after the answer");
    await d.sees("Saved to your account.");
  });

  await step("a stranger's link can be refused, and nothing of the reader's is sent", async () => {
    const asking = await (await device("stranger")).tab();
    const { link } = await returningByEmail(asking, EMAIL_READER);
    const victim = await (await device("victim")).tab();
    await markDone(victim, LESSONS[0]);
    await victim.goto(link);
    await victim.click("Sign in");
    await victim.sees("Check the address");
    await victim.click("Not you? Sign out");
    await victim.sees("You’re signed out.");
    ok((await victim.local(L1))?.completed, "the progress stays in the browser");
    ok(!stored(EMAIL_READER)[L1], "and none of it reached the other account");
  });

  await step("another account on the same browser: asked first, then only the account's", async () => {
    const a = await laptop.tab();
    await a.goto("/account");
    const { code } = await returningByEmail(a, EMAIL_READER);
    await typeCode(a, code);
    await a.sees("This browser holds progress from another account");
    ok(!stored(EMAIL_READER)[P1], "nothing is mixed before the answer");
    await a.picture("other-account");
    // Elsewhere on the site the reader is brought to the question, once.
    await a.goto(`/lessons/${LESSONS[1]}`);
    await a.wait(`location.pathname === "/account"`, "taken to the account page", 60_000);
    await a.sees("This browser holds progress from another account");
    await a.goto(`/lessons/${LESSONS[1]}`);
    await sleep(5000);
    ok((await a.path()).startsWith("/lessons/"), "not taken there again");
    await a.sees("Answer a question on the account page to sync.");
    await a.goto("/account");
    await a.click("Use my account’s progress only");
    await a.click("Remove and continue");
    await a.sees(`Signed in as ${EMAIL_READER}`);
    await until(async () => (await a.local(L3))?.completed && !(await a.local(P1)) && !(await a.local(L2)), "replaced");
    ok(!stored(EMAIL_READER)[P1] && !stored(EMAIL_READER)[L2], "the other reader's work did not follow");
  });

  await step("another account on the same browser: or add it", async () => {
    const a = await laptop.tab();
    await a.goto("/account");
    await a.click("Sign out");
    await a.sees("You’re signed out.");
    await markDone(a, LESSONS[0]);
    await a.goto("/account");
    await toSignIn(a);
    await throughGoogle(a, GOOGLE_READER);
    await a.sees("This browser holds progress from another account");
    ok(!stored(GOOGLE_READER)[L3], "nothing is mixed before the answer");
    await a.click("Add this browser’s progress to my account");
    await until(() => stored(GOOGLE_READER)[L3]?.completed && stored(GOOGLE_READER)[L1]?.completed, "both added");
    await a.sees(`Signed in as ${GOOGLE_READER}`);
    await focusOnAccount(a);
  });

  await step("a bug report from a lesson", async () => {
    const visitor = await (await device("reporter")).tab();
    const words = `A test report from run ${run}.`;
    await visitor.goto(`/lessons/${LESSONS[0]}`);
    await visitor.click("Report a mistake");
    await visitor.tick('dialog input[name="kind"][value="typo"]');
    await visitor.fill("dialog textarea", words);
    await visitor.click("Send report");
    await visitor.sees("Thank you. Your report was sent.", 120_000);
    const report = (db().tables.reports ?? []).find((r) => r.message === words);
    ok(report?.kind === "typo" && report.page === `/lessons/${LESSONS[0]}`, "stored with its page");
    await until(() => mailTo("reader@example.com").some((m) => m.text.includes(words)), "the report forwarded");
  });

  let welcome;
  await step("the daily job sends the right mail once, run twice, and none without a yes", async () => {
    const cron = (token) =>
      fetch(`${SITE}/api/cron/daily`, { headers: token ? { authorization: `Bearer ${token}` } : {} });
    ok((await cron()).status === 401, "refused without the secret");
    const quiet = mailTo(EMAIL_READER).length;
    const first = await cron(DEV_KEYS.cron);
    ok(first.status === 200, `the job ran, got ${first.status}`);
    const welcomes = () => mailTo(GOOGLE_READER).filter((m) => m.subject === "Your StudyQuantum emails are on");
    await until(() => welcomes().length === 1, "one welcome");
    const count = mailTo(GOOGLE_READER).length;
    ok((await cron(DEV_KEYS.cron)).status === 200, "the second run");
    await sleep(1000);
    ok(mailTo(GOOGLE_READER).length === count, "nothing more the second time");
    ok(mailTo(EMAIL_READER).length === quiet, "nothing to the reader who said no");
    welcome = welcomes()[0];
  });

  await step("one-click unsubscribe without a cookie", async () => {
    const link = welcome.text.match(/List-Unsubscribe: <([^>]+)>/)?.[1];
    ok(link && welcome.text.includes("List-Unsubscribe-Post: List-Unsubscribe=One-Click"), "both headers");
    const reading = await (await device("mail app")).tab();
    const token = new URL(link).searchParams.get("t");
    await reading.goto(`/email/unsubscribe?t=${encodeURIComponent(token)}`);
    await reading.sees("Your account and progress stay as they are.");
    const on = () => rowsOf("email_choices", GOOGLE_READER).some((r) => r.enabled);
    ok(on(), "opening the page changes nothing");
    const forged = await fetch(`${link}x`, { method: "POST" });
    ok(forged.status === 400 && on(), "a changed token does nothing");
    const answer = await fetch(link, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: "List-Unsubscribe=One-Click",
      redirect: "manual",
    });
    ok(answer.status === 200, `one click answered ${answer.status}`);
    // The welcome's link is for every list.
    await until(() => !on(), "the choices off");
    await reading.click("Turn off study and lesson emails");
    await reading.sees("Done. Study and lesson emails are off.");
  });

  await step("a cross-site POST is refused", async () => {
    const a = await laptop.tab();
    await a.goto("/account");
    const cookie = (await a.cookies()).map((c) => `${c.name}=${c.value}`).join("; ");
    const from = (route, method) =>
      fetch(`${SITE}${route}`, {
        method,
        headers: { cookie, origin: "https://other.example", "content-type": "application/json" },
        body: JSON.stringify({ entries: {} }),
      });
    ok((await from("/api/sync", "POST")).status === 403, "sync");
    ok((await from("/api/account", "DELETE")).status === 403, "delete");
    // And from a real page on another site, as a form can send it.
    const elsewhere = await laptop.tab();
    await elsewhere.goto(`${STAND_IN}/`);
    await elsewhere.eval(`(() => {
      const form = document.createElement("form");
      form.method = "post";
      form.action = ${JSON.stringify(`${SITE}/api/auth/signout`)};
      document.body.append(form);
      form.submit();
    })()`);
    await elsewhere.sees("That request did not come from this site.", 120_000);
    ok((await signedIn(a)) && userOf(GOOGLE_READER), "still signed in, account still there");
  });

  await step("delete the account and find no row left", async () => {
    const b = await phone.tab();
    const id = userOf(GOOGLE_READER).id;
    await b.goto("/account");
    await b.click("Delete my account");
    await b.click("Delete account");
    await b.sees("Your account is deleted");
    ok(!userOf(GOOGLE_READER), "the login is gone");
    const left = Object.entries(db().tables).filter(([, rows]) => rows.some((r) => r.user_id === id || r.id === id));
    ok(left.length === 0, `no row left, found some in ${left.map(([name]) => name)}`);
    ok(!JSON.stringify(db().sessions).includes(id), "no session left");
    ok((await b.local("studyquantum:synced-account")) !== null, "the progress stays marked as that account's");
    ok((await b.local(L2))?.completed, "the browser keeps its progress");
    // The other device, still holding cookies, is told and can sign in again.
    const a = await laptop.tab();
    await a.goto("/account");
    await a.sees("You were signed out.");
    await a.sees("Make a new account");
  });
}

async function withAccountsOff() {
  if ((await answers(PLAIN, 180_000)) === 0) {
    console.log(`SKIP with no variables set: nothing is serving ${PLAIN}`);
    return;
  }
  await step("with no variables set there is no sign-in and no request", async () => {
    const plain = await device("accounts off");
    const tab = await plain.tab();
    await tab.goto(`${PLAIN}/`);
    ok(!(await tab.eval(`!!document.querySelector('a[href="/account"]')`)), "no account link");
    const there = { ...tab, goto: (p) => tab.goto(PLAIN + p) };
    await markDone(there, LESSONS[0]);
    await markDone(there, LESSONS[1]);
    await sleep(3000);
    ok(!(await tab.eval(POPUP)), "no popup");
    for (const route of ["/account", "/account/confirm"]) {
      const answer = await fetch(PLAIN + route, { signal: AbortSignal.timeout(180_000) });
      ok(answer.status === 404, `${route} answers 404, got ${answer.status}`);
    }
    await solveProblem(there);
    await seesNoInvitation(there, "with accounts off", { ...INVITING, "/progress": "2 lessons completed" });
    for (const route of Object.keys(INVITING)) {
      const html = await (await fetch(PLAIN + route, { signal: AbortSignal.timeout(180_000) })).text();
      ok(!html.includes('href="/account'), `no account link in the HTML of ${route}`);
    }
    await sleep(3000);
    ok(apiRequests(plain).length === 0, `no /api request, saw ${apiRequests(plain).map((r) => r.url)}`);
  });
}

// The slot first: the development server alone can take several gigabytes.
const release = await takeSlot("browser", "accounts end-to-end");
const stopStandIn = await startStandIn().catch((error) => {
  release();
  throw error;
});
let crashed = false;
try {
  chrome = await launchChrome({ port: 9361 });
  const version = await (await fetch(`http://127.0.0.1:${chrome.port}/json/version`)).json();
  browser = new Page(await socket(version.webSocketDebuggerUrl));
  await checks();
  await withAccountsOff();
} catch (error) {
  crashed = true;
  console.error(error.message);
} finally {
  await chrome?.close();
  release();
  stopStandIn();
}

const failures = results.filter((r) => r.startsWith("FAIL")).length;
console.log(`\n${results.length - failures} passed, ${failures} failed`);
if (errors.length) console.log(`errors thrown in pages:\n  ${[...new Set(errors)].join("\n  ")}`);
process.exit(crashed || failures ? 1 : 0);
