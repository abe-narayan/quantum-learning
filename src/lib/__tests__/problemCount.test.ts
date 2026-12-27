import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { NAV_ITEMS, PROBLEM_COUNT_TOKEN, navDescription } from "@/lib/nav";
import { PROBLEM_COUNT, SITE_DESCRIPTION } from "@/lib/structuredData";
import { LESSON_METAS } from "@/lib/content/lessonMeta.generated";
import { SIMULATOR_COUNT } from "@/components/home/siteFigures";
import { PILLARS, getCoursesByPillar } from "@/lib/content/curriculum";
import { PILLAR_VISUALS } from "@/lib/design/pillars";

/**
 * ============================================================
 * One derivation of "how many problems are there"
 * ============================================================
 * The site states this figure in the desktop "Problems" tooltip (so on every
 * one of the 823 routes), in the served 404's quick links, in
 * `SITE_DESCRIPTION` — which `app/layout.tsx`, `app/manifest.ts` and
 * `app/opengraph-image.tsx` all read — and in the JSON-LD. It has been wrong
 * before: `lib/nav.ts` carried a hand-typed 549 against a corpus of 556.
 *
 * That was fixed by giving the client half its own derivation — a 556-row
 * slug->pillar table in `components/layout/problemPillarIndex.ts` whose
 * `.size` was the count. Two derivations of one quantity is the defect, not
 * the fix, and that one cost 7.2KB gzip on every route (7.2% of the
 * client-data ceiling in `lib/design/__tests__/clientBoundary.test.ts`) to
 * state a three-digit number. There is now exactly one: `PROBLEM_COUNT` in
 * `lib/structuredData.ts`, counted from the generated problem-meta array,
 * handed to the one client surface that renders it (`Navbar`) as a prop.
 *
 * This file is what keeps that single derivation honest. It re-counts the
 * content directory from disk — independently of the generator, the same way
 * `problemPillarIndex.test.ts` used to before the table was deleted — and
 * pins every rendered surface to it.
 */

const PROBLEMS_ROOT = path.resolve(import.meta.dirname, "../../content/problems");

/** Recursively collects every .ts file under `dir`. */
function walkFiles(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walkFiles(full));
    else if (entry.name.endsWith(".ts")) files.push(full);
  }
  return files;
}

/** Every problem slug on disk, taken from the `slug: "..."` field of each
 *  content module. (Prerequisite/lesson slugs in these files contain "/"
 *  separators and live under different keys, so this pattern only ever
 *  matches the problem's own slug field.) */
function slugsOnDisk(): Set<string> {
  const slugs = new Set<string>();
  for (const pillar of readdirSync(PROBLEMS_ROOT, { withFileTypes: true })) {
    if (!pillar.isDirectory()) continue;
    for (const file of walkFiles(path.join(PROBLEMS_ROOT, pillar.name))) {
      for (const match of readFileSync(file, "utf8").matchAll(/slug: "([^"]*)"/g)) {
        slugs.add(match[1]);
      }
    }
  }
  return slugs;
}

describe("the site's problem count", () => {
  const onDisk = slugsOnDisk();

  it("found problem files to compare against (guards the guard)", () => {
    // Without this a broken walk would report zero and agree with a
    // PROBLEM_COUNT of zero forever.
    expect(onDisk.size).toBeGreaterThan(400);
  });

  it("agrees with the content directory", () => {
    expect(
      PROBLEM_COUNT,
      "PROBLEM_COUNT (counted from problemMeta.generated.ts) disagrees with src/content/problems — run `npm run generate:registry`",
    ).toBe(onDisk.size);
  });

  it("is what the site description states", () => {
    expect(SITE_DESCRIPTION).toContain(`${PROBLEM_COUNT} problems`);
  });

  /**
   * `SITE_DESCRIPTION` is the most-rendered string on the site: `layout.tsx`,
   * `manifest.ts`, `opengraph-image.tsx` and the JSON-LD all read it, so it
   * appears on every one of the 830 routes. It states three totals. They were
   * once typed literals, which is exactly how a hand-typed 549 shipped against
   * a corpus of 556 and a hand-typed 213 against 218; all three now interpolate
   * `LESSON_COUNT`, `SIMULATOR_COUNT` and `PROBLEM_COUNT`.
   *
   * These tests re-count independently, so a regression to a typed literal, or
   * a derivation that drifts from the registry, fails here. They cost nothing,
   * because they run in Node where both registries are free to import.
   */
  it("states a lesson count that matches the registry", () => {
    expect(
      SITE_DESCRIPTION,
      "SITE_DESCRIPTION's lesson figure is a typed literal and the corpus has moved. " +
        "Update it in src/lib/structuredData.ts and in src/app/opengraph-image.tsx, " +
        "which carries its own copy."
    ).toContain(`${LESSON_METAS.length} lessons`);
  });

  it("states a simulator count that matches SIMULATOR_COUNT", () => {
    expect(
      SITE_DESCRIPTION,
      "SITE_DESCRIPTION's simulator figure is a typed literal and SIMULATOR_COUNT has moved."
    ).toContain(`${SIMULATOR_COUNT} simulators`);
  });

  /**
   * `opengraph-image.tsx` used to carry its own second copy of the same
   * sentence with the lesson and simulator numbers typed by hand ("219
   * lessons, 14 simulators"). This is the social-preview card, so a stale
   * figure there is the version that gets pasted into chat apps and search
   * results. It now interpolates all three counts from `structuredData.ts`;
   * this pins that, and fails if a typed numeral comes back.
   */
  it("keeps the OpenGraph card's counts derived, not typed", () => {
    const source = readFileSync(
      path.join(process.cwd(), "src/app/opengraph-image.tsx"),
      "utf8"
    );
    expect(source).toContain("${LESSON_COUNT} lessons, ${SIMULATOR_COUNT} simulators");
    const code = source.replace(/^\s*\/\/.*$/gm, "");
    expect(
      [...code.matchAll(/\d+ (lessons|simulators|problems)/g)].map(([m]) => m),
      "a hand-typed count is back in the OpenGraph card"
    ).toEqual([]);
  });

  /**
   * No simulator count may be spelled out as a word in source.
   *
   * `SITE_DESCRIPTION` above is pinned because it interpolates a digit, which
   * is easy to match. A count written as a word is not: `nav.ts` said
   * "Fourteen simulators" and `/simulators` said "Fourteen quantum simulators"
   * and "Fourteen live instruments" while the bench had fifteen, and nothing
   * checked any of them. This kind of failure has shipped before (a hand-typed
   * 549 against a corpus of 556), so the
   * rule is now that no non-test `.ts` or `.tsx` states the figure as a word at
   * all: it is either a derived numeral or absent. Comments are stripped, since
   * they name the old wording when they explain the change.
   */
  it("spells no simulator count as a word anywhere in src", () => {
    const pattern =
      /\b(Twelve|Thirteen|Fourteen|Fifteen|Sixteen|Seventeen)\s+(?:quantum\s+)?(?:simulators|live instruments)\b/gi;
    const stripComments = (source: string) =>
      source.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/^\s*\/\/.*$/gm, " ");

    // Guards the matcher against rotting into a test that can never fail.
    expect("Fourteen quantum simulators and Fifteen live instruments".match(pattern)).toHaveLength(2);

    const srcRoot = path.resolve(import.meta.dirname, "../..");
    const found: string[] = [];
    const visit = (dir: string) => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          if (entry.name !== "__tests__") visit(full);
        } else if (/\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name)) {
          for (const match of stripComments(readFileSync(full, "utf8")).matchAll(pattern)) {
            found.push(`${path.relative(srcRoot, full)}: "${match[0]}"`);
          }
        }
      }
    };
    visit(srcRoot);

    expect(
      found,
      `a simulator count is spelled as a word; derive it from SIMULATOR_COUNT (${SIMULATOR_COUNT}) or drop it`
    ).toEqual([]);
  });

  /**
   * The same failure, one tier up: a spelled-out course count on a track page
   * or in a track description. Those sentences used to say "five courses" by
   * hand. None does now, so there is nothing to find; any that comes back must
   * state the number the curriculum has.
   */
  it("keeps every spelled-out course count of a track in step with the curriculum", () => {
    const NUMBER_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
    const counted = new RegExp(`(?<![\\w-])(${NUMBER_WORDS.join("|")})\\s+(?:[a-z-]+\\s+)?courses\\b`, "gi");
    const wrongCounts = (text: string, count: number) =>
      [...text.matchAll(counted)]
        .filter((match) => match[1].toLowerCase() !== NUMBER_WORDS[count])
        .map((match) => match[0]);

    // The matcher itself: it sees a wrong count and lets the right one pass.
    expect(wrongCounts("Apex has five courses.", 4)).toEqual(["five courses"]);
    expect(wrongCounts("Five short courses close the track.", 5)).toEqual([]);

    const stripComments = (source: string) =>
      source.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/^\s*\/\/.*$/gm, " ");
    for (const pillar of PILLARS) {
      const page = path.join(process.cwd(), "src/app", PILLAR_VISUALS[pillar.slug].route, "page.tsx");
      const text = `${stripComments(readFileSync(page, "utf8"))}\n${pillar.description}`;
      expect(wrongCounts(text, getCoursesByPillar(pillar.slug).length), pillar.slug).toEqual([]);
    }
  });

  it("is what the Problems nav item renders", () => {
    const problems = NAV_ITEMS.find((item) => item.href === "/problems");
    expect(problems).toBeDefined();
    expect(navDescription(problems!, PROBLEM_COUNT)).toContain(`${PROBLEM_COUNT} problems`);
  });

  it("leaves no substitution token in any rendered nav copy", () => {
    // `navDescription` is the only thing that fills `{problems}` in, so a
    // surface that reads `item.description` directly would print the token
    // to a reader. This is the assertion that makes the token safe.
    const unresolved = NAV_ITEMS.map((item) => navDescription(item, PROBLEM_COUNT)).filter((text) =>
      text.includes(PROBLEM_COUNT_TOKEN),
    );
    expect(unresolved).toEqual([]);
  });
});
