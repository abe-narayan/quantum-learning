"use client";

/*
 * H⊗H, a Z on one qubit (or none), H⊗H, starting from |00⟩, one output at a
 * time. The amplitude of output y is the sum over the four states x between the
 * two layers of (1/4) · (sign the Z gives x) · (−1)^{x·y}.
 */

import { useState } from "react";
import { Segmented } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Tex } from "@/components/figure/marks";
import { COLOR, STROKE } from "@/components/figure/spec";

type Placement = "q1" | "q0" | "none";

const STATES = [0b00, 0b01, 0b10, 0b11];
/* Qubit 0 is the left bit. */
const bits = (value: number) => value.toString(2).padStart(2, "0");
const parity = (value: number) => ((value >> 1) ^ value) & 1;
const zSign = (x: number, z: Placement) => {
  const bit = z === "q1" ? x & 1 : z === "q0" ? x >> 1 : 0;
  return bit ? -1 : 1;
};
const term = (x: number, y: number, z: Placement) => zSign(x, z) * (parity(x & y) ? -1 : 1);

/* The output's amplitude: four terms of size 1/4. */
const amplitude = (y: number, z: Placement) => STATES.reduce((sum, x) => sum + term(x, y, z), 0) / 4;

/** Plus is a filled disc, minus a ring, each with its sign. */
function Sign({ cx, cy, sign }: { cx: number; cy: number; sign: number }) {
  return (
    <g>
      <circle
        cx={cx}
        cy={cy}
        r={12}
        fill={sign > 0 ? COLOR.ink : COLOR.ground}
        stroke={COLOR.ink}
        strokeWidth={STROKE.outline}
      />
      <path
        d={sign > 0 ? `M${cx - 6} ${cy}h12M${cx} ${cy - 6}v12` : `M${cx - 6} ${cy}h12`}
        stroke={sign > 0 ? COLOR.ground : COLOR.ink}
        strokeWidth={STROKE.curve}
        fill="none"
      />
    </g>
  );
}

function draw(z: Placement, { width, narrow }: Frame) {
  // Under 340 the "±1/2" row needs the whole width between the kets and the
  // sums, so "output" and "sum" move up beside the column kets.
  const tight = width < 340;
  const side = tight ? 48 : narrow ? 44 : 96;
  const sumWidth = tight ? 56 : narrow ? 92 : 190;
  const headY = tight ? 42 : 72;
  const column = (width - side - sumWidth) / 4;
  const x = (i: number) => side + column * (i + 0.5);
  const top = 100;
  const row = 44;
  const height = top + 4 * row + 6;
  const zero = width - sumWidth + (tight ? 8 : narrow ? 20 : 40);
  const full = sumWidth - (tight ? 28 : narrow ? 44 : 90);
  const rule = (y: number) => (
    <line x1={0} x2={width} y1={y} y2={y} stroke={COLOR.ink} strokeWidth={STROKE.line} opacity={0.3} />
  );
  return {
    height,
    content: (
      <>
        <Label x={side + column * 2} y={16} anchor="middle" muted>
          between the two layers
        </Label>
        {STATES.map((state, i) => (
          <g key={state}>
            <Tex x={x(i)} y={42} anchor="middle">{`|${bits(state)}⟩`}</Tex>
            <Tex x={x(i)} y={72} anchor="middle">
              {zSign(state, z) > 0 ? "+1/2" : "−1/2"}
            </Tex>
          </g>
        ))}
        <Label x={0} y={headY} muted>
          output
        </Label>
        <Label x={tight ? zero - 4 : zero} y={headY} anchor={tight ? "start" : "middle"} muted>
          sum
        </Label>
        {rule(top - 6)}
        {STATES.map((y, j) => {
          const middle = top + j * row + 16;
          const sum = amplitude(y, z);
          return (
            <g key={y}>
              <Tex x={0} y={middle + 6}>{`|${bits(y)}⟩`}</Tex>
              {STATES.map((state, i) => (
                <Sign key={state} cx={x(i)} cy={middle} sign={term(state, y, z)} />
              ))}
              {sum !== 0 && <rect x={zero} y={middle - 9} width={full * Math.abs(sum)} height={18} fill={COLOR.ink} />}
              <line x1={zero} x2={zero} y1={middle - 14} y2={middle + 14} stroke={COLOR.ink} strokeWidth={STROKE.line} />
              <Tex x={zero + full * Math.abs(sum) + 8} y={middle + 6}>
                {String(sum)}
              </Tex>
              {rule(top + (j + 1) * row - 6)}
            </g>
          );
        })}
      </>
    ),
  };
}

const OPTIONS: readonly { value: Placement; label: string }[] = [
  { value: "q1", label: "Z on qubit 1" },
  { value: "q0", label: "Z on qubit 0" },
  { value: "none", label: "No Z" },
];

export function HadamardPathSum() {
  const [z, setZ] = useState<Placement>("q1");
  const describe = STATES.map(
    (y) =>
      `Output ${bits(y)}: ${STATES.map((x) => (term(x, y, z) > 0 ? "plus" : "minus")).join(", ")}, sum ${amplitude(y, z)}.`,
  ).join(" ");

  return (
    <Figure
      panel
      className="not-prose"
      caption="Each row is one output. Its amplitude is a sum of four terms, one for each state between the two layers of Hadamards, and each term has size 1/4: a filled disc is +1/4 and a ring is −1/4. Move the Z and watch which row ends up with four terms of the same sign."
    >
      <Segmented label="Where the Z gate is" className="max-w-lg font-sans" options={OPTIONS} value={z} onChange={setZ} />
      <FigureCanvas
        className="mt-5"
        widths={[350, 720]}
        label={`Table of the sixteen terms of the circuit. ${describe}`}
        draw={(frame) => draw(z, frame)}
      />
    </Figure>
  );
}
