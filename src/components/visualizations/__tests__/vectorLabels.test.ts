/**
 * A vector's label must sit nearer its own arrow than any other, at every
 * position of the sweeps lessons build, or the reader takes one vector for
 * another. The sweeps here repeat the geometry of those lessons.
 */
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { boundsOf, PlaneCanvas, type PlaneOptions, type PlaneVector } from "../VectorDiagram";

const RANK = { drop: 0, reference: 1, part: 2, main: 3 };
const rad = (deg: number) => (deg * Math.PI) / 180;
const polar = (r: number, deg: number) => ({ x: r * Math.cos(rad(deg)), y: r * Math.sin(rad(deg)) });
const image = ([a, b, c, d]: number[], { x, y }: { x: number; y: number }) => ({ x: a * x + b * y, y: c * x + d * y });

type Sweep = PlaneOptions & { name: string; drag: string; frames: PlaneVector[][] };

const sweeps: Sweep[] = [
  {
    name: "eigenvectors by eye",
    axes: { x: "x", y: "y" },
    unitCircle: true,
    drag: "u",
    frames: Array.from({ length: 24 }, (_, i) => {
      const u = polar(1, i * 15);
      return [
        { label: "u", ...u, role: "part", length: true },
        { label: "Au", ...image([2, 1, 1, 2], u), length: true },
      ];
    }),
  },
  {
    name: "projection of u on v",
    axes: { x: "x", y: "y" },
    drag: "u",
    frames: Array.from({ length: 36 }, (_, i) => {
      const u = polar(Math.sqrt(10), (Math.atan2(1, 3) * 180) / Math.PI + i * 10);
      const c = (u.x + 2 * u.y) / 5;
      const cv = { x: c, y: 2 * c };
      return [
        { label: "v", x: 1, y: 2, role: "reference" },
        { label: "u", ...u, length: true },
        { label: "cv", ...cv, role: "part", length: true },
        { label: "w", ...u, from: cv, role: "part", length: true },
      ];
    }),
  },
  {
    name: "quarter turn",
    axes: { x: "Re", y: "Im" },
    perpendicular: [
      ["z", "iz"],
      ["iz", "i²z = −z"],
    ],
    drag: "z",
    frames: Array.from({ length: 24 }, (_, i) => {
      const z = polar(Math.sqrt(5), (Math.atan2(1, 2) * 180) / Math.PI + i * 15);
      return [
        { label: "z", ...z, role: "part" },
        { label: "iz", x: -z.y, y: z.x },
        { label: "i²z = −z", x: -z.x, y: -z.y, role: "reference" },
      ];
    }),
  },
  ...[
    { name: "Hadamard image", to: "Hu", matrix: [1, 1, 1, -1].map((v) => v * Math.SQRT1_2) },
    { name: "stretched image", to: "Du", matrix: [2, 0, 0, 1] },
  ].map(
    ({ name, to, matrix }): Sweep => ({
      name,
      axes: { x: "x", y: "y" },
      unitCircle: true,
      drag: "u",
      frames: Array.from({ length: 36 }, (_, i) => {
        const u = polar(1, i * 10);
        return [
          { label: "u", ...u, role: "part", length: true },
          { label: to, ...image(matrix, u), length: true },
        ];
      }),
    }),
  ),
  {
    name: "Grover rotation",
    axes: { x: "|α⟩", y: "|β⟩" },
    unitCircle: true,
    drag: "",
    frames: Array.from({ length: 13 }, (_, k) => {
      const theta = (Math.asin(1 / 4) * 180) / Math.PI;
      return [
        { label: "|s⟩", ...polar(1, theta), role: "reference", arc: "θ" },
        { label: `k = ${k}`, ...polar(1, (2 * k + 1) * theta), arc: k > 0 && (2 * k + 1) * theta < 360 ? "(2k+1)θ" : undefined },
      ];
    }),
  },
];

const attribute = (tag: string, name: string) => new RegExp(` ${name}="([^"]*)"`).exec(tag)?.[1];

type P = [number, number];
function distance([px, py]: P, [ax, ay]: P, [bx, by]: P) {
  const dx = bx - ax;
  const dy = by - ay;
  const t = Math.min(1, Math.max(0, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}

/** The labels of one drawing that sit nearer another arrow than their own. */
function misread(svg: string, vectors: PlaneVector[]) {
  const sorted = [...vectors].sort((a, b) => RANK[a.role ?? "main"] - RANK[b.role ?? "main"]);
  const shafts = [...svg.matchAll(/<line [^>]*stroke-width="(?:2\.25|1\.75)"[^>]*>/g)].map(([tag], i) => {
    const tail: P = [Number(attribute(tag, "x1")), Number(attribute(tag, "y1"))];
    const base: P = [Number(attribute(tag, "x2")), Number(attribute(tag, "y2"))];
    const long = Math.hypot(base[0] - tail[0], base[1] - tail[1]);
    // The line stops at the back of its head, 11 short of the tip.
    const tip: P = long > 3 ? [base[0] + ((base[0] - tail[0]) / long) * 11, base[1] + ((base[1] - tail[1]) / long) * 11] : base;
    return { label: sorted[i].label, tail, tip, long };
  });
  expect(shafts).toHaveLength(sorted.length);

  const texts = [...svg.matchAll(/<text [^>]*>.*?<\/text>/g)].map(([tag]) => ({
    text: tag.replace(/<[^>]*>/g, ""),
    at: [Number(attribute(tag, "x")), Number(attribute(tag, "y")) - 6] as P,
  }));
  const wrong: string[] = [];
  // The name of an angle must not be struck through.
  for (const arc of sorted.flatMap((v) => v.arc ?? [])) {
    const label = texts.find((t) => t.text === arc);
    if (label && shafts.some((s) => distance(label.at, s.tail, s.tip) < 9)) wrong.push(`${arc} is on an arrow`);
  }
  for (const own of shafts) {
    if (own.long <= 6) continue;
    const label = texts.find((t) => t.text === own.label.replace(/_/g, ""));
    if (!label) {
      wrong.push(`${own.label}: no label`);
      continue;
    }
    const mine = distance(label.at, own.tail, own.tip);
    for (const other of shafts) {
      if (other === own || other.long <= 6) continue;
      const theirs = distance(label.at, other.tail, other.tip);
      // Arrows lying on one another cannot be told apart by distance.
      const lies = (p: P) => distance(p, own.tail, own.tip) < 4;
      if (theirs < mine - 1 && !(lies(other.tail) && lies(other.tip))) {
        const overlaps = distance(own.tip, other.tail, other.tip) < 4 && distance(own.tail, other.tail, other.tip) < 4;
        if (!overlaps) wrong.push(`${own.label} is ${mine.toFixed(0)} from itself and ${theirs.toFixed(0)} from ${other.label}`);
      }
    }
  }
  return wrong;
}

describe("vector labels", () => {
  it.each(sweeps)("name their own arrow: $name", ({ name, frames, drag, ...plane }) => {
    const bounds = boundsOf(frames.flat(), plane.unitCircle);
    const wrong: string[] = [];
    frames.forEach((vectors, index) => {
      const turn = drag
        ? { of: drag, index, count: frames.length, text: "", onAngle: () => {}, onIndex: () => {} }
        : undefined;
      const html = renderToStaticMarkup(
        createElement(PlaneCanvas, { ...plane, vectors, ariaLabel: name, bounds, turn, widths: [350, 568] }),
      );
      const drawings = html.split("<svg").slice(1);
      expect(drawings.length).toBeGreaterThan(1);
      for (const svg of drawings) {
        const width = attribute(svg.slice(0, svg.indexOf(">") + 1), "width");
        wrong.push(...misread(svg, vectors).map((w) => `frame ${index} at ${width}: ${w}`));
      }
    });
    expect(wrong).toEqual([]);
  });
});
