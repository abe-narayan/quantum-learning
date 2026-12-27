import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/**
 * A lesson takes its interactive figures from `components/visualizations/lazy.ts`.
 * One route renders all 219 lessons, so a figure one lesson imports directly is
 * sent to the readers of every lesson. Nothing looks wrong when that happens.
 */
const SRC = path.resolve(import.meta.dirname, "../../..");
const LAZY = "@/components/visualizations/lazy";
const read = (file: string) => readFileSync(path.join(SRC, file), "utf8");

const sources = [
  "mdx-components.tsx",
  ...readdirSync(path.join(SRC, "content/lessons"), { recursive: true })
    .map(String)
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => `content/lessons/${file.replace(/\\/g, "/")}`),
];

/** `[name, specifier]` for every named import from components/visualizations. */
function figureImports(source: string): [string, string][] {
  return [...source.matchAll(/import\s*\{([^}]*)\}\s*from\s*["'](@\/components\/visualizations\/[^"']+)["']/g)].flatMap(
    ([, names, specifier]) =>
      names
        .split(",")
        .map((part) => part.trim().split(/\s+as\s+/)[0])
        .filter(Boolean)
        .map((name): [string, string] => [name, specifier])
  );
}

const files = readdirSync(path.join(SRC, "components/visualizations"), { recursive: true }).map((file) =>
  String(file).replace(/\\/g, "/")
);
function isClient(specifier: string): boolean {
  const base = specifier.slice("@/components/visualizations/".length);
  const file = [`${base}.tsx`, `${base}.ts`, `${base}/index.tsx`, `${base}/index.ts`].find((name) => files.includes(name));
  return file !== undefined && /^\s*["']use client["']/.test(read(`components/visualizations/${file}`));
}
/** A component, not a constant or a function: `BarChart`, but not `AXES` or `matrixToCells`. */
const isComponent = (name: string) => /^[A-Z]/.test(name) && !/^[A-Z0-9_]+$/.test(name);

describe("lesson figures are loaded per lesson", () => {
  it("no lesson imports an interactive figure directly", () => {
    const direct = sources.flatMap((file) =>
      figureImports(read(file))
        // `Lazy*` wrappers already load their figure on their own.
        .filter(([name, specifier]) => specifier !== LAZY && isComponent(name) && !name.startsWith("Lazy") && isClient(specifier))
        .map(([name]) => `${file}: import ${name} from "${LAZY}"`)
    );
    expect(direct).toEqual([]);
  });

  it("lazy.ts holds the figures lessons use and nothing else", () => {
    const used = new Set(
      sources.flatMap((file) => figureImports(read(file)).filter(([, specifier]) => specifier === LAZY).map(([name]) => name))
    );
    const held = [...read("components/visualizations/lazy.ts").matchAll(/^export const (\w+) = dynamic\(/gm)].map(([, name]) => name);
    expect(used.size).toBeGreaterThan(200);
    expect(held.toSorted()).toEqual([...used].toSorted());
  });

  it("draws each figure on the server, with no placeholder", () => {
    expect(read("components/visualizations/lazy.ts").replace(/\/\*[\s\S]*?\*\//g, "")).not.toMatch(/\bloading\s*:|\bssr\s*:/);
  });
});
