import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { contrastRatio, hexToRgb } from "./color";
import { readGlobalsCss, tokensIn } from "./cssTokens";

/**
 * WCAG contrast for the color tokens in src/app/globals.css. It parses the
 * shipped stylesheet, so it fails when a token is retuned and not only when
 * someone remembers to update a fixture. Text on the translucent curve fills
 * is in compositedContrast.test.ts.
 */

const CSS = readGlobalsCss();

/** AA for normal-size text. */
const TEXT = 4.5;
/** WCAG 1.4.11: a mark the reader has to see to read a figure. */
const GRAPHIC = 3;

const LIGHT = tokensIn(CSS, ":root {");
const DARK_SYSTEM = tokensIn(CSS, ':root:not([data-theme="light"]) {');
const DARK_CHOSEN = tokensIn(CSS, ':root[data-theme="dark"] {');
const PRINT = Object.fromEntries(
  Object.entries(tokensIn(CSS.slice(CSS.indexOf("@media print")), ":root {")).map(([name, value]) => [
    name,
    value.replace(/\s*!important$/, ""),
  ]),
);

const ratio = (tokens: Record<string, string>, a: string, b: string) =>
  contrastRatio(hexToRgb(tokens[a]), hexToRgb(tokens[b]));

const GROUNDS = ["--page", "--panel"];

/** Every pairing of text and ground the design uses. */
const TEXT_PAIRS: Array<[text: string, ground: string, use: string]> = [
  ["--ink", "--page", "body text and links"],
  ["--ink", "--panel", "text in a panel"],
  ["--ink-2", "--page", "meta lines and small print"],
  ["--ink-2", "--panel", "tick numbers and limits"],
  ["--page", "--ink", "the solid button"],
  ["--panel", "--ink", "the chosen segment"],
  ["--plate-ink", "--plate", "labels on the spectrum band"],
  // Blue and red may color text. Green and yellow may not, see below.
  ["--fig-zero", "--page", "outcome 0 in a sentence"],
  ["--fig-zero", "--panel", "outcome 0 in a panel"],
  ["--fig-one", "--page", "outcome 1 in a sentence"],
  ["--fig-one", "--panel", "outcome 1 in a panel"],
  ["--fig-on-fill", "--fig-zero", "text on a blue fill"],
  ["--fig-on-fill", "--fig-one", "text on a red fill"],
  // No pair for text on the classical fill: ink on that green is 4.1 to 1 in
  // light, so no label may sit on it.
  ["--fig-edge", "--fig-apparatus", "text on the apparatus"],
];

describe.each([
  ["light", LIGHT],
  ["dark", DARK_CHOSEN],
])("palette contrast, %s", (theme, tokens) => {
  it.each(TEXT_PAIRS)("%s on %s reads as text (%s)", (text, ground) => {
    expect(ratio(tokens, text, ground), `${theme}: ${text} on ${ground}`).toBeGreaterThanOrEqual(TEXT);
  });

  it.each(["--fig-zero", "--fig-one", "--fig-classical", "--fig-ink"])(
    "%s can be seen on the page and on a panel",
    (mark) => {
      for (const ground of GROUNDS) {
        expect(ratio(tokens, mark, ground), `${theme}: ${mark} on ${ground}`).toBeGreaterThanOrEqual(GRAPHIC);
      }
    },
  );

  // Yellow is too pale for a light ground, which is why it is always outlined:
  // either the fill or its outline has to carry the shape.
  it("the apparatus, with its outline, can be seen on the page and on a panel", () => {
    for (const ground of GROUNDS) {
      const best = Math.max(ratio(tokens, "--fig-apparatus", ground), ratio(tokens, "--fig-edge", ground));
      expect(best, `${theme}: apparatus on ${ground}`).toBeGreaterThanOrEqual(GRAPHIC);
    }
  });

  it("the outline shows against the classical fill", () => {
    expect(ratio(tokens, "--fig-edge", "--fig-classical")).toBeGreaterThanOrEqual(GRAPHIC);
  });

  it("keeps hairlines visible and quieter than the axes", () => {
    for (const ground of GROUNDS) {
      expect(ratio(tokens, "--rule", ground), `${theme}: --rule on ${ground}`).toBeGreaterThanOrEqual(1.4);
      expect(ratio(tokens, "--rule", ground)).toBeLessThan(ratio(tokens, "--fig-ink", ground));
    }
  });

  it("keeps the second ink distinguishable from the first", () => {
    expect(ratio(tokens, "--ink", "--ink-2")).toBeGreaterThan(1.15);
  });
});

describe("the two dark blocks", () => {
  // One serves a reader who chose dark, the other a reader whose device is
  // dark. A value retuned in one only would pass every check above.
  it("are identical", () => {
    expect(DARK_SYSTEM).toEqual(DARK_CHOSEN);
  });

  it("override every color the light block defines", () => {
    expect(Object.keys(DARK_CHOSEN).sort()).toEqual(Object.keys(LIGHT).sort());
  });
});

describe("print colors", () => {
  it.each(["--ink", "--ink-2", "--fig-zero", "--fig-one"])("%s reads as text on paper", (text) => {
    for (const ground of GROUNDS) {
      expect(ratio(PRINT, text, ground)).toBeGreaterThanOrEqual(TEXT);
    }
  });
});

const SRC = path.resolve(import.meta.dirname, "../../..");

function sources(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== "__tests__") sources(full, out);
    } else if (/\.(tsx?|mdx|css)$/.test(entry.name)) out.push(full);
  }
  return out;
}

/** The ways green or yellow could end up coloring words. */
const PALE_TEXT: RegExp[] = [
  /(?<![-\w])text-fig-(?:apparatus|classical)(?![-\w])/,
  /(?<![-\w])color:\s*["'`]?var\(--fig-(?:apparatus|classical)\)/,
  /<(?:text|tspan)\b[^>]*(?:fill-fig-(?:apparatus|classical)|var\(--fig-(?:apparatus|classical)\))/,
];

describe("green and yellow", () => {
  it("never color text", () => {
    const offenders = sources(SRC).filter((file) => {
      const text = readFileSync(file, "utf8");
      return PALE_TEXT.some((pattern) => pattern.test(text));
    });
    expect(offenders.map((file) => path.relative(SRC, file))).toEqual([]);
  });

  it("would be caught (guards the guard)", () => {
    for (const sample of [
      'className="text-fig-classical"',
      "color: var(--fig-apparatus);",
      'style={{ color: "var(--fig-classical)" }}',
      '<text x={1} fill="var(--fig-apparatus)">',
    ]) {
      expect(PALE_TEXT.some((pattern) => pattern.test(sample)), sample).toBe(true);
    }
    expect(PALE_TEXT.some((pattern) => pattern.test('<rect fill="var(--fig-apparatus)" />'))).toBe(false);
  });
});
