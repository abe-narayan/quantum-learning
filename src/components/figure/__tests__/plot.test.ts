import { createElement as h, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { labelWidth, type Point } from "../marks";
import {
  Area,
  AreaLabel,
  AVERAGE_ROOM,
  Axes,
  Bars,
  contourLines,
  Curve,
  EnergyLevels,
  formatValue,
  plotFrame,
  StepPath,
} from "../plot";

const svg = (node: ReactNode) => renderToStaticMarkup(h("svg", null, node));
const attributes = (markup: string, tag: string, name: string) =>
  [...markup.matchAll(new RegExp(`<${tag} [^>]*?\\b${name}="([^"]*)"`, "g"))].map((m) => m[1]);

/* Every <text> with its words and the pixels they cover. A halo copy under a
   text is the same words, not more of them. */
const words = (markup: string) =>
  [...markup.replace(/<g aria-hidden="true"[^>]*>.*?<\/g>/g, "").matchAll(/<text ([^>]*)>(.*?)<\/text>/g)].map(([, attrs, inner]) => {
    const get = (name: string) => new RegExp(`(?:^| )${name}="([^"]*)"`).exec(attrs)?.[1];
    const text = inner.replace(/<[^>]*>/g, "");
    const x = Number(get("x"));
    const width = labelWidth(text);
    const anchor = get("text-anchor");
    const left = anchor === "end" ? x - width : anchor === "middle" ? x - width / 2 : x;
    return { text, x, y: Number(get("y")), left, right: left + width };
  });

function overlaps(markup: string) {
  const all = words(markup);
  return all.flatMap((a, i) =>
    all.slice(i + 1).flatMap((b) => (a.left < b.right && b.left < a.right && Math.abs(a.y - b.y) < 16 ? [`${a.text} / ${b.text}`] : [])),
  );
}

const signed = plotFrame({
  width: 400,
  height: 300,
  x: { name: "time, natural units", domain: [0, 4] },
  y: { name: "amplitude", domain: [-1, 1], ticks: [-1, 0, 1] },
});

/* The same box for bars. */
const bars = plotFrame({ width: 400, height: 300, x: { name: "outcome" }, y: signed.yAxis });

/* A phone-wide bar chart. */
const slots = plotFrame({
  width: 350,
  height: 276,
  x: { name: "basis state" },
  y: { name: "amplitude", domain: [-0.5, 1], ticks: [-0.5, 0, 0.5, 1] },
});

describe("plotFrame", () => {
  it("keeps the data area inside the box, with a rising y scale", () => {
    expect(signed.x(0)).toBe(signed.left);
    expect(signed.x(4)).toBe(signed.right);
    expect(signed.y(-1)).toBe(signed.bottom);
    expect(signed.y(1)).toBe(signed.top);
    expect(signed.left).toBeGreaterThan(20);
    expect(signed.bottom).toBeLessThan(300);
  });

  it("moves with its corner", () => {
    const moved = plotFrame({ width: 400, height: 300, at: [50, 70], x: signed.xAxis, y: signed.yAxis });
    expect([moved.left, moved.top]).toEqual([signed.left + 50, signed.top + 70]);
  });

  it("makes room for a wide tick label at the right end", () => {
    const wide = plotFrame({ width: 400, height: 300, x: { name: "shots", domain: [0, 10000], ticks: [0, 10000] }, y: signed.yAxis });
    expect(wide.x(10000) + labelWidth("10000") / 2).toBeLessThanOrEqual(400);
    expect(signed.right).toBe(400 - 14);
  });

  it("sets the data a gutter away from the y axis", () => {
    const walled = plotFrame({ width: 400, height: 300, x: { name: "x", domain: [0, 4], gutter: 18 }, y: signed.yAxis });
    expect(walled.left).toBe(signed.left + 18);
    const markup = svg(h(Axes, { plot: walled }));
    expect(attributes(markup, "line", "x1")[0]).toBe(String(signed.left));
    expect(attributes(markup, "line", "x1")).toContain(String(walled.left));
  });
});

describe("Axes", () => {
  const zeroLines = (markup: string) =>
    attributes(markup, "line", "y1").filter((y, i) => Number(y) === signed.y(0) && Number(attributes(markup, "line", "x2")[i]) === signed.right);

  it("names both axes and draws a zero line for signed data", () => {
    const markup = svg(h(Axes, { plot: signed }));
    expect(markup).toContain("time, natural units");
    expect(markup).toContain("amplitude");
    expect(zeroLines(markup)).toHaveLength(1);
  });

  it("can drop a repeated name", () => {
    expect(svg(h(Axes, { plot: signed, yName: false }))).not.toContain("amplitude");
  });

  it("sets π ticks in the math face, upright", () => {
    const plot = plotFrame({ width: 400, height: 300, x: { name: "x", domain: [0, Math.PI], unit: Math.PI }, y: signed.yAxis });
    const markup = svg(h(Axes, { plot }));
    expect(markup).toMatch(/<tspan style="font-family:var\(--serif\);font-size:18px">π<\/tspan>/);
    expect(markup).not.toContain("italic");
  });
});

describe("Curve and Area", () => {
  it("samples about one point per pixel", () => {
    const d = attributes(svg(h(Curve, { plot: signed, data: Math.sin })), "path", "d")[0];
    expect(d.split("L").length).toBeGreaterThanOrEqual(signed.right - signed.left);
  });

  it("cuts sampled data at the ends asked for, between samples", () => {
    const data: Point[] = [
      [0, 0],
      [4, 1],
    ];
    const d = attributes(svg(h(Curve, { plot: signed, data, from: 1, to: 3 })), "path", "d")[0];
    const y = (value: number) => Math.round(signed.y(value) * 100) / 100;
    expect(d).toBe(`M${signed.x(1)} ${y(0.25)}L${signed.x(3)} ${y(0.75)}`);
  });

  it("writes the share of the part it fills, with a halo", () => {
    const part = { plot: signed, data: () => 0.8, from: 0, to: 4, share: "50%", note: "here" };
    const markup = svg(h(Area, { ...part, strong: true }));
    expect(markup).toContain("var(--fig-fill-2)");
    expect(markup).toMatch(/50%<\/tspan> here/);
    expect(markup).toContain('paint-order="stroke"');
    const alone = svg(h(AreaLabel, part));
    expect(alone).toMatch(/50%<\/tspan> here/);
    expect(alone).not.toContain("<path");
  });
});

describe("StepPath", () => {
  it("draws walls straight up and leaves no lid on an infinite side", () => {
    const d = attributes(svg(h(StepPath, { plot: signed, edges: [0, 0, 4, 4], values: [Infinity, 0, Infinity] })), "path", "d")[0];
    const { x, y } = signed;
    expect(d).toBe(`M${x(0)} ${y(1)}M${x(0)} ${y(1)}V${y(0)}H${x(4)}V${y(1)}M${x(4)} ${y(1)}`);
  });

  it("draws a well below zero as apparatus", () => {
    const markup = svg(h(StepPath, { plot: signed, edges: [0, 1, 3, 4], values: [0, -0.5, 0], apparatus: true }));
    expect(attributes(markup, "rect", "y").map(Number)).toEqual([expect.closeTo(signed.y(0), 1)]);
    expect(Number(attributes(markup, "rect", "height")[0])).toBeCloseTo(signed.y(-0.5) - signed.y(0), 1);
  });
});

describe("formatValue", () => {
  it("uses a true minus sign and never prints minus zero", () => {
    expect(formatValue(-0.3, 2)).toBe("−0.30");
    expect(formatValue(-0.0001, 3)).toBe("0.000");
  });
});

describe("Bars", () => {
  const bits = (n: number) => Array.from({ length: 2 ** n }, (_, i) => i.toString(2).padStart(n, "0"));

  it("hangs negative outcome bars below zero, blue for 0 and red for 1", () => {
    const markup = svg(h(Bars, { plot: bars, values: [0.6, -0.8], kind: "outcome" }));
    expect(attributes(markup, "rect", "fill")).toEqual(["var(--fig-zero)", "var(--fig-one)"]);
    const [up, down] = attributes(markup, "rect", "y").map(Number);
    expect(up).toBeCloseTo(bars.y(0.6), 1);
    expect(down).toBeCloseTo(bars.y(0), 1);
    expect(words(markup).map((w) => w.text)).toEqual(["+0.60", "−0.80", "|0⟩", "|1⟩"]);
  });

  it("prints no plus on a probability axis, and no kets when asked", () => {
    const plot = plotFrame({ width: 350, height: 168, x: { name: "outcome" }, y: { name: "probability", domain: [0, 1] } });
    const markup = svg(h(Bars, { plot, values: [0.36, 0.64], kind: "outcome", keys: false }));
    expect(words(markup).map((w) => w.text)).toEqual(["0.36", "0.64"]);
    expect(markup).not.toContain("<circle");
  });

  it("draws register bars in ink and prints every value that fits", () => {
    const markup = svg(h(Bars, { plot: bars, values: [0.5, -0.5, 0.5, 0.5], kind: "register", labels: bits(2) }));
    expect(new Set(attributes(markup, "rect", "fill"))).toEqual(new Set(["var(--fig-ink)"]));
    expect(markup.match(/>0\.500</g)).toHaveLength(3);
  });

  it("staggers values that are wider than their slots, keeping every one", () => {
    const values = Array<number>(8).fill(-0.5);
    const markup = svg(h(Bars, { plot: bars, values, kind: "register", labels: bits(3) }));
    expect(markup.match(/>−0\.500</g)).toHaveLength(8);
    expect(overlaps(markup)).toEqual([]);
  });

  it("prints the marked value and the shared one when slots are narrower still", () => {
    const values = Array.from({ length: 16 }, (_, i) => (i === 5 ? 0.9 : -0.1));
    const markup = svg(h(Bars, { plot: slots, values, kind: "register", labels: bits(4), marked: 5 }));
    expect(markup.match(/>others −0\.100</g)).toHaveLength(1);
    expect(markup.match(/>0\.900</g)).toHaveLength(1);
    expect(overlaps(markup)).toEqual([]);
  });

  /* The QAOA mixer chart in a 320px window: two small bars and six equal ones. */
  it("names all eight strings and every value on a 280px plot", () => {
    const plot = plotFrame({ width: 280, height: 270, x: { name: "coloring" }, y: { name: "probability", domain: [0, 0.5], ticks: [0, 0.25, 0.5] } });
    const values = [0.031, 0.156, 0.156, 0.156, 0.156, 0.156, 0.156, 0.031];
    const markup = svg(h(Bars, { plot, values, kind: "register", labels: bits(3) }));
    const said = words(markup);
    expect(said.map((w) => w.text)).toEqual(expect.arrayContaining(bits(3)));
    expect(said.filter((w) => w.text === "0.031")).toHaveLength(2);
    expect(said.filter((w) => w.text === "others 0.156")).toHaveLength(1);
    expect(overlaps(markup)).toEqual([]);
    for (const w of said) expect(w.right).toBeLessThanOrEqual(280);
    // The second row of strings stays above the axis name.
    const axis = words(svg(h(Axes, { plot }))).find((w) => w.text === "coloring")!;
    expect(axis.y - Math.max(...said.map((w) => w.y))).toBeGreaterThanOrEqual(18);
    expect(axis.y).toBeLessThanOrEqual(270 - 4);
  });

  it("prints only the tallest of 16 different values on a phone, and nothing overlaps", () => {
    const values = Array.from({ length: 16 }, (_, i) => (i % 2 ? -1 : 1) * (0.11 + 0.02 * i));
    const markup = svg(h(Bars, { plot: slots, values, kind: "register", labels: bits(4) }));
    expect(words(markup).map((w) => w.text)).toEqual(["−0.410", "0000", "1111"]);
    expect(overlaps(markup)).toEqual([]);
  });

  it.each([0, 1, 14, 15])("keeps bit strings apart and off the y axis with %i marked", (marked) => {
    const values = Array.from({ length: 16 }, (_, i) => 0.01 * i);
    const markup = svg(h(Bars, { plot: slots, values, kind: "register", labels: bits(4), marked }));
    expect(words(markup).map((w) => w.text)).toContain(bits(4)[marked]);
    expect(overlaps(markup)).toEqual([]);
    for (const w of words(markup)) expect(w.left).toBeGreaterThanOrEqual(slots.left + 3.9);
  });

  it("draws the average line, in the ground colour and in phase inside the bars", () => {
    const plot = plotFrame({ width: 520, height: 280, x: slots.xAxis, y: slots.yAxis, right: AVERAGE_ROOM });
    const values = [0.354, -0.354, 0.354, 0.1];
    const markup = svg(h(Bars, { plot, values, kind: "register", labels: bits(2), average: 0.265 }));
    // Only the two bars that reach past the average on its side of zero.
    expect(attributes(markup, "line", "stroke")).toEqual(["var(--fig-ink)", ...Array(2).fill("var(--ground, var(--page))")]);
    const offsets = attributes(markup, "line", "stroke-dashoffset").map(Number);
    const starts = attributes(markup, "line", "x1").slice(1).map(Number);
    offsets.forEach((offset, i) => expect(offset).toBeCloseTo(starts[i] - plot.left, 1));
    expect(markup).toContain(">average<");
    expect(markup).toContain(">0.265<");
    for (const w of words(markup)) expect(w.right).toBeLessThanOrEqual(520);
  });

  it("refuses a frame or labels that would draw a wrong chart", () => {
    const bars = (props: object) => () => svg(h(Bars, { plot: slots, values: [0.5, 0.5], kind: "register", labels: ["0", "1"], ...props } as Parameters<typeof Bars>[0]));
    expect(bars({})).not.toThrow();
    expect(bars({ plot: signed })).toThrow(/slot x axis/);
    expect(bars({ labels: ["0"] })).toThrow(/1 labels for 2 values/);
    expect(bars({ average: 0.5 })).toThrow(/AVERAGE_ROOM/);
  });
});

describe("EnergyLevels", () => {
  const plot = plotFrame({
    width: 350,
    height: 340,
    x: { name: "x", domain: [0, 1] },
    y: { name: "energy", domain: [-1, 9] },
  });
  const render = (levels: { energy: number; label: string }[]) => svg(h(EnergyLevels, { plot, levels, from: 0, to: 1 }));

  it("writes a name above the line when the box has no room past its end", () => {
    const [name] = words(render([{ energy: 2, label: "n = 4" }]));
    expect(name.right).toBeLessThan(plot.right);
    expect(name.y).toBeLessThan(plot.y(2));
  });

  it("merges equal energies and leaves out a name too close to the last", () => {
    const markup = render([
      { energy: 5, label: "n = 3" },
      { energy: 2, label: "n = 1" },
      { energy: 2, label: "n = 2" },
      { energy: 5.2, label: "n = 4" },
    ]);
    expect(attributes(markup, "line", "y1")).toHaveLength(3);
    expect(words(markup).map((w) => w.text)).toEqual(["n = 1, 2", "n = 3"]);
  });
});

describe("contourLines", () => {
  // x² + y² on a grid from −2 to 2.
  const n = 81;
  const at = (i: number) => -2 + (4 * i) / (n - 1);
  const bowl = Array.from({ length: n }, (_, j) => Array.from({ length: n }, (_, i) => at(i) ** 2 + at(j) ** 2));

  it("closes a circle at the right radius", () => {
    const lines = contourLines(bowl, 1);
    expect(lines).toHaveLength(1);
    const [line] = lines;
    expect(line[0]).toEqual(line[line.length - 1]);
    for (const [i, j] of line) expect(Math.hypot(at(i), at(j))).toBeCloseTo(1, 3);
  });

  it("splits into open arcs where the frame cuts the line", () => {
    const lines = contourLines(bowl, 5);
    expect(lines).toHaveLength(4);
    for (const line of lines) expect(line[0]).not.toEqual(line[line.length - 1]);
  });

  it("draws nothing for a flat surface sitting on the level", () => {
    const flat = Array.from({ length: 4 }, () => [2.5, 2.5 + 4e-16, 2.5 - 4e-16, 2.5]);
    expect(contourLines(flat, 2.5)).toEqual([]);
  });
});
