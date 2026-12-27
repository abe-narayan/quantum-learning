"use client";

/*
 * H on qubit 0, then CNOT(0,1), with each column's 4×4 matrix under it and the
 * product written below. The arrows cross: the first column is the right-hand
 * factor.
 */

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, Label, Tex } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

/* H⊗I without its factor 1/√2, and CNOT with control on qubit 0. */
const H_I = [
  [1, 0, 1, 0],
  [0, 1, 0, 1],
  [1, 0, -1, 0],
  [0, 1, 0, -1],
];
const CNOT = [
  [1, 0, 0, 0],
  [0, 1, 0, 0],
  [0, 0, 0, 1],
  [0, 0, 1, 0],
];

const ROW = 24;

function Matrix({ x, y, cell, entries }: { x: number; y: number; cell: number; entries: number[][] }) {
  const half = 2 * cell + 3;
  const bottom = y + 4 * ROW;
  return (
    <g>
      <path
        d={`M${x - half + 6} ${y - 2}h-6V${bottom + 2}h6M${x + half - 6} ${y - 2}h6V${bottom + 2}h-6`}
        fill="none"
        stroke={COLOR.ink}
        strokeWidth={STROKE.line}
      />
      {entries.map((row, r) =>
        row.map((value, c) => (
          <Tex key={`${r}${c}`} x={x + (c - 1.5) * cell} y={y + r * ROW + 18} anchor="middle">
            {value < 0 ? "−1" : String(value)}
          </Tex>
        )),
      )}
    </g>
  );
}

/* Gate names are upright. */
const Upright = ({ x, y, children }: { x: number; y: number; children: string }) => (
  <g className="[&_tspan]:not-italic">
    <Tex x={x} y={y} anchor="middle">
      {children}
    </Tex>
  </g>
);

function draw({ width, narrow }: Frame) {
  const x1 = Math.round(narrow ? width * 0.3 : width * 0.29) + 0.5;
  const x2 = Math.round(narrow ? width * 0.75 : width * 0.71) + 0.5;
  const cell = narrow ? 24 : 32;
  const [top, low] = [30.5, 90.5];
  const wireFrom = narrow ? 34 : 54;
  const outline = { stroke: COLOR.ink, strokeWidth: STROKE.outline };
  const matrixTop = 182;
  const product = 358;
  const mid = width / 2;
  const cnotAt = mid - 8;
  const hAt = mid + 74;
  const from = matrixTop + 4 * ROW + 12;
  return {
    height: product + 36,
    content: (
      <>
        {[top, low].map((y) => (
          <g key={y}>
            <line x1={wireFrom} x2={width - 8} y1={y} y2={y} stroke={COLOR.ink} strokeWidth={STROKE.line} />
            <Tex x={wireFrom - 8} y={y + 6} anchor="end" color={COLOR.zero}>
              |0⟩
            </Tex>
          </g>
        ))}
        <rect x={x1 - 20} y={top - 20} width={40} height={40} fill={COLOR.ground} {...outline} />
        <Upright x={x1} y={top + 6}>
          H
        </Upright>
        <line x1={x2} x2={x2} y1={top} y2={low} stroke={COLOR.ink} strokeWidth={STROKE.line} />
        <circle cx={x2} cy={top} r={5.5} fill={COLOR.ink} />
        <circle cx={x2} cy={low} r={14} fill={COLOR.ground} {...outline} />
        <path d={`M${x2 - 14} ${low}h28M${x2} ${low - 14}v28`} fill="none" {...outline} />
        <Label x={x1} y={136} anchor="middle" muted>
          column 1
        </Label>
        <Label x={x2} y={136} anchor="middle" muted>
          column 2
        </Label>
        <Tex x={x1} y={166} anchor="middle">
          H ⊗ I
        </Tex>
        <Upright x={x2} y={166}>
          CNOT
        </Upright>
        <Tex x={x1 - 2 * cell - 8} y={matrixTop + 2 * ROW + 6} anchor="end">
          1/√2
        </Tex>
        <Matrix x={x1} y={matrixTop} cell={cell} entries={H_I} />
        <Matrix x={x2} y={matrixTop} cell={cell} entries={CNOT} />
        <Arrow from={[x1, from]} to={[hAt, product - 22]} width={STROKE.line} />
        <Arrow from={[x2, from]} to={[cnotAt, product - 22]} width={STROKE.line} />
        <Tex x={cnotAt - 40} y={product} anchor="end">
          U =
        </Tex>
        <Upright x={cnotAt} y={product}>
          CNOT
        </Upright>
        <Tex x={(cnotAt + hAt) / 2} y={product} anchor="middle">
          ·
        </Tex>
        <Tex x={hAt} y={product} anchor="middle">
          (H ⊗ I)
        </Tex>
        <Label x={hAt} y={product + 26} anchor="middle" muted>
          acts first
        </Label>
      </>
    ),
  };
}

export function CircuitProduct() {
  return (
    <Figure
      className="not-prose"
      caption="Each column of the circuit becomes one 4 × 4 matrix, with rows and columns in the order |00⟩, |01⟩, |10⟩, |11⟩. The arrows cross because the first column is written on the right of the product."
    >
      <FigureCanvas
        widths={[350, 640]}
        label="The circuit H on qubit 0 followed by CNOT from qubit 0 to qubit 1, both qubits starting in ket 0. Under column 1 is the matrix H tensor I, one over root 2 times rows 1 0 1 0, 0 1 0 1, 1 0 minus 1 0 and 0 1 0 minus 1. Under column 2 is the CNOT matrix, rows 1 0 0 0, 0 1 0 0, 0 0 0 1 and 0 0 1 0. Arrows lead from each matrix into the product U equals CNOT times H tensor I, where H tensor I is on the right and acts first."
        draw={draw}
      />
    </Figure>
  );
}
