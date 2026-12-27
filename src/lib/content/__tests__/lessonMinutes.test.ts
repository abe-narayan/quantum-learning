import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { LESSON_METAS } from "../lessonMeta.generated";

/**
 * A lesson's own `estimatedMinutes` against the reading-rate rule in
 * `docs/ARCHITECTURE.md` ("How long a lesson says it takes"): 72 / 66 / 58 /
 * 50 words per minute for foundational / intermediate / advanced / master.
 * Only the course roll-up was pinned before, so 61 lessons were timed at less
 * than half of what their own word count implies (a 4,298-word Master lesson
 * said 27 minutes).
 *
 * This is a floor, not the rule: 0.6 of `words / rate`, rounded to 5. The
 * remainder of the full rule is the feature prices (worked examples, embedded
 * simulators), which this test does not try to price. Failing here means
 * raise `estimatedMinutes` in `lessonMeta` to the value in the message.
 *
 * The repo has no shared word counter, so this one counts the prose a reader
 * reads: fenced code, `import`/`export` statements and JSX tags are removed,
 * and a token needs at least one letter or digit.
 */
const RATE: Record<string, number> = {
  foundational: 72,
  intermediate: 66,
  advanced: 58,
  master: 50,
};
const FLOOR_FRACTION = 0.6;

const LESSONS_DIR = path.join(process.cwd(), "src", "content", "lessons");

function stripStatements(source: string): string {
  const kept: string[] = [];
  let depth = 0;
  let inStatement = false;
  for (const line of source.split("\n")) {
    if (!inStatement && /^(import|export)\s/.test(line)) inStatement = true;
    if (!inStatement) {
      kept.push(line);
      continue;
    }
    for (const ch of line) {
      if (ch === "{" || ch === "(" || ch === "[") depth++;
      else if (ch === "}" || ch === ")" || ch === "]") depth--;
    }
    if (depth <= 0 && /;\s*$/.test(line)) {
      inStatement = false;
      depth = 0;
    }
  }
  return kept.join("\n");
}

export function countLessonWords(source: string): number {
  const prose = stripStatements(source.replace(/^(```|~~~)[\s\S]*?^\1/gm, ""))
    .replace(/<\/?[A-Za-z][^<>]*>/g, " ");
  return prose.split(/\s+/).filter((token) => /[\p{L}\p{N}]/u.test(token)).length;
}

function roundTo5(n: number): number {
  return Math.round(n / 5) * 5;
}

describe("lesson estimatedMinutes against the reading-rate floor", () => {
  it("no lesson is timed below 0.6 x words / rate for its difficulty, rounded to 5", () => {
    const failures: string[] = [];
    for (const meta of LESSON_METAS) {
      const rate = RATE[meta.difficulty];
      expect(rate, `lesson "${meta.slug}" has unknown difficulty "${meta.difficulty}"`).toBeDefined();
      const words = countLessonWords(readFileSync(path.join(LESSONS_DIR, `${meta.slug}.mdx`), "utf8"));
      const floor = roundTo5((FLOOR_FRACTION * words) / rate);
      if (meta.estimatedMinutes < floor) {
        failures.push(`${meta.slug}: ${meta.estimatedMinutes} min, ${words} words (${meta.difficulty}), floor ${floor}`);
      }
    }
    expect(failures, `raise estimatedMinutes to the floor:\n${failures.join("\n")}`).toEqual([]);
  });
});
