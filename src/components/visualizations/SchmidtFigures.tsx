"use client";

import { useState } from "react";
import { Segmented, Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, Ket, Label, Tex } from "@/components/figure/marks";
import { formatValue } from "@/components/figure/plot";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";
import { BlochSlice, sliceLayout } from "./BlochSlice";

/** The two reduced states of a real two-qubit state in the x–z slice of the ball. */
export function SchmidtBlochArrows({ a, b }: { a: { x: number; z: number }; b: { x: number; z: number } }) {
  const lengthA = Math.hypot(a.x, a.z);
  const lengthB = Math.hypot(b.x, b.z);
  const angle = (v: { x: number; z: number }) => Math.round((Math.atan2(v.x, v.z) * 180) / Math.PI);

  const draw = ({ width }: Frame) => {
    const { cx, cy, r } = sliceLayout(width);
    const tip = (v: { x: number; z: number }) => [cx + r * v.x, cy - r * v.z] as const;
    const [ax, ay] = tip(a);
    const [bx, by] = tip(b);
    return {
      height: cy + r + 36,
      content: (
        <>
          <BlochSlice cx={cx} cy={cy} r={r} />
          <circle cx={cx} cy={cy} r={r * lengthA} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} strokeDasharray={LEVEL_DASH} />
          <Arrow from={[cx, cy]} to={[ax, ay]} />
          <Arrow from={[cx, cy]} to={[bx, by]} />
          <Tex x={ax - 14} y={cy - 10} anchor="middle" halo="ground">
            r_A
          </Tex>
          <Tex x={bx + 2} y={by + 24} halo="ground">
            r_B
          </Tex>
        </>
      ),
    };
  };

  return (
    <Figure
      caption={
        <>
          The x–z slice of the Bloch ball with the two reduced states of the worked example. r<sub>A</sub> sits {angle(a)}° from
          |0⟩ and r<sub>B</sub> {angle(b)}°, so the states differ, but both arrows end on the dashed circle of radius{" "}
          {formatValue(lengthA, 3)}, which is λ₁ − λ₂.
        </>
      }
    >
      <FigureCanvas
        widths={[320, 420]}
        label={`Two arrows from the centre of a circular slice of the Bloch ball, the reduced states of qubits A and B, pointing just below the plus state in slightly different directions. Both have length ${formatValue(lengthA, 3)} and ${formatValue(lengthB, 3)}.`}
        draw={draw}
      />
    </Figure>
  );
}

type Pair = readonly [number, number];
type Bases = { lambda1: number; lambda2: number; u1: number[]; u2: number[]; w1: number[]; w2: number[] };
type Choice = "product" | "bell" | "worked";

const degrees = (v: Pair) => (Math.atan2(v[1], v[0]) * 180) / Math.PI;

/**
 * The Schmidt vectors of each side in the plane of real amplitudes, for a
 * product state, a Bell pair (where the angle is free) and the worked example.
 */
export function SchmidtBases({ product, worked }: { product: Bases; worked: Bases }) {
  const [choice, setChoice] = useState<Choice>("worked");
  const [turn, setTurn] = useState(30);
  const t = (turn * Math.PI) / 180;
  const bell: Bases = {
    lambda1: 0.5,
    lambda2: 0.5,
    u1: [Math.cos(t), Math.sin(t)],
    u2: [-Math.sin(t), Math.cos(t)],
    w1: [Math.cos(t), Math.sin(t)],
    w2: [-Math.sin(t), Math.cos(t)],
  };
  const state = choice === "product" ? product : choice === "bell" ? bell : worked;
  const a1 = degrees(state.u1 as unknown as Pair);
  const b1 = degrees(state.w1 as unknown as Pair);
  const summary = `λ₁ = ${formatValue(state.lambda1, 3)}, λ₂ = ${formatValue(state.lambda2, 3)}. u₁ is ${Math.round(a1)}° from |0⟩ on A, w₁ is ${Math.round(b1)}° from |0⟩ on B.`;

  const plane = (cx: number, cy: number, r: number, vectors: number[][], names: string[], side: string) => {
    const at = (angle: number, radius: number) => [cx + radius * Math.cos(angle), cy - radius * Math.sin(angle)] as const;
    const first = Math.atan2(vectors[0][1], vectors[0][0]);
    const arc = 30;
    return (
      <g>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} />
        <line x1={cx - r} y1={cy} x2={cx + r} y2={cy} stroke={COLOR.ink} strokeWidth={STROKE.line} />
        <line x1={cx} y1={cy - r} x2={cx} y2={cy + r} stroke={COLOR.ink} strokeWidth={STROKE.line} />
        <Ket label="0" x={cx + r + 4} y={cy + 20} />
        {/* Above the room that the name of an upright arrow takes. */}
        <Ket label="1" x={cx} y={cy - r - 32} anchor="middle" />
        <Label x={cx} y={cy + r + 26} anchor="middle" muted>
          {side}
        </Label>
        {Math.abs(first) > 0.05 && (
          <>
            <path
              d={`M${cx + arc} ${cy}A${arc} ${arc} 0 0 ${first > 0 ? 0 : 1} ${at(first, arc)[0]} ${at(first, arc)[1]}`}
              fill="none"
              stroke={COLOR.ink}
              strokeWidth={STROKE.line}
            />
            <Label x={at(first / 2, arc + 18)[0]} y={at(first / 2, arc + 18)[1] + 6} anchor="middle" halo="ground">
              {`${Math.round((first * 180) / Math.PI)}°`}
            </Label>
          </>
        )}
        {vectors.map((v, i) => {
          const angle = Math.atan2(v[1], v[0]);
          const zero = i === 1 && state.lambda2 < 1e-9;
          const [lx, ly] = at(angle + 0.2, r + 18);
          return (
            <g key={names[i]}>
              <Arrow from={[cx, cy]} to={at(angle, r)} color={zero ? COLOR.ink2 : COLOR.ink} width={zero ? STROKE.line : STROKE.curve} />
              <Tex x={lx} y={ly + 6} anchor="middle" halo="ground" color={zero ? COLOR.ink2 : COLOR.ink}>
                {names[i]}
              </Tex>
            </g>
          );
        })}
      </g>
    );
  };

  const draw = ({ width, narrow }: Frame) => {
    const r = narrow ? Math.min(100, width / 2 - 52) : 112;
    const step = 2 * r + 108;
    const centres: Pair[] = narrow
      ? [
          [width / 2, r + 50],
          [width / 2, r + 50 + step],
        ]
      : [
          [width / 4, r + 50],
          [(3 * width) / 4, r + 50],
        ];
    return {
      height: narrow ? 2 * step : step,
      content: (
        <>
          {plane(centres[0][0], centres[0][1], r, [state.u1, state.u2], ["u_1", "u_2"], "qubit A")}
          {plane(centres[1][0], centres[1][1], r, [state.w1, state.w2], ["w_1", "w_2"], "qubit B")}
        </>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption={
        <>
          Each circle is the plane of real amplitudes of one qubit. <i>u</i>
          <sub>k</sub> on A is paired with <i>w</i>
          <sub>k</sub> on B. A grey arrow has weight zero. For the Bell pair both weights are 1/2 and any angle gives a Schmidt
          basis, provided A and B turn together.
        </>
      }
    >
      <div className="space-y-4">
        <Segmented
          label="State"
          className="max-w-lg"
          options={[
            { value: "product", label: "Product |00⟩" },
            { value: "bell", label: "Bell pair" },
            { value: "worked", label: "Worked example" },
          ]}
          value={choice}
          onChange={setChoice}
        />
        <FigureCanvas label={`Schmidt vectors of qubit A and qubit B. ${summary}`} draw={draw} />
        <p className="font-serif" aria-live="polite">
          λ<sub>1</sub> = {formatValue(state.lambda1, 3)}, λ<sub>2</sub> = {formatValue(state.lambda2, 3)}
        </p>
        {/* Below the drawing and always there, so that picking a state moves nothing. */}
        <Slider
          label="Angle of the Bell pair’s basis"
          unit="°"
          min={0}
          max={90}
          step={5}
          value={turn}
          onChange={setTurn}
          disabled={choice !== "bell"}
          className="max-w-lg"
        />
      </div>
    </Figure>
  );
}
