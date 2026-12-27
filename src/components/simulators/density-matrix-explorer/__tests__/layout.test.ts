import { describe, expect, it } from "vitest";
import {
  boxAt,
  covers,
  discRadius,
  ketsOf,
  LABEL_HEIGHT,
  layoutFor,
  overlaps,
  placeLabels,
  type Box,
  type Layout,
  type Placed,
} from "../layout";
import { rim } from "../model";

/* The phone, a narrow phone, the lesson column and the full page. */
const LAYOUTS = [layoutFor(286, 260), layoutFor(350, 298), layoutFor(684, 530), layoutFor(948, 530)];

const state = ({ cx, cy, R }: Layout, degrees: number, weight: number): Placed => {
  const [x, z] = rim(degrees);
  return { at: [cx + x * R, cy - z * R], reach: Math.max(discRadius(weight), 19), width: 72 };
};

/** Every label clear of the other labels, the discs, the named states and the edges. */
function clashes(layout: Layout, states: Placed[]) {
  const boxes = placeLabels(states, layout, []).map((at, i) => boxAt(at, states[i].width, LABEL_HEIGHT));
  const others: Box[] = ketsOf(layout).map((ket) => ket.box);
  return boxes.filter(
    (box, i) =>
      boxes.some((other, j) => j < i && overlaps(box, other)) ||
      others.some((other) => overlaps(box, other)) ||
      states.some((s) => covers(s.at, s.reach, box)) ||
      box[0] < 0 ||
      box[1] < 0 ||
      box[2] > layout.width ||
      box[3] > layout.height,
  ).length;
}

describe("state labels", () => {
  it("stay apart for every pair of states in steps of 5 degrees", () => {
    const bad: string[] = [];
    for (const layout of LAYOUTS) {
      for (let a = 0; a < 360; a += 5) {
        for (let b = 0; b < 360; b += 5) {
          if (clashes(layout, [state(layout, a, 0.5), state(layout, b, 0.5)])) bad.push(`${layout.width}: ${a}, ${b}`);
        }
      }
    }
    expect(bad).toEqual([]);
  });

  it("stay apart with two recipes of two states each", () => {
    const bad: string[] = [];
    for (const layout of LAYOUTS) {
      for (let start = 0; start < 360; start += 5) {
        const states = [0, 180, start, 360 - start].map((degrees) => state(layout, degrees % 360, 0.5));
        if (clashes(layout, states)) bad.push(`${layout.width}: ${start}`);
      }
    }
    expect(bad).toEqual([]);
  });
});
