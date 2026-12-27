import { describe, expect, it } from "vitest";
import { getAllProblems } from "../registry";

// A single backslash in a JS string literal eats the next letter: `\rangle`
// becomes CR + "angle", `\theta` a TAB + "heta", `\beta` a BACKSPACE. Nothing
// else notices, so the reader sees a broken symbol.
const CONTROL = /[\r\t\b\f\v]/;
const EATEN_NEWLINE = /\n(?=[a-z]{2})/;

function* strings(value: unknown, path: string): Generator<[string, string]> {
  if (typeof value === "string") yield [path, value];
  else if (Array.isArray(value)) for (const [i, v] of value.entries()) yield* strings(v, `${path}[${i}]`);
  else if (value && typeof value === "object")
    for (const [k, v] of Object.entries(value)) yield* strings(v, `${path}.${k}`);
}

describe("evaluated problem strings", () => {
  it("contain no control characters or eaten LaTeX commands", () => {
    const bad: string[] = [];
    for (const problem of getAllProblems()) {
      for (const [path, text] of strings(problem, problem.meta.slug)) {
        const hit = text.search(CONTROL) >= 0 ? text.search(CONTROL) : text.search(EATEN_NEWLINE);
        if (hit >= 0) bad.push(`${path}: ${JSON.stringify(text.slice(Math.max(0, hit - 20), hit + 20))}`);
      }
    }
    expect(bad, bad.join("\n")).toEqual([]);
  });
});
