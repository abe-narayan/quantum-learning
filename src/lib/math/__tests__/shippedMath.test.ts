/**
 * What reaches a browser: MathML and one font. No KaTeX, and no math renderer
 * in a client bundle.
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const SRC = path.resolve(import.meta.dirname, "../../..");

const files = readdirSync(SRC, { recursive: true, encoding: "utf8" })
  .map((file) => file.replace(/\\/g, "/"))
  // (dev-lessons) holds routes the dev server writes and deletes as it goes.
  .filter((file) => /\.(tsx?|mjs|css|mdx)$/.test(file) && !/__tests__|\.test\.|\(dev-lessons\)/.test(file));
const source = (file: string) => readFileSync(path.join(SRC, file), "utf8");

/** Static and dynamic imports, `import type` left out: it is erased. */
function importsOf(file: string): string[] {
  const code = source(file).replace(/(?:^|\n)\s*(?:import|export)\s+type\s[^;]*;/g, "");
  const pattern = /(?:\bfrom\s*|\bimport\s*\(?\s*)["']([^"']+)["']/g;
  return [...code.matchAll(pattern)].map((match) => match[1]);
}

function resolve(from: string, specifier: string): string | null {
  const base = specifier.startsWith("@/")
    ? specifier.slice(2)
    : specifier.startsWith(".")
      ? path.posix.join(path.posix.dirname(from), specifier)
      : null;
  if (base === null) return null;
  return (
    ["", ".ts", ".tsx", ".mjs", ".mdx", "/index.ts", "/index.tsx"]
      .map((ending) => `${base}${ending}`)
      .find((file) => existsSync(path.join(SRC, file)) && statSync(path.join(SRC, file)).isFile()) ?? null
  );
}

/** Every module some `"use client"` file reaches, lazy chunks included. */
function clientModules(): string[] {
  const queue = files.filter((file) => /^\s*["']use client["']/.test(source(file)));
  const seen = new Set<string>();
  while (queue.length > 0) {
    const file = queue.pop()!;
    if (seen.has(file)) continue;
    seen.add(file);
    for (const specifier of importsOf(file)) {
      const found = resolve(file, specifier);
      if (found) queue.push(found);
    }
  }
  return [...seen];
}

describe("what ships for math", () => {
  const reachable = clientModules();

  it("puts no renderer in a client bundle", () => {
    expect(reachable.length).toBeGreaterThan(100);
    const importers = reachable.filter((file) => importsOf(file).some((name) => /^(katex|temml)(\/|$)/.test(name)));
    expect(importers).toEqual([]);
  });

  it("never sends Temml or the server renderer to a browser", () => {
    expect(reachable.filter((file) => file.endsWith("renderMath.mjs"))).toEqual([]);
  });

  it("styles every class the renderer puts in the markup", () => {
    const css = `${source("app/globals.css")}${source("lib/math/temml.css")}`;
    for (const name of ["math-glue", "math-wide", "eqx", "eq-lead"]) {
      expect(css, name).toMatch(new RegExp(`\\.${name}\\b[^{}]*\\{`));
    }
  });

  it("imports nothing from KaTeX, not even its stylesheet", () => {
    const importers = files.filter((file) => /katex\/dist|katex\.min\.css/.test(source(file)) || importsOf(file).includes("katex"));
    expect(importers).toEqual([]);
  });
});
