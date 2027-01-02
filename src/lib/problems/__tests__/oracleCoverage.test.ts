import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { getAllProblems } from "../registry";

/**
 * What the site tells readers about tested numbers has to stay inside what is
 * tested. /about once said that numbers in lessons and problems are recomputed
 * by automated tests, when only a few dozen numeric answers were.
 *
 * A numeric problem counts as recomputed when
 *   - a file under `./oracle/` names its slug or imports its module, or
 *   - a test in `registry.test.ts` reads it with `getProblem` and compares
 *     `answer.value`.
 * That shows a test is aimed at the problem, not that the test is a good one.
 * Nothing here covers numbers in lesson prose, so no wording may claim them.
 */

const NUMERIC = getAllProblems()
  .filter((problem) => problem.question.type === "numeric")
  .map((problem) => problem.meta.slug);

function read(relative: string): string {
  return readFileSync(path.resolve(import.meta.dirname, relative), "utf8");
}

function stripComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:\\])\/\/.*$/gm, "$1");
}

function oracleSources(): string[] {
  const directory = path.join(import.meta.dirname, "oracle");
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { recursive: true, encoding: "utf8" })
    .filter((file) => /\.tsx?$/.test(file))
    .map((file) => stripComments(readFileSync(path.join(directory, file), "utf8")));
}

function recomputedSlugs(): string[] {
  const oracles = oracleSources();
  const inRegistryTest = new Set(
    stripComments(read("registry.test.ts"))
      .split(/\n\s*(?=it\b)/)
      .filter((block) => /^it\(/.test(block) && block.includes("answer.value"))
      .flatMap((block) => [...block.matchAll(/getProblem\("([^"]+)"\)/g)].map((match) => match[1])),
  );
  return NUMERIC.filter((slug) => {
    const named = new RegExp(`["'\`]${slug}["'\`]|content/problems/[\\w-]+/[\\w-]+/${slug}["']`);
    return inRegistryTest.has(slug) || oracles.some((source) => named.test(source));
  });
}

/** The only forms the claim may take, each with the coverage it needs. */
const CLAIMS = [
  {
    form: /^Some of the numeric answers are (also )?recomputed by automated tests\.$/,
    supported: (covered: number) => covered > 0,
  },
  {
    form: /^Most numeric answers are (also )?recomputed by automated tests\.$/,
    supported: (covered: number, total: number) => covered * 2 > total,
  },
  {
    form: /^Every numeric answer is (also )?recomputed by automated tests\.$/,
    supported: (covered: number, total: number) => covered === total,
  },
];

/** Words that claim a machine or a test has checked something. */
const ABOUT_CLAIM =
  /recomput|automat|mechanically|\btests?\b|\btested\b|\bverified\b|\bvalidated\b|checked by (code|a computer|machine|a script)/i;

/** Narrower, because the homepage also speaks of the reader being tested. */
const HOME_CLAIM =
  /recomput|automat(ed|ically)|mechanically|unit tests?|\bverified\b|\bvalidated\b|checked by (code|a computer|machine|a script)/i;

/** Sentences of a component's source that match `pattern`. */
function testingSentences(source: string, pattern: RegExp): string[] {
  return stripComments(source)
    .replace(/\{" "\}/g, " ")
    .replace(/<[^<>]*>/g, " ")
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => pattern.test(sentence));
}

describe("claims about recomputed numbers", () => {
  const about = testingSentences(read("../../../app/about/page.tsx"), ABOUT_CLAIM)
    // About the simulator code, not about any number on the site.
    .filter((sentence) => !/run on the site&rsquo;s own code .*which has unit tests\.$/.test(sentence));

  it("guards the guard: the corpus has numeric problems", () => {
    expect(NUMERIC.length).toBeGreaterThan(200);
  });

  it("guards the guard: a differently worded claim is still seen", () => {
    for (const claim of ["Numbers are checked automatically.", "Every figure is checked by code."]) {
      expect(testingSentences(`<p>${claim}</p>`, ABOUT_CLAIM)).toEqual([claim]);
      expect(testingSentences(`<p>${claim}</p>`, HOME_CLAIM)).toEqual([claim]);
    }
  });

  it("says nothing on /about about tests beyond one recognised claim", () => {
    expect(about, "/about should make the claim exactly once").toHaveLength(1);
    expect(
      CLAIMS.some((claim) => claim.form.test(about[0])),
      `unrecognised claim, check it is true before adding its form here: "${about[0]}"`,
    ).toBe(true);
  });

  it("claims no more than the tests cover", () => {
    const covered = recomputedSlugs().length;
    const claim = CLAIMS.find((candidate) => candidate.form.test(about[0] ?? ""));
    expect(
      claim?.supported(covered, NUMERIC.length),
      `${covered} of ${NUMERIC.length} numeric problems are recomputed, /about says: "${about.join(" ")}"`,
    ).toBe(true);
  });

  it("lets the homepage make only a claim the tests cover", () => {
    const home = path.resolve(import.meta.dirname, "../../../components/home");
    const files = [
      path.resolve(import.meta.dirname, "../../../app/page.tsx"),
      ...readdirSync(home)
        .filter((file) => /\.tsx?$/.test(file))
        .map((file) => path.join(home, file)),
    ];
    expect(files.length).toBeGreaterThan(1);
    const covered = recomputedSlugs().length;
    for (const sentence of files.flatMap((file) => testingSentences(readFileSync(file, "utf8"), HOME_CLAIM))) {
      // The code before the paragraph ends in no full stop, so it comes along.
      const said = sentence.replace(/^.*[)}] /, "");
      const claim = CLAIMS.find((candidate) => candidate.form.test(said));
      expect(claim?.supported(covered, NUMERIC.length), `the homepage says: "${sentence}"`).toBe(true);
    }
  });
});
