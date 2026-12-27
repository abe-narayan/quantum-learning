/**
 * Runs a command when a slot is free, so several processes can share one machine.
 *
 *   node scripts/audit/limit.mjs heavy npx tsc --noEmit
 *   node scripts/audit/limit.mjs test npx vitest run src/lib/quantum
 *   node scripts/audit/limit.mjs status
 *
 * Kinds: `heavy` (typecheck, full lint, build), `test`, `browser`.
 *
 * Waiting jobs are served first come, first served. SQ_FLOW names the group
 * a job belongs to, and "flows" in .limits.json can give that
 * name a weight: a job's place is decided by its waiting time times its weight,
 * so weight 3 passes others quickly and nobody waits for ever. A job without
 * SQ_FLOW gets the first name in "patterns" ({name: regex}) that matches its
 * command, or else the name "none" and weight 1.
 *
 * State lives in the temp folder. A slot is a directory `<kind>-<n>` holding
 * its owner's pid; a waiting job is a file in `wait-<kind>`. Owners and waiting
 * jobs touch their file regularly. One whose process has died, or that has gone
 * quiet, is dropped. The touch matters because Windows reuses pids quickly.
 */
import { spawn } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, utimesSync, writeFileSync } from "node:fs";
import { constants, freemem, setPriority, tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

// .limits.json in the project folder (ignored by git) overrides these, and is
// read again on every attempt, so a change applies to jobs already waiting.
const DEFAULT_SLOTS = { heavy: 1, test: 2, browser: 3, lessons: 1 };
const OVERRIDES = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../.limits.json");
const ROOT = process.env.SQ_LIMIT_DIR ?? path.join(tmpdir(), "sq-limit");

const TOUCH_MS = 10_000;
const QUIET_TICKET_MS = 60_000;
const QUIET_SLOT_MS = 180_000;
// A long check in the browser mostly sleeps. After this time one such job stops
// counting, so that the pictures of others go on beside it.
const LONG_JOB_MS = 300_000;
const PAUSE_MS = 180_000;
const HEAVY_DUE_MS = 240_000;

// These read every lesson, whoever asks, so one run answers everybody waiting.
const CORPUS_TESTS = [
  "src/lib/content/__tests__/mdxHazards.test.ts",
  "src/lib/content/__tests__/readerFacingDashes.test.ts",
  "src/lib/content/__tests__/linkIntegrity.test.ts",
  "src/lib/content/__tests__/lessonRender.test.ts",
  "src/lib/design/__tests__/figureLegibility.test.ts",
  "src/components/visualizations/__tests__/figureDomains.test.ts",
  "src/lib/content/__tests__/answerReveals.test.ts",
  "src/lib/content/__tests__/curriculumCoverage.test.ts",
  "src/lib/content/__tests__/lessonMinutes.test.ts",
  "src/lib/content/__tests__/metadataMath.test.ts",
  "src/lib/content/__tests__/readerFacingSelfReference.test.ts",
  "src/lib/problems/__tests__/crossSurfaceConsistency.test.ts",
];
const CORPUS_ARG = /^[\w./-]*(mdxHazards|readerFacingDashes|linkIntegrity|lessonRender|figureLegibility|figureDomains|answerReveals|curriculumCoverage|lessonMinutes|metadataMath|readerFacingSelfReference|crossSurfaceConsistency)(\.test(\.ts)?)?$/;

// With this many tests waiting, one run of the whole suite (5 minutes) answers
// all of them sooner than they would run one after another (a minute each).
const SUITE_WHEN_WAITING = 6;
const slashes = (file) => file.replaceAll("\\", "/");

/** What a full run says about the files somebody asked for. */
function answerFromSuite(suite, args) {
  const files = suite.files.filter(({ file }) => args.some((arg) => file.includes(slashes(arg).replace(/^\.\//, ""))));
  const lines = [];
  let failed = 0;
  let passed = 0;
  for (const { file, passed: good, failures } of files) {
    passed += good;
    failed += failures.length;
    for (const { name, message } of failures) lines.push(`FAIL ${file} > ${name}\n${message.slice(0, 3000)}\n`);
  }
  const badFiles = files.filter(({ failures }) => failures.length > 0).length;
  lines.push(` Test Files  ${badFiles ? `${badFiles} failed | ` : ""}${files.length - badFiles} passed (${files.length})`);
  lines.push(`      Tests  ${failed ? `${failed} failed | ` : ""}${passed} passed (${failed + passed})`);
  if (files.length === 0) lines.push(`No test file matches: ${args.join(" ")}`);
  return { text: lines.join("\n") + "\n", code: failed || files.length === 0 ? 1 : 0 };
}

let made = 0; // Keeps names unique within one process.
const asked = new Map(); // When this process first asked for each kind.

function settings() {
  let file = {};
  try {
    file = JSON.parse(readFileSync(process.env.SQ_COMPUTE_JSON ?? OVERRIDES, "utf8"));
  } catch {
    // No override file, or it is being written right now.
  }
  return {
    alone: file.alone === true,
    slots(kind) {
      const value = file.slots?.[kind];
      const count = Number.isInteger(value) && value > 0 ? value : DEFAULT_SLOTS[kind];
      // Memory, not the processor, limits the browser: a fifth page only when it fits.
      const most = file.browserSlots;
      if (kind !== "browser" || !most) return count;
      const freeMb = freemem() / 1048576;
      if (freeMb > most.whenFreeMb) return most.roomy;
      return Math.min(count, freeMb < most.lowFreeMb ? most.low : most.tight);
    },
    flowOf(command) {
      const found = Object.entries(file.patterns ?? {}).find(([, pattern]) => new RegExp(pattern).test(command));
      return found?.[0] ?? "none";
    },
    lowPriority(kind) {
      return (file.lowPriority ?? Object.keys(DEFAULT_SLOTS)).includes(kind);
    },
    weight(flow) {
      const value = file.flows?.[flow];
      return typeof value === "number" && value > 0 ? value : 1;
    },
  };
}

function alive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return error.code === "EPERM";
  }
}

function ageOf(file) {
  try {
    return Date.now() - statSync(file).mtimeMs;
  } catch {
    return null; // It has just been removed.
  }
}

function touch(file) {
  try {
    utimesSync(file, new Date(), new Date());
  } catch {
    // Removed by someone who thought we were dead; the caller notices.
  }
}

/** The slots of a kind that are in use. Clears those whose owner is gone. */
function usedSlots(kind) {
  const used = new Map();
  for (const name of readdirSync(ROOT)) {
    const match = /^([a-z]+)-(\d+)$/.exec(name);
    if (!match || match[1] !== kind) continue;
    const dir = path.join(ROOT, name);
    let pid = 0;
    let job = {};
    try {
      pid = Number(readFileSync(path.join(dir, "pid"), "utf8"));
      job = JSON.parse(readFileSync(path.join(dir, "job.json"), "utf8"));
    } catch {
      // No pid yet, or an owner that started before job.json existed.
    }
    const quiet = ageOf(pid ? path.join(dir, "pid") : dir);
    if (quiet === null) continue;
    const gone = pid ? !alive(pid) || (job.since && quiet > QUIET_SLOT_MS) : quiet > TOUCH_MS;
    if (!gone) {
      used.set(Number(match[2]), { pid, since: Date.now() - quiet, ...job });
      continue;
    }
    // Everyone moves a dead owner's slot to the same name. Whoever is late
    // fails here, instead of removing the slot of the next owner.
    const grave = path.join(ROOT, `dead-${name}-${pid}`);
    try {
      renameSync(dir, grave);
    } catch {
      used.set(Number(match[2]), { pid, since: Date.now(), ...job });
    }
  }
  return used;
}

function clearGraves() {
  for (const name of readdirSync(ROOT)) {
    if (!/^(dead|new)-/.test(name)) continue;
    const dir = path.join(ROOT, name);
    // A moved directory keeps its old time, so the first visitor stamps it.
    const stamp = path.join(dir, "stamp");
    if (!existsSync(stamp)) {
      try {
        writeFileSync(stamp, "");
      } catch {
        // Someone else removed it.
      }
    } else if (ageOf(stamp) > 60_000) rmSync(dir, { recursive: true, force: true });
  }
}

/** Takes slot `n` if nobody has it. The directory appears with its pid inside. */
function tryTake(kind, n, job) {
  const dir = path.join(ROOT, `${kind}-${n}`);
  const fresh = path.join(ROOT, `new-${process.pid}-${(made += 1)}`);
  mkdirSync(fresh);
  writeFileSync(path.join(fresh, "pid"), String(process.pid));
  writeFileSync(path.join(fresh, "job.json"), JSON.stringify({ ...job, since: Date.now() }));
  try {
    if (existsSync(dir)) throw new Error("taken");
    renameSync(fresh, dir); // Fails if the directory exists.
  } catch {
    rmSync(fresh, { recursive: true, force: true });
    return null;
  }
  const pidFile = path.join(dir, "pid");
  const timer = setInterval(touch, TOUCH_MS, pidFile);
  timer.unref();
  const start = Date.now();
  return () => {
    clearInterval(timer);
    try {
      if (Number(readFileSync(pidFile, "utf8")) !== process.pid) return;
      rmSync(dir, { recursive: true, force: true });
      // One line per finished job: when, kind, group, milliseconds held.
      appendFileSync(path.join(ROOT, "done.log"), `${Date.now()} ${kind} ${job.flow} ${Date.now() - start}\n`);
    } catch {
      // Already given back.
    }
  };
}

/** Waiting jobs of a kind, the next one first. */
function queue(kind, weight) {
  const dir = path.join(ROOT, `wait-${kind}`);
  if (!existsSync(dir)) return [];
  const now = Date.now();
  return readdirSync(dir)
    .map((name) => ({ name, parts: name.split("~") }))
    .filter(({ parts }) => parts.length === 4)
    .map(({ name, parts: [since, pid, , flow] }) => ({
      file: path.join(dir, name),
      name,
      since: Number(since),
      pid: Number(pid),
      flow,
      score: (now - Number(since) + 1) * weight(flow),
    }))
    .sort((a, b) => b.score - a.score || (a.name < b.name ? -1 : 1));
}

function isWaiting(ticket) {
  const quiet = ageOf(ticket.file);
  if (quiet === null) return false;
  if (alive(ticket.pid) && quiet < QUIET_TICKET_MS) return true;
  rmSync(ticket.file, { force: true });
  return false;
}

/** Whether this command runs every test, because it names no test file. */
function isFullRun(command) {
  const [, args] = /^(?:npx vitest run|npm (?:run )?test|node \S*vitest\.mjs run)(?= |$)(.*)$/.exec(command) ?? [];
  if (args === undefined) return false;
  // The word after an option such as `-t` or `--reporter` is that option's value.
  return !args.split(" ").some((arg, i, all) => arg && !arg.startsWith("-") && !/^(-t|-c|--[A-Za-z]+)$/.test(all[i - 1]));
}

/** Two of these at once took 300 s each instead of 47 s. */
const runsAlone = (command) => isFullRun(command) || command.includes("lessonRender");

/** A second test may run beside a first that has shown how much memory it takes. */
function roomForSecondTest(running, command) {
  if (runsAlone(command) || running.length !== 1) return false;
  const [first] = running;
  return !runsAlone(first.command ?? "") && Date.now() - first.since > 20_000 && freemem() > 2048 * 1048576;
}

/** Waits for a slot and returns a function that gives it back, or null once
 *  `settled` says that the slot is no longer needed. */
export async function takeSlot(kind, command = [path.basename(process.argv[1] ?? ""), ...process.argv.slice(2)].join(" "), settled = () => false) {
  if (!DEFAULT_SLOTS[kind]) throw new Error(`unknown slot "${kind}", use ${Object.keys(DEFAULT_SLOTS).join(", ")}`);
  // `limit.mjs browser node shot.mjs ...`: the outer command already holds the slot.
  if (process.env.SQ_HOLDS === kind) return () => {};
  const flow = (process.env.SQ_FLOW || settings().flowOf(command)).replace(/[^\w.-]/g, "_");
  const waitDir = path.join(ROOT, `wait-${kind}`);
  mkdirSync(waitDir, { recursive: true });
  // A process that takes a slot several times, as shot.mjs does for each picture,
  // keeps its first place instead of going to the back of the queue every time.
  if (!asked.has(kind)) asked.set(kind, Date.now());
  const name = `${asked.get(kind)}~${process.pid}~${(made += 1)}~${flow}`;
  const ticket = path.join(waitDir, name);
  const drop = () => rmSync(ticket, { force: true });
  writeFileSync(ticket, command);
  process.on("exit", drop);
  let touched = Date.now();
  try {
    for (;;) {
      if (settled()) return null;
      if (!existsSync(ticket)) writeFileSync(ticket, command);
      if (Date.now() - touched > TOUCH_MS) {
        touch(ticket);
        touched = Date.now();
      }
      const { slots, weight, alone } = settings();
      const used = usedSlots(kind);
      const long = kind === "browser" && [...used.values()].some((job) => Date.now() - job.since > LONG_JOB_MS);
      // A file `pause-<kind>` stops new jobs for a moment, so that the shared
      // Chrome can be restarted when nobody is using it.
      const paused = (ageOf(path.join(ROOT, `pause-${kind}`)) ?? Infinity) < PAUSE_MS;
      // A test run and a typecheck take 2 GB each, so they never run together.
      // "alone" in compute.json lifts that, when one process has the machine.
      const rival = alone ? undefined : { heavy: "test", test: "heavy" }[kind];
      // One typecheck answers everybody who waits for it, so when both wait it
      // goes first, but only once somebody has waited long enough for it.
      const oldest = (k) => Math.min(...queue(k, weight).filter(isWaiting).map((other) => other.since));
      const heavyIsDue = () => Date.now() - oldest("heavy") > HEAVY_DUE_MS;
      const yields = () => (kind === "test" ? heavyIsDue() : !heavyIsDue() && oldest("test") < Infinity);
      const blocked = paused || (rival && (usedSlots(rival).size > 0 || yields()));
      const second = kind === "test" && slots(kind) === 1 && roomForSecondTest([...used.values()], command);
      const count = blocked ? 0 : slots(kind) + (long || second ? 1 : 0);
      const free = count - used.size;
      let ahead = 0;
      for (const other of queue(kind, weight)) {
        if (other.name === name) break;
        if (isWaiting(other)) ahead += 1;
        if (ahead > free + 4) break; // Far back; the exact place is not needed.
      }
      if (ahead < free) {
        clearGraves();
        for (let n = 0; n < count; n += 1) {
          const release = used.has(n) ? null : tryTake(kind, n, { flow, command });
          if (release) return release;
        }
      }
      const pause = ahead <= Math.max(free, 0) + 1 ? 250 : 1000;
      await new Promise((resolve) => setTimeout(resolve, pause + Math.random() * 100));
    }
  } finally {
    drop();
    process.off("exit", drop);
  }
}

function age(since) {
  const s = Math.round((Date.now() - since) / 1000);
  return s < 100 ? `${s}s` : `${Math.round(s / 60)}m`;
}

function status() {
  mkdirSync(ROOT, { recursive: true });
  const { slots, weight } = settings();
  const parts = Object.keys(DEFAULT_SLOTS).map((kind) => {
    const running = [...usedSlots(kind).values()].map((job) => `${job.flow ?? "?"} ${age(job.since)}`);
    const flows = new Map();
    for (const ticket of queue(kind, weight).filter(isWaiting)) {
      const entry = flows.get(ticket.flow) ?? { n: 0, oldest: ticket.since };
      entry.n += 1;
      entry.oldest = Math.min(entry.oldest, ticket.since);
      flows.set(ticket.flow, entry);
    }
    const waiting = [...flows].map(([flow, { n, oldest }]) => `${flow} x${n} oldest ${age(oldest)}`);
    const total = [...flows.values()].reduce((sum, { n }) => sum + n, 0);
    return (
      `${kind} ${running.length}/${slots(kind)}` +
      (running.length ? ` (${running.join(", ")})` : "") +
      (total ? ` wait ${total} (${waiting.join(", ")})` : "")
    );
  });
  console.log(parts.join(" | "));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [kind, ...command] = process.argv.slice(2);
  if (kind === "status") {
    status();
    process.exit(0);
  }
  if (!kind || command.length === 0) {
    console.error("usage: node scripts/audit/limit.mjs <heavy|test|browser> <command...>, or status");
    process.exit(2);
  }
  if (isFullRun(command.join(" ")) && process.env.SQ_FLOW !== "release") {
    console.error("refused: a run of all tests blocks everybody for 5 minutes, so it needs SQ_FLOW=release. Name the test files you need.");
    process.exit(2);
  }
  // Starting vitest without npx saves about a second of processor time.
  const VITEST = "node_modules/vitest/vitest.mjs";
  const corpus =
    /^npx vitest run /.test(command.join(" ")) && command.slice(3).every((arg) => !arg.startsWith("-") && CORPUS_ARG.test(arg));
  if (corpus) command.splice(3, Infinity, ...CORPUS_TESTS);
  const line = command.join(" ").replace(/^npx vitest(?= |$)/, (npx) => (existsSync(VITEST) ? `node ${VITEST}` : npx));
  // Everybody runs the same full typecheck. One that starts after we asked has
  // read our files too, so its answer is ours and we need not run it again.
  const typecheck = command.join(" ") === "npx tsc --noEmit";
  const shared = typecheck ? path.join(ROOT, "typecheck.json") : corpus ? path.join(ROOT, "corpus-tests.json") : null;
  const plainTest = kind === "test" && /^npx vitest run \S/.test(command.join(" ")) && command.slice(3).every((arg) => !arg.startsWith("-"));
  const suiteFile = path.join(ROOT, "all-tests.json");
  const askedAt = Date.now();
  let answer = null;
  let suite = null;
  const settled = () => {
    if (plainTest) {
      try {
        const last = JSON.parse(readFileSync(suiteFile, "utf8"));
        if (last.start > askedAt && last.cwd === process.cwd()) suite = last;
      } catch {
        // No full run yet, or it is being written.
      }
      if (suite) return true;
    }
    if (!shared) return false;
    try {
      const last = JSON.parse(readFileSync(shared, "utf8"));
      if (last.start > askedAt && last.cwd === process.cwd()) answer = last;
    } catch {
      // Nobody has finished one yet, or it is being written.
    }
    return answer !== null;
  };
  process.stdout.on("error", () => {}); // The reader, such as `head`, has left.
  const release = await takeSlot(kind, command.join(" "), shared || plainTest ? settled : undefined);
  if (!release && suite) {
    console.error(`answered by one run of all tests (${suite.flow}), started ${Math.round((suite.start - askedAt) / 1000)} s after this request; every failure: ${suiteFile}`);
    const { text, code } = answerFromSuite(suite, command.slice(3));
    process.stdout.write(text, () => process.exit(code));
    await new Promise(() => {});
  }
  if (!release) {
    console.error(`${typecheck ? "typecheck" : "the whole-corpus tests"} shared with ${answer.flow}, started ${Math.round((answer.start - askedAt) / 1000)} s after this request`);
    process.stdout.write(answer.output, () => process.exit(answer.code));
    await new Promise(() => {});
  }
  process.on("exit", release);
  const start = Date.now();
  const running = kind === "test" ? usedSlots("test") : new Map();
  const forAll = plainTest && running.size === 1 && queue("test", settings().weight).filter(isWaiting).length >= SUITE_WHEN_WAITING;
  const raw = path.join(ROOT, `all-tests-${process.pid}.json`);
  const run = forAll ? `node ${VITEST} run --reporter=json --outputFile="${raw}"` : line;
  if (forAll) {
    // Tell the others what really runs, so that no second test starts beside it.
    const [n, job] = [...running][0];
    writeFileSync(path.join(ROOT, `test-${n}`, "job.json"), JSON.stringify({ ...job, command: "npx vitest run" }));
    console.error("many tests are waiting, so this one runs all of them (about 5 minutes) and answers everybody");
  }
  // `shell: true` because npx is a .cmd file on Windows.
  // Two workers per run, or each run starts one per core.
  const child = spawn(run, {
    stdio: forAll ? "ignore" : shared || kind === "test" ? ["ignore", "pipe", "inherit"] : "inherit",
    shell: true,
    env: { ...process.env, VITEST_MAX_WORKERS: "2", SQ_HOLDS: kind },
  });
  // Below normal keeps the PC quick for its user, but on a full machine such a
  // job waits for every other process: the same parse took 22 s instead of 7 s.
  // "lowPriority" in compute.json lists the kinds that run this way.
  if (settings().lowPriority(kind)) {
    try {
      setPriority(child.pid, constants.priority.PRIORITY_BELOW_NORMAL);
    } catch {
      // It already finished.
    }
  }
  let output = "";
  child.stdout?.setEncoding("utf8").on("data", (text) => {
    output += text;
    process.stdout.write(text);
  });
  child.on("close", (code) => {
    if (forAll) {
      let mine = { text: "the run of all tests stopped before it finished; ask again\n", code: 1 };
      try {
        const { testResults } = JSON.parse(readFileSync(raw, "utf8"));
        const root = `${slashes(process.cwd())}/`;
        const files = testResults.map(({ name, status, message, assertionResults }) => {
          const failures = assertionResults
            .filter((test) => test.status === "failed")
            .map((test) => ({ name: test.fullName, message: test.failureMessages.join("\n") }));
          if (status === "failed" && failures.length === 0) failures.push({ name: "(the file did not load)", message: message ?? "" });
          const file = slashes(name);
          return {
            file: file.toLowerCase().startsWith(root.toLowerCase()) ? file.slice(root.length) : file,
            passed: assertionResults.filter((test) => test.status === "passed").length,
            failures,
          };
        });
        const done = { start, cwd: process.cwd(), flow: process.env.SQ_FLOW || "none", files };
        writeFileSync(`${suiteFile}.${process.pid}`, JSON.stringify(done));
        renameSync(`${suiteFile}.${process.pid}`, suiteFile);
        mine = answerFromSuite(done, command.slice(3));
      } catch (error) {
        console.error(`could not read the full run: ${error.message}`);
      }
      rmSync(raw, { force: true });
      process.stdout.write(mine.text, () => process.exit(mine.code));
      return;
    }
    if (kind === "test") {
      // Kept in a file, so that output cut short by grep or tail can be read
      // without running everything again.
      const saved = path.join(ROOT, "output", `${(process.env.SQ_FLOW || "none").replace(/[^\w.-]/g, "_")}-${process.pid}.txt`);
      mkdirSync(path.dirname(saved), { recursive: true });
      writeFileSync(saved, output);
      console.error(`full output: ${saved}`);
    }
    // A failure without a listed error means the run was stopped or crashed.
    if (shared && (code === 0 || output.includes(typecheck ? "error TS" : "Test Files"))) {
      const flow = process.env.SQ_FLOW || "none";
      writeFileSync(`${shared}.${process.pid}`, JSON.stringify({ start, cwd: process.cwd(), flow, code, output }));
      try {
        renameSync(`${shared}.${process.pid}`, shared);
      } catch {
        // Someone is reading the last one. They run their own.
      }
    }
    process.stdout.write("", () => process.exit(code ?? 1));
  });
}
