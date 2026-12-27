import { createElement, type ComponentType, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { labelWidth } from "@/components/figure/marks";
import { AmplitudeGrid } from "../AmplitudeGrid";
import { CHSHAxes } from "../CHSHAxes";
import { DeterminantGrid } from "../DeterminantGrid";
import { EntropyDisc } from "../EntropyDisc";
import { HadamardPathSum } from "../HadamardPathSum";
import { MeasureScales } from "../MeasureScales";
import { SameReducedStateFigure } from "../SameReducedStateFigure";

/*
 * The 280px case of the figure legibility rule. A FigureCanvas figure is drawn
 * at the measured width, down to 280 (a 320px screen, or 400% zoom), and type
 * does not shrink with it. So at that width no words may leave the drawing or
 * print over other words. Widths of words are estimates, hence the slack.
 */

const WIDTH = 280;

vi.mock("@/components/figure/FigureCanvas", () => ({
  FigureCanvas: ({ draw }: { draw: (frame: object) => { content: ReactNode } }) =>
    createElement("svg", null, draw({ width: WIDTH, narrow: true, id: "t" }).content),
}));

type Words = { text: string; left: number; right: number; y: number };

function wordsIn(html: string): Words[] {
  // The halo copy under a label, and the one label set on its side.
  const flat = html
    .replace(/<g aria-hidden="true"><text[\s\S]*?<\/text><\/g>/g, "")
    .replace(/<g transform="translate\(([\d.]+) [\d.]+\) rotate\(-90\)">[\s\S]*?<\/g>/g, (_, x: string) => {
      // Set on its side, the letters reach left of the baseline.
      expect(Number(x)).toBeGreaterThanOrEqual(14);
      return "";
    });
  return [...flat.matchAll(/<text ([^>]*)>([\s\S]*?)<\/text>/g)].map(([, attributes, inner]) => {
    const attribute = (name: string) => new RegExp(`(?:^| )${name}="([^"]*)"`).exec(attributes)?.[1];
    const text = inner.replace(/<[^>]*>/g, "");
    const width = labelWidth(text) * 0.9;
    const anchor = attribute("text-anchor") ?? "start";
    const left = Number(attribute("x")) - (anchor === "end" ? width : anchor === "middle" ? width / 2 : 0);
    return { text, left, right: left + width, y: Number(attribute("y")) };
  });
}

function faults(element: ReturnType<typeof createElement>) {
  const words = wordsIn(renderToStaticMarkup(element));
  expect(words.length).toBeGreaterThan(3);
  return [
    ...words.filter((w) => w.left < -1 || w.right > WIDTH + 1).map((w) => `outside: ${w.text}`),
    ...words.flatMap((a, i) =>
      words
        .slice(i + 1)
        .filter((b) => Math.abs(a.y - b.y) < 14 && Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2)
        .map((b) => `collision: ${a.text} / ${b.text}`),
    ),
  ];
}

/* The data of the two figures that take it from their lesson. */
const bell = [
  { value: 0.9165, text: "0.917" },
  { value: 0.881, text: "0.881" },
];
const scales = [
  { name: "Concurrence C", domain: [0, 1], ends: ["0, product state", "1, Bell state"], marks: [bell[0]] },
  { name: "Entanglement entropy, in bits", domain: [0, 1], ends: ["0, product state", "1, Bell state"], marks: [bell[1]] },
  {
    name: "CHSH value S",
    domain: [2, 2 * Math.SQRT2],
    ends: ["2, classical bound", "2√2 ≈ 2.828, quantum limit"],
    marks: [
      { value: 2.0623, text: "2.06 standard angles" },
      { value: 2.2, text: "2.20 best in X–Z", below: true },
      { value: 2.7129, text: "2.71 best axes" },
    ],
  },
] as const;

const grid = {
  rows: [{ name: "11: Z then X", amplitudes: [0, -Math.SQRT1_2, Math.SQRT1_2, 0] }],
  columns: ["00", "01", "10", "11"],
  rowName: "bits: gate",
  columnName: "amplitude on each basis state",
  values: true,
  label: "A grid",
};

describe("figures drawn 280px wide", () => {
  it.each<[string, ComponentType<object>, object?]>([
    ["DeterminantGrid", DeterminantGrid],
    ["EntropyDisc", EntropyDisc],
    ["CHSHAxes", CHSHAxes],
    ["HadamardPathSum", HadamardPathSum],
    ["SameReducedStateFigure", SameReducedStateFigure],
    ["MeasureScales", MeasureScales as ComponentType<object>, { scales, ariaLabel: "Scales", caption: "Scales" }],
    ["AmplitudeGrid", AmplitudeGrid as ComponentType<object>, grid],
  ])("%s keeps its words inside and apart", (_, figure, props) => {
    expect(faults(createElement(figure, props))).toEqual([]);
  });
});
