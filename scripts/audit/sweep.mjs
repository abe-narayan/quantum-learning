/**
 * What the three page audits (responsive, a11y, orientation) share: the routes,
 * a runner that opens a few pages at once, and the report.
 *
 * The runner takes a browser slot (limit.mjs) for one page and gives it back,
 * so a long sweep does not hold up everybody else who wants a picture.
 *
 *   --base URL     or SQ_BASE (default http://localhost:3000)
 *   --routes a,b   instead of AUDIT_ROUTES; Git Bash rewrites a leading slash,
 *                  so leave it out there
 *   --parallel N   pages open at once (default 3)
 */
import { launchChrome, Page } from "./cdp.mjs";
import { useLessons as addLessons } from "./dev-lesson.mjs";
import { takeSlot } from "./limit.mjs";

const args = process.argv.slice(2);
export const getArg = (name, fallback) => {
  const index = args.indexOf(`--${name}`);
  return index === -1 ? fallback : args[index + 1];
};

export const BASE = getArg("base", process.env.SQ_BASE ?? "http://localhost:3000").replace(/\/+$/, "");

/**
 * One route per distinct layout, every simulator, and lessons whose figures
 * have controls. Not every route: the lesson and problem templates repeat
 * hundreds of times. routeInventory.test.ts checks that each of these is a real
 * page, because the not-found page passes every audit.
 */
export const AUDIT_ROUTES = [
  "/",
  "/start",
  "/learn",
  "/lessons",
  "/practice",
  "/lessons/quantum-computing/quantum-gates-and-circuits/bell-states-and-entanglement",
  "/lessons/quantum-mechanics/wave-mechanics/tunneling-and-the-finite-barrier",
  // A lesson whose body is mostly fixed-width SVG figures in a grid, the shape
  // that has produced three separate clipping defects here.
  "/lessons/quantum-hardware/physical-qubit-platforms/capstone-comparing-qubit-platforms",
  // Lessons with sliders, handles and switches in their figures.
  "/lessons/quantum-computing/entanglement-and-measurement/the-chsh-inequality",
  "/lessons/quantum-computing/qubits-and-quantum-states/complex-numbers-for-quantum-mechanics",
  "/lessons/quantum-computing/qubits-and-quantum-states/quantum-gates",
  "/lessons/quantum-hardware/control-and-readout/calibration",
  "/lessons/quantum-hardware/noise-decoherence-and-scaling/sources-of-noise",
  "/lessons/quantum-mastery/quantum-information-theory/quantum-channels-kraus-and-choi",
  "/problems",
  "/problems/weekly",
  "/problems/bell-state-outcome-probability",
  // One problem of each type.
  "/problems/qsvt-three-polynomials-three-special-cases-mc",
  "/problems/capstone-toolbox-trotter-steps-t10",
  "/problems/threshold-differing-values-not-contradiction",
  "/simulators",
  "/simulators/bloch-sphere",
  "/simulators/complex-amplitude-explorer",
  "/simulators/compare-states-explorer",
  "/simulators/density-matrix-explorer",
  "/simulators/two-qubit-explorer",
  "/simulators/circuit-builder",
  "/simulators/chsh-bell-test",
  "/simulators/rabi-explorer",
  "/simulators/noise-explorer",
  "/simulators/wavefunction-explorer",
  "/simulators/hydrogen-orbital-explorer",
  "/simulators/grover-explorer",
  "/simulators/period-finding-explorer",
  "/simulators/qaoa-explorer",
  "/simulators/syndrome-explorer",
  "/map",
  "/glossary",
  "/courses/quantum-gates-and-circuits",
  "/mechanics",
  "/computing",
  "/hardware",
  "/software",
  "/mastery",
  "/apex",
  "/current-quantum",
  "/review",
  "/progress",
  "/saved",
  "/changes",
  "/report",
  "/account",
  "/teachers",
  "/about",
  "/credits",
  "/licenses",
  "/privacy",
  "/terms",
  "/accessibility",
];

export const ROUTES =
  getArg("routes", null)
    ?.split(",")
    .map((route) => `/${route.replace(/^\/+/, "")}`) ?? AUDIT_ROUTES;

/**
 * A route that a build may rightly not have: /account is not found unless the
 * build was given a way to sign in. Nothing there can be audited.
 */
export const absentByDesign = (route, status) => route === "/account" && status === 404;

/**
 * The status of the document in the tab, to tell a page from its error page.
 * The browser's own "cannot be reached" page counts as 599.
 */
export const httpStatus = (page) =>
  page.eval("location.protocol === 'chrome-error:' ? 599 : (performance.getEntriesByType('navigation')[0]?.responseStatus ?? 0)");

/**
 * Calls `run(page, job)` for every job, each in a fresh tab of the size in
 * `job.size`. A job that throws is tried once more; after that its result is
 * `{ error }`, so that a page nobody could measure never passes as clean.
 */
export async function sweep(jobs, run) {
  const results = new Array(jobs.length);
  let chrome = null;
  let next = 0;

  async function once(job) {
    const used = (chrome ??= launchChrome({ port: 9400 + Math.floor(Math.random() * 400) }));
    let page;
    try {
      page = await Page.open((await used).port, job.size);
      // Only one tab of a window is in front. The others must still believe
      // they are, or focus and animation frames behave differently there.
      await page.send("Emulation.setFocusEmulationEnabled", { enabled: true });
      return await run(page, job);
    } catch (err) {
      // A browser that has gone away (the shared one is restarted at times).
      if (chrome === used && /timeout|socket|closed|fetch failed|ECONN/i.test(String(err.message))) chrome = null;
      throw err;
    } finally {
      await page?.close().catch(() => {});
    }
  }

  async function worker() {
    while (next < jobs.length) {
      const index = next++;
      const job = jobs[index];
      const lesson = /^\/lessons\/(.+)/.exec(job.route)?.[1];
      if (lesson) await addLessons([lesson]);
      const release = await takeSlot("browser");
      try {
        results[index] = await once(job).catch(() => once(job));
      } catch (err) {
        results[index] = { error: String(err.message ?? err) };
      } finally {
        release();
      }
      process.stderr.write(`  ${index + 1}/${jobs.length} ${job.route} ${job.size.width}px\n`);
    }
  }

  await Promise.all(Array.from({ length: Number(getArg("parallel", "3")) }, worker));
  if (chrome) await (await chrome).close();
  return results;
}

/**
 * Prints findings by kind, one entry per route and message however many widths
 * show it, and returns the exit code: 1 if any of them is a BLOCKER.
 */
export function report(title, findings) {
  const byKind = new Map();
  for (const f of findings) {
    const kind = `${f.level}/${f.kind}`;
    if (!byKind.has(kind)) byKind.set(kind, new Map());
    const entries = byKind.get(kind);
    const key = `${f.route}\n         ${f.detail}`;
    if (!entries.has(key)) entries.set(key, []);
    if (f.width) entries.get(key).push(f.width);
  }
  console.log(`\n=== ${title} ===\n`);
  for (const [kind, entries] of [...byKind].sort()) {
    console.log(`${kind}  (${entries.size})`);
    for (const [key, widths] of entries) console.log(`   ${widths.length ? `[${widths.join(",")}] ` : ""}${key}`);
    console.log("");
  }
  const blockers = findings.filter((f) => f.level === "BLOCKER");
  if (!findings.length) console.log("no findings");
  console.log(`blockers: ${blockers.length} on ${new Set(blockers.map((f) => f.route)).size} routes`);
  return blockers.length ? 1 : 0;
}
