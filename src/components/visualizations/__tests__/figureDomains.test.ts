/* Components are constructed with `createElement` rather than written as JSX for the
   reason `src/components/mdx/__tests__/Term.test.ts` documents: vitest's `include` is
   `src/**\/*.test.ts`, and `.ts` files are not parsed for JSX. */
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ParametricCurve, type CurveSeries } from "@/components/visualizations/ParametricCurve";
import { PotentialDiagram } from "@/components/visualizations/PotentialDiagram";

/**
 * ============================================================
 * A figure's axis comes from its data, never from its annotations
 * ============================================================
 * `crosstalk.mdx` shipped a fidelity curve covering 0.98446 to 1 drawn
 * against a [0, 1] axis, because the "current ε" marker beside it was
 * authored as a full-height y = 0..1 bar and `ParametricCurve` derived its
 * domain from *every* series. The curve the caption told the reader to
 * "watch fall away" occupied 2.3 of this plot's 148 viewBox units — about
 * 1.2 CSS pixels at a 320px viewport — and was a flat line on the top edge.
 *
 * That lesson was patched by shrinking its marker. These tests hold the
 * component-level fix instead: a series with `role: "marker"` has no say in
 * either axis, so the same authoring mistake cannot produce the same figure.
 */

/** Several widths are rendered; this reads the 350 px phone drawing. */
const firstDrawing = (markup: string) => markup.split("</svg>").find((sheet) => sheet.includes('width="350"'))!;

/** Every y coordinate of the nth data curve, in pixels. */
function pathYs(markup: string, nth = 0): number[] {
  const paths = [...firstDrawing(markup).matchAll(/<path d="([^"]+)"[^>]*stroke-width="2.25"/g)].map((m) => m[1]);
  const d = paths[nth];
  if (!d) throw new Error(`no curve at index ${nth} in markup`);
  return [...d.matchAll(/[ML][-\d.]+ ([-\d.]+)/g)].map((m) => Number(m[1]));
}

/** Top and bottom of the plot, read off the y axis line (the first one drawn). */
function plotEdges(markup: string): [number, number] {
  const axis = /<line x1="[-\d.]+" y1="([-\d.]+)" x2="[-\d.]+" y2="([-\d.]+)"/.exec(markup)!;
  return [Number(axis[1]), Number(axis[2])];
}

const spanOf = (ys: number[]) => Math.max(...ys) - Math.min(...ys);

const NARROW_CURVE: CurveSeries = {
  label: "F(ε)",
  // The real crosstalk shape: cos²(ε/2) sampled over ε ∈ [0, 0.25].
  points: Array.from({ length: 50 }, (_, i) => {
    const x = (i / 49) * 0.25;
    return { x, y: Math.cos(x / 2) ** 2 };
  }),
};

const FULL_HEIGHT_LINE: CurveSeries = {
  label: "current ε",
  points: [
    { x: 0.1, y: 0 },
    { x: 0.1, y: 1 },
  ],
};
const MARKER: CurveSeries = { ...FULL_HEIGHT_LINE, role: "marker" };

function render(series: CurveSeries[]) {
  return renderToStaticMarkup(
    createElement(ParametricCurve, {
      frames: [{ paramLabel: "ε = 0.10", series }],
      xAxisLabel: "leak angle ε (rad)",
      yAxisLabel: "fidelity F",
      ariaLabel: "test figure",
    })
  );
}

describe("ParametricCurve y-domain", () => {
  it("is flattened by a full-height line that is ordinary data", () => {
    // The bug, reproduced, so that the test below is testing something real.
    const markup = render([NARROW_CURVE, FULL_HEIGHT_LINE]);
    const [top, bottom] = plotEdges(markup);
    expect(spanOf(pathYs(markup))).toBeLessThan((bottom - top) * 0.05);
  });

  it("gives the curve the axis when the line is a marker", () => {
    const markup = render([NARROW_CURVE, MARKER]);
    const [top, bottom] = plotEdges(markup);
    // The axis is widened to round values, so the curve need not touch both ends.
    expect(spanOf(pathYs(markup))).toBeGreaterThan((bottom - top) * 0.7);
  });

  it("draws the marker from the floor of the plot to its ceiling", () => {
    const markup = render([NARROW_CURVE, MARKER]);
    const [top, bottom] = plotEdges(markup);
    const lines = [...firstDrawing(markup).matchAll(/<line x1="([-\d.]+)" y1="([-\d.]+)" x2="([-\d.]+)" y2="([-\d.]+)"/g)];
    const upright = lines.filter(([, x1, y1, x2, y2]) => x1 === x2 && Number(y1) === top && Number(y2) === bottom);
    // The y axis and the marker.
    expect(upright).toHaveLength(2);
  });

  it("still renders when there is nothing but a marker, rather than producing a NaN axis", () => {
    expect(render([MARKER])).not.toMatch(/NaN/);
  });
});

describe("ParametricCurve point mode", () => {
  const measured: CurveSeries = { label: "measured at λ=1", mode: "points", points: [{ x: 0.05, y: 0.987 }] };
  const measured2: CurveSeries = { label: "measured at λ=3", mode: "points", points: [{ x: 0.2, y: 0.998 }] };

  it("draws discrete marks and no connecting stroke", () => {
    const drawing = firstDrawing(render([NARROW_CURVE, measured]));
    // One <path> only: the line series. The point series contributes a mark.
    expect([...drawing.matchAll(/<path d="/g)]).toHaveLength(1);
    expect([...drawing.matchAll(/<circle/g)]).toHaveLength(1);
  });

  it("distinguishes two point series by shape, not only by colour: discs, then rings", () => {
    const drawing = firstDrawing(render([measured, measured2]));
    const fills = [...drawing.matchAll(/<g fill="([^"]+)"[^>]*><circle/g)].map((m) => m[1]);
    expect(fills).toHaveLength(2);
    expect(fills[0]).toBe("var(--fig-ink)");
    // A ring is filled with whatever the plot sits on.
    expect(fills[1]).not.toBe("var(--fig-ink)");
  });

  it("names each point series beside its mark", () => {
    const drawing = firstDrawing(render([measured, measured2]));
    expect(drawing).toContain("measured at ");
    expect(drawing).toContain(">λ</tspan>");
  });
});

describe("PotentialDiagram energy ladders", () => {
  const xValues = Array.from({ length: 60 }, (_, i) => -3 + (i / 59) * 6);
  const potential = xValues.map((x) => (Math.abs(x) < 1 ? 0 : 10));

  /** The server draws a phone sheet and a wide one. */
  function sheets(energies: Record<string, unknown>): string[] {
    const markup = renderToStaticMarkup(
      createElement(PotentialDiagram, {
        xValues,
        potential,
        xName: "position x, natural units",
        yName: "energy, natural units",
        ariaLabel: "test figure",
        ...energies,
      })
    );
    // Each drawing is an image; the clip boxes nested inside one are not.
    const found = markup.split(/(?=<svg[^>]*\srole="img")/).slice(1);
    expect(found).toHaveLength(2);
    return found;
  }

  function dashedYs(sheet: string): number[] {
    return [...sheet.matchAll(/<line[^>]*stroke-dasharray="6 4"[^>]*>/g)].map((m) => Number(/y1="([-\d.]+)"/.exec(m[0])![1]));
  }

  function levelLabels(sheet: string) {
    return [...sheet.matchAll(/<text x="([-\d.]+)" y="([-\d.]+)"[^>]*>(.*?)<\/text>/g)]
      .map((m) => ({ x: Number(m[1]), y: Number(m[2]), text: m[3].replace(/<[^>]+>/g, "") }))
      .filter((label) => label.text.startsWith("E"));
  }

  it("draws one dashed line for a single level, named with its value", () => {
    for (const sheet of sheets({ energyLine: 3 })) {
      expect(dashedYs(sheet)).toHaveLength(1);
      expect(levelLabels(sheet).map((l) => l.text)).toEqual(["E = 3.00"]);
    }
  });

  it("draws N levels in one figure, each numbered and given its value", () => {
    for (const sheet of sheets({ energyLines: [8, 1, 4] })) {
      const ys = dashedYs(sheet);
      expect(ys).toHaveLength(3);
      expect(levelLabels(sheet).map((l) => l.text)).toEqual(["E1 = 1.00", "E2 = 4.00", "E3 = 8.00"]);
      // Ascending energy is ascending on the page, i.e. descending in y.
      expect(ys).toEqual([...ys].sort((a, b) => b - a));
    }
  });

  it("labels a dense ladder without stacking labels on top of each other", () => {
    for (const sheet of sheets({ energyLines: [7.0, 7.6, 8.2, 8.8, 9.4] })) {
      const ys = levelLabels(sheet)
        .map((l) => l.y)
        .sort((a, b) => a - b);
      expect(ys).toHaveLength(5);
      for (let i = 1; i < ys.length; i++) expect(ys[i] - ys[i - 1]).toBeGreaterThanOrEqual(21.99);
    }
  });

  it("accepts explicit labels for a ladder whose rungs are not eigenvalues", () => {
    for (const sheet of sheets({ energyLines: [{ value: 2, label: "E_F" }, 6] })) {
      expect(levelLabels(sheet).map((l) => l.text)).toEqual(["EF", "E2 = 6.00"]);
    }
  });

  it("scales the plot to include the levels", () => {
    // A level above the potential must not be drawn outside the plot rect.
    for (const sheet of sheets({ energyLines: [40, 80] })) {
      const height = Number(/ height="([\d.]+)"/.exec(sheet)![1]);
      const ys = dashedYs(sheet);
      expect(ys).toHaveLength(2);
      for (const y of ys) {
        expect(y).toBeGreaterThanOrEqual(34);
        expect(y).toBeLessThanOrEqual(height - 52);
      }
    }
  });
});
