import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Guard against styles that compile to *nothing*, invisibly at build time:
 *
 * 1. **Tailwind v3 arbitrary-variable syntax.** `rounded-[--radius-tight]`
 *    was valid in v3; in v4 the shorthand is `rounded-(--radius-tight)` and
 *    the square-bracket form silently emits no CSS.
 *
 * 2. **A color variable that no longer exists.** The old names live on only as
 *    utility aliases (`--color-accent` in globals.css `@theme`), so
 *    `text-accent` still works while `fill="var(--accent)"` paints nothing: an
 *    SVG stroke disappears and a fill turns black.
 *
 * Comments are stripped before matching because some files explain a dead
 * form while warning against it.
 */

const SRC = path.resolve(import.meta.dirname, "../../..");

/** This directory, where the dead patterns appear as this file's own regexes. */
const SELF_DIR = path.resolve(import.meta.dirname);

/** Dead v3 arbitrary-variable syntax, e.g. `rounded-[--radius-tight]`. */
const DEAD_V3_ARBITRARY = /-\[--[a-z]/;

/** A `var()` or `-(--x)` of a color token the redesign removed. */
const REMOVED_COLOR =
  /(?:var\(|-\()--(?:pillar[\w-]*|depth-\d|accent[\w-]*|brand[\w-]*|foreground|muted-foreground|subtle-foreground|background|surface[\w-]*|border(?:-strong)?|axis(?:-grid)?|success|warning|danger)\s*[,)]/;

function walk(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "(dev-lessons)") continue; // development-only routes
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (path.resolve(full) !== SELF_DIR) walk(full, out);
    } else if (/\.(ts|tsx|mdx)$/.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

function rel(file: string): string {
  return path.relative(SRC, file).replace(/\\/g, "/");
}

/** Blanks comments while keeping line numbers. A `//` after code is left
 *  alone on purpose: `https://...` in a string must not swallow its line. */
function stripComments(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, (match) => match.replace(/[^\n]/g, ""))
    .split("\n")
    .map((line) => (line.trimStart().startsWith("//") ? "" : line))
    .join("\n");
}

const FILES = walk(SRC);

function violations(pattern: RegExp): string[] {
  const out: string[] = [];
  for (const file of FILES) {
    const lines = stripComments(readFileSync(file, "utf8")).split("\n");
    lines.forEach((line, index) => {
      if (pattern.test(line)) out.push(`${rel(file)}:${index + 1}: ${line.trim()}`);
    });
  }
  return out;
}

describe("styles that compile to nothing", () => {
  it("contains no Tailwind v3 -[--var] arbitrary syntax (v4 wants -(--var))", () => {
    expect(violations(DEAD_V3_ARBITRARY)).toEqual([]);
  });

  it("reads no color variable that the stylesheet stopped defining", () => {
    expect(violations(REMOVED_COLOR)).toEqual([]);
  });

  it("would catch one (guards the guard)", () => {
    for (const sample of ['stroke="var(--accent)"', "border-(--pillar-edge)", "var(--pillar-dim) 40%,"]) {
      expect(REMOVED_COLOR.test(sample), sample).toBe(true);
    }
    for (const sample of ['fill="var(--fig-ink)"', "var(--color-accent)", "var(--ink-2)"]) {
      expect(REMOVED_COLOR.test(sample), sample).toBe(false);
    }
  });
});
