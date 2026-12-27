import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { readGlobalsCss } from "./cssTokens";

/** The motion rule of DESIGN_SYSTEM.md section 6. */

const SRC = path.resolve(import.meta.dirname, "../../..");
const sources = readdirSync(SRC, { recursive: true, encoding: "utf8" })
  .filter((file) => /\.(tsx?|css|mdx)$/.test(file) && !/__tests__|\.test\./.test(file))
  .map((file) => [file, readFileSync(path.join(SRC, file), "utf8")] as const);
const css = readGlobalsCss();

const matching = (pattern: RegExp) => sources.filter(([, text]) => pattern.test(text)).map(([file]) => file);

describe("motion", () => {
  it("never transitions every property", () => {
    expect(matching(/\btransition-all\b|transition:\s*["']?all\b/)).toEqual([]);
  });

  it("has one duration: 120ms ease-out", () => {
    expect(css).toMatch(/--default-transition-duration:\s*120ms;/);
    expect(css).toMatch(/--default-transition-timing-function:\s*ease-out;/);
    expect(matching(/(?<![\w-])duration-(\d|\[|\()/)).toEqual([]);
    const written = [...css.matchAll(/(?<![\w-])transition:\s*([^;]+);/g)].map((m) => m[1]);
    expect(written.length).toBeGreaterThan(0);
    for (const value of written) expect(value).toMatch(/^[\w-]+ 120ms ease-out$/);
  });

  it("stills everything under reduced motion", () => {
    const reduced = css.slice(css.indexOf("prefers-reduced-motion: reduce"));
    for (const declaration of ["animation-duration", "animation-iteration-count", "transition-duration"]) {
      expect(reduced).toMatch(new RegExp(`${declaration}:[^;]+!important`));
    }
  });

  it("keeps hover styles from sticking after a tap", () => {
    // Every `:hover` in the stylesheet sits inside a `(hover: hover)` block.
    let outside = css;
    for (let at = outside.indexOf("@media (hover: hover)"); at !== -1; at = outside.indexOf("@media (hover: hover)")) {
      let depth = 0;
      let end = outside.indexOf("{", at);
      do {
        depth += outside[end] === "{" ? 1 : outside[end] === "}" ? -1 : 0;
        end += 1;
      } while (depth > 0 && end < outside.length);
      outside = outside.slice(0, at) + outside.slice(end);
    }
    expect(outside).not.toContain(":hover");
  });
});
