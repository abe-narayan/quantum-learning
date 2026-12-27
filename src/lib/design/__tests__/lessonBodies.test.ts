import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/**
 * A page that imports the lesson loader, even through a helper beside it, is
 * given every client component the lessons use: the home page once downloaded
 * the figures and practice code of all of them for a list of titles.
 */

const SRC = path.resolve(import.meta.dirname, "../../..");
const code = readdirSync(SRC, { recursive: true })
  .map((file) => String(file).replaceAll("\\", "/"))
  .filter((file) => /\.(tsx?|mjs)$/.test(file) && !file.includes("__tests__") && !file.startsWith("app/(dev-lessons)"));
const source = (file: string) => readFileSync(path.join(SRC, file), "utf8");

describe("lesson bodies", () => {
  it("are imported by the lesson route alone", () => {
    const importers = code.filter((file) => /(from |import\()["'][^"']*\/lessonModules["']/.test(source(file)));
    expect(importers).toEqual(["app/lessons/[...slug]/page.tsx"]);
  });

  it("are not loaded by the metadata module that every index page imports", () => {
    expect(source("lib/content/lessons.ts")).not.toMatch(/import\([^)]*\.mdx|devLessons/);
  });
});
