import { describe, expect, it } from "vitest";
import { contrastRatio, hexToRgb, srcOver, type Rgb, type Rgba } from "./color";
import { readGlobalsCss, tokensIn } from "./cssTokens";

/**
 * Text over a translucent layer. The page has two: the fill under a
 * probability curve and the darker part being pointed at, where percentages
 * are written. Everything else text sits on is flat (contrast.test.ts).
 */

const CSS = readGlobalsCss();

const THEMES: Array<[string, Record<string, string>]> = [
  ["light", tokensIn(CSS, ":root {")],
  ["dark", tokensIn(CSS, ':root[data-theme="dark"] {')],
];

/** `rgb(r g b / a)`, the only form the fill tokens use. */
function parseRgb(value: string): Rgba {
  const match = value.match(/^rgb\((\d+) (\d+) (\d+) \/ ([\d.]+)\)$/);
  if (!match) throw new Error(`not an rgb() with alpha: ${value}`);
  const [, r, g, b, a] = match;
  return [Number(r) / 255, Number(g) / 255, Number(b) / 255, Number(a)];
}

describe.each(THEMES)("text on a curve fill, %s", (theme, tokens) => {
  const fills = ["--fig-fill", "--fig-fill-2"];
  const grounds = ["--page", "--panel"];
  const under = (fill: string, ground: string): Rgb => srcOver(parseRgb(tokens[fill]), hexToRgb(tokens[ground]));

  it.each(fills.flatMap((fill) => grounds.map((ground) => [fill, ground])))(
    "ink reads on %s over %s",
    (fill, ground) => {
      expect(contrastRatio(hexToRgb(tokens["--ink"]), under(fill, ground)), theme).toBeGreaterThanOrEqual(4.5);
    },
  );

  it("keeps the pointed-at part visibly darker than the rest", () => {
    for (const ground of grounds) {
      const paper = hexToRgb(tokens[ground]);
      expect(contrastRatio(under("--fig-fill-2", ground), paper)).toBeGreaterThan(
        contrastRatio(under("--fig-fill", ground), paper),
      );
    }
  });
});

describe("the ground under text is flat", () => {
  // The contrast figures assume it.
  it("paints the page with its token alone", () => {
    const body = CSS.match(/\bbody\s*\{[^}]*\}/)?.[0];
    expect(body).toContain("background: var(--page);");
  });

  it("blends colors in no gradient", () => {
    // Every gradient in the sheet draws a flat shape: two identical stops (the
    // covers of a scrolling equation), two stops at one position (its
    // arrowheads, in a strip under the equation) or the slider's filled track.
    // No text sits on the arrowheads or the track.
    const stops = [...CSS.matchAll(/gradient\(((?:[^()]|\((?:[^()]|\([^()]*\))*\))*)\)/g)].map((m) => m[1]);
    expect(stops).toHaveLength(CSS.match(/gradient\(/g)!.length);
    expect(CSS).toContain("--head: var(--ink) 50%, transparent 50%;");
    const blends = stops.filter((args) => {
      const half = args.slice(0, (args.length - 2) / 2);
      return args !== `${half}, ${half}` && !/^to [a-z ]+, var\(--head\)$/.test(args);
    });
    expect(blends).toHaveLength(1);
    expect(blends[0]).toContain("var(--p, 50%)");
  });
});
