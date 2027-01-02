"use client";

import { useState } from "react";
import { Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";
import { formatPower } from "@/components/figure/scale";

/**
 * The best Clifford+T approximations to R_z(θ = 1) up to a global phase, found
 * by trying every sequence with at most 15 T gates (Matsumoto-Amano normal
 * form). Each entry is the T-count at which the best error first improves, and
 * the sequence as a matrix product, so the circuit runs right to left.
 */
const BEST: readonly (readonly [tCount: number, word: string])[] = [
  [0, "S"],
  [1, "T"],
  [8, "HTHTHTHTSHTSHTHTHTHSSS"],
  [9, "HTHTHTSHTSHTHTSHTHTHTSSH"],
  [10, "THTHTHTHTHTHTSHTSHTHTHSHSS"],
  [11, "THTSHTHTHTHTHTSHTHTSHTSHTHSH"],
  [14, "HTSHTHTHTHTSHTHTHTHTSHTHTHTHTSHTS"],
];
const ANGLE = 1;

type C = readonly [number, number];
type M = readonly [C, C, C, C];
const mul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const add = (a: C, b: C): C => [a[0] + b[0], a[1] + b[1]];
const product = (a: M, b: M): M => [
  add(mul(a[0], b[0]), mul(a[1], b[2])),
  add(mul(a[0], b[1]), mul(a[1], b[3])),
  add(mul(a[2], b[0]), mul(a[3], b[2])),
  add(mul(a[2], b[1]), mul(a[3], b[3])),
];
const h = Math.SQRT1_2;
const GATES: Record<string, M> = {
  H: [[h, 0], [h, 0], [h, 0], [-h, 0]],
  S: [[1, 0], [0, 0], [0, 0], [0, 1]],
  T: [[1, 0], [0, 0], [0, 0], [h, h]],
};

/* Operator-norm distance to R_z(θ), smallest over a global phase. */
function error(word: string) {
  const u = [...word].reduce<M>((m, g) => product(m, GATES[g]), [[1, 0], [0, 0], [0, 0], [1, 0]]);
  const trace = add(u[0], mul([Math.cos(ANGLE), -Math.sin(ANGLE)], u[3]));
  return Math.sqrt(Math.max(0, 2 - Math.hypot(...trace)));
}

const BOX = 28;
const GAP = 4;
const LONGEST = Math.max(...BEST.map(([, word]) => word.length));

function draw(gates: string[], { width }: Frame) {
  const perRow = Math.max(4, Math.floor((width - 16) / (BOX + GAP)));
  const rows = Math.ceil(gates.length / perRow);
  const rowHeight = BOX + 20;
  return {
    // Room for the longest sequence, so that the slider below does not move.
    height: Math.ceil(LONGEST / perRow) * rowHeight + 2,
    content: (
      <>
        {Array.from({ length: rows }, (_, r) => {
          const slice = gates.slice(r * perRow, (r + 1) * perRow);
          const y = r * rowHeight + BOX / 2 + 2;
          return (
            <g key={r}>
              <line x1={0} y1={y} x2={slice.length * (BOX + GAP) + 12} y2={y} stroke={COLOR.ink} strokeWidth={STROKE.line} />
              {slice.map((gate, i) => {
                const x = 8 + i * (BOX + GAP);
                return (
                  <g key={i}>
                    <rect
                      x={x}
                      y={y - BOX / 2}
                      width={BOX}
                      height={BOX}
                      fill={gate === "T" ? COLOR.ink : COLOR.ground}
                      stroke={COLOR.ink}
                      strokeWidth={STROKE.outline}
                    />
                    <Label x={x + BOX / 2} y={y + 6} anchor="middle" color={gate === "T" ? COLOR.panel : undefined}>
                      {gate}
                    </Label>
                  </g>
                );
              })}
            </g>
          );
        })}
      </>
    ),
  };
}

export function SynthesisSequence() {
  const [budget, setBudget] = useState(14);
  const [tCount, word] = BEST.filter(([t]) => t <= budget).at(-1)!;
  // Time runs left to right, the reverse of the matrix product.
  const gates = [...word].reverse();
  const miss = formatPower(error(word), 2);

  return (
    <Figure
      panel
      className="not-prose"
      caption={
        <>
          The best sequence of <var>H</var>, <var>S</var> and <var>T</var> for <var>R</var>
          <sub>z</sub>(1) within a T budget, time running left to right, found by trying every sequence up to 15 T gates.
          T gates are filled. The error is the operator-norm distance, ignoring a global phase. Where a larger budget
          finds nothing better, the shorter sequence stays.
        </>
      }
    >
      <FigureCanvas
        label={`A one-wire circuit for Rz of 1 radian, read left to right: ${gates.join(" ")}. It has ${tCount} T ${tCount === 1 ? "gate" : "gates"} and an error of ${miss}.`}
        widths={[310, 900]}
        draw={(frame) => draw(gates, frame)}
      />
      <Slider
        label="T gates allowed"
        value={budget}
        min={0}
        max={15}
        step={1}
        onChange={setBudget}
        className="mt-2 max-w-md"
      />
      <p className="mt-2 font-sans text-t2" aria-live="polite">
        {tCount} T {tCount === 1 ? "gate" : "gates"}, {gates.length} {gates.length === 1 ? "gate" : "gates"} in all, error <span className="font-semibold">{miss}</span>
      </p>
    </Figure>
  );
}
