import { readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/*
 * A `loading.tsx` wraps its pages in a Suspense boundary. React then writes the
 * loading line where the page belongs and the page itself in a hidden block
 * after the footer, which a script moves into place. A search engine, and a
 * reader without scripts, met "Loading the lesson…" and the footer first, and
 * two h1. `layout/PageWait` says that a page is coming instead.
 */
describe("the HTML holds each page in reading order", () => {
  it("has no loading file under src/app", () => {
    const files = readdirSync(path.resolve(process.cwd(), "src/app"), { recursive: true }).map(String);
    expect(files.some((file) => file.endsWith("page.tsx"))).toBe(true);
    expect(files.filter((file) => /(^|[\\/])loading\.(tsx|jsx|ts|js)$/.test(file))).toEqual([]);
  });
});
