"use client";

/*
 * The four amplitudes of two qubits as a grid, rows for qubit 0 and columns for
 * qubit 1. A product state cos(θ/2)|0⟩ + sin(θ/2)|1⟩ on each qubit gives
 * c_ij = a_i b_j, so one row is a multiple of the other; the Bell state's rows
 * are not.
 */

import { useState } from "react";
import { Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Tex } from "@/components/figure/marks";
import { formatValue } from "@/components/figure/plot";
import { COLOR, STROKE } from "@/components/figure/spec";

const qubit = (degrees: number) => {
  const half = (degrees * Math.PI) / 360;
  return [Math.cos(half), Math.sin(half)] as const;
};

const determinant = ([c00, c01, c10, c11]: readonly number[]) => c00 * c11 - c01 * c10;

/* At most three places, and no "0.000" or "-0". */
const number = (value: number) => (Math.abs(value) < 5e-4 ? "0" : formatValue(value, 3));

const BELL = [Math.SQRT1_2, 0, 0, Math.SQRT1_2];

/* A cell holds the square for the probability above and the amplitude under it. */
const TOP = 58;
const cellSize = (narrow: boolean) =>
  narrow ? { width: 68, height: 80, most: 40 } : { width: 96, height: 100, most: 60 };

function Grid({ x, width, narrow, title, amplitudes, shown, rows }: {
  x: number;
  width: number;
  narrow: boolean;
  title: string;
  amplitudes: readonly number[];
  shown: readonly string[];
  /** How the second row follows from the first, or why it does not. */
  rows: string;
}) {
  const cell = cellSize(narrow);
  const left = x + Math.round((width - 2 * cell.width) / 2) + 10;
  const bottom = TOP + 2 * cell.height;
  const det = number(determinant(amplitudes));
  return (
    <g>
      <Label x={left + cell.width} y={16} anchor="middle">
        {title}
      </Label>
      {[0, 1].map((i) => (
        <g key={i}>
          <Tex x={left + (i + 0.5) * cell.width} y={46} anchor="middle">
            {`j = ${i}`}
          </Tex>
          <Tex x={left - 10} y={TOP + (i + 0.5) * cell.height + 6} anchor="end">
            {String(i)}
          </Tex>
        </g>
      ))}
      <Tex x={left - 10} y={46} anchor="end">
        i
      </Tex>
      {amplitudes.map((amplitude, k) => {
        const cx = left + ((k % 2) + 0.5) * cell.width;
        const cellTop = TOP + Math.floor(k / 2) * cell.height;
        /* The square's area is the probability of that outcome. */
        const side = Math.abs(amplitude) * cell.most;
        const cy = cellTop + 8 + cell.most / 2;
        return (
          <g key={k}>
            <rect x={cx - cell.width / 2} y={cellTop} width={cell.width} height={cell.height} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />
            {side > 0.5 && (
              <rect x={cx - side / 2} y={cy - side / 2} width={side} height={side} fill={COLOR.fill} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
            )}
            <Tex x={cx} y={cellTop + cell.height - 9} anchor="middle">
              {shown[k]}
            </Tex>
          </g>
        );
      })}
      <Label x={left + cell.width} y={bottom + 28} anchor="middle">
        {rows}
      </Label>
      <Label x={left + cell.width} y={bottom + 54} anchor="middle">
        <tspan fontWeight={600}>{`determinant ${det}`}</tspan>
      </Label>
    </g>
  );
}

function draw(theta0: number, theta1: number, { width, narrow }: Frame) {
  const a = qubit(theta0);
  const b = qubit(theta1);
  const product = [a[0] * b[0], a[0] * b[1], a[1] * b[0], a[1] * b[1]];
  const half = width / 2;
  const rows = a[0] < 1e-9 ? "row 0 is all zeros" : `row 1 = ${number(a[1] / a[0])} × row 0`;
  return {
    height: TOP + 2 * cellSize(narrow).height + 66,
    content: (
      <>
        <Grid x={0} width={half} narrow={narrow} title="Product state" amplitudes={product} shown={product.map(number)} rows={rows} />
        <Grid
          x={half}
          width={half}
          narrow={narrow}
          title="Bell state"
          amplitudes={BELL}
          shown={["1/√2", "0", "0", "1/√2"]}
          rows="rows not multiples"
        />
      </>
    ),
  };
}

export function ProductGrid() {
  const [theta0, setTheta0] = useState(60);
  const [theta1, setTheta1] = useState(120);
  const a = qubit(theta0);
  const b = qubit(theta1);
  const product = [a[0] * b[0], a[0] * b[1], a[1] * b[0], a[1] * b[1]].map(number);

  return (
    <Figure
      panel
      className="not-prose"
      caption="Left, the grid of a product state in which each qubit is cos(θ/2)|0⟩ + sin(θ/2)|1⟩; right, the grid of (|00⟩ + |11⟩)/√2. Rows are the bit of qubit 0 and columns the bit of qubit 1, and the area of each gray square is the probability of that outcome. Only real amplitudes are drawn here, so a general qubit, which also has a phase, is left out."
    >
      <FigureCanvas
        shrink
        widths={[350, 640]}
        label={`Two grids of two by two amplitudes. The product state has c00 = ${product[0]}, c01 = ${product[1]}, c10 = ${product[2]}, c11 = ${product[3]} and determinant 0. The Bell state has c00 and c11 equal to one over root 2, the other two zero, and determinant 0.5.`}
        draw={(frame) => draw(theta0, theta1, frame)}
      />
      <div className="mt-4 grid gap-x-10 gap-y-4 font-sans min-[700px]:grid-cols-2">
        <Slider label="Angle θ of qubit 0" value={theta0} min={0} max={180} step={5} unit="°" onChange={setTheta0} />
        <Slider label="Angle θ of qubit 1" value={theta1} min={0} max={180} step={5} unit="°" onChange={setTheta1} />
      </div>
    </Figure>
  );
}
