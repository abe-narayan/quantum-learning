"use client";

import { useState } from "react";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Handle, Readouts } from "@/components/figure/controls";
import { ApparatusRect, Label, Tex } from "@/components/figure/marks";
import { COLOR, EXTENSION_OPACITY, LEVEL_DASH, STROKE } from "@/components/figure/spec";

const E = 5;
const V0 = 2;
const K1 = Math.sqrt(2 * E);
const K2 = Math.sqrt(2 * (E - V0));
/* The amplitude reflected at one face, from the step result. */
const FACE = (K1 - K2) / (K1 + K2);
const RESONANCE = Math.PI / K2;
const X = [-4, 3] as const;
const MIN = 0.1;
const MAX = 2.8;

/**
 * The reflected amplitude r(1 − e^{iθ}) / (1 − r² e^{iθ}) with θ = 2k₂L, and
 * what is left of it after the front-face reflection r.
 */
function reflections(L: number) {
  const theta = 2 * K2 * L;
  const [c, s] = [Math.cos(theta), Math.sin(theta)];
  const r2 = FACE * FACE;
  const num = [FACE * (1 - c), -FACE * s];
  const den = [1 - r2 * c, -r2 * s];
  const size = den[0] * den[0] + den[1] * den[1];
  const total: [number, number] = [(num[0] * den[0] + num[1] * den[1]) / size, (num[1] * den[0] - num[0] * den[1]) / size];
  const back: [number, number] = [total[0] - FACE, total[1]];
  return { total, back, R: total[0] ** 2 + total[1] ** 2 };
}

/* Pixels of height for amplitude 1. */
const UNIT = 200;
const ROWS = [
  { name: "off the front face", base: 66 },
  { name: "back from inside", base: 150 },
  { name: "the sum, which reflects", base: 268 },
];

export function BarrierReflections() {
  const [L, setL] = useState(0.64);
  const { total, back, R } = reflections(L);
  const waves: [number, number][] = [[FACE, 0], back, total];

  const draw = ({ width }: Frame) => {
    const x = (v: number) => 2 + ((v - X[0]) / (X[1] - X[0])) * (width - 4);
    const face = x(0);
    // A left-moving wave c·e^{−ik₁x}, its real part at one instant.
    const path = ([re, im]: [number, number], base: number) => {
      const n = Math.ceil(face - x(X[0]));
      return Array.from({ length: n + 1 }, (_, i) => {
        const v = X[0] * (1 - i / n);
        const y = base - UNIT * (re * Math.cos(K1 * v) + im * Math.sin(K1 * v));
        return `${i ? "L" : "M"}${x(v).toFixed(2)} ${y.toFixed(2)}`;
      }).join("");
    };
    const top = 30;
    const bottom = 326;

    return {
      height: 378,
      content: (
        <>
          <ApparatusRect x={face} y={top} width={x(L) - face} height={bottom - top} />
          {[RESONANCE, 2 * RESONANCE].map((width, i) => (
            <g key={width}>
              <line
                x1={x(width)}
                y1={top}
                x2={x(width)}
                y2={bottom}
                stroke={COLOR.ink}
                strokeWidth={STROKE.line}
                strokeDasharray={LEVEL_DASH}
              />
              <Tex x={x(width)} y={top - 9} anchor="middle">
                {i === 0 ? "π/k_2" : "2π/k_2"}
              </Tex>
            </g>
          ))}
          {ROWS.map(({ name, base }, i) => (
            <g key={name}>
              <line x1={x(X[0])} y1={base} x2={face} y2={base} stroke={COLOR.ink} strokeWidth={STROKE.line} opacity={EXTENSION_OPACITY} />
              <path d={path(waves[i], base)} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.curve} strokeLinejoin="round" />
              <Label x={x(X[0])} y={i === 2 ? base - 58 : base - 36} halo="ground">
                {name}
              </Label>
            </g>
          ))}
          <line x1={2} y1={192} x2={face} y2={192} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          {/* Below the handle's 22 px reach, so it covers neither name. */}
          <Tex x={face} y={bottom + 38} anchor="middle">
            0
          </Tex>
          <Tex x={Math.max(x(L), face + 26)} y={bottom + 38} anchor="middle">
            L
          </Tex>
          <Handle
            axis="x"
            x={x(L)}
            y={bottom - 2}
            label="Barrier width L"
            value={L}
            min={MIN}
            max={MAX}
            step={0.001}
            valueText={`width ${L.toFixed(3)}, reflection probability ${R.toFixed(4)}`}
            fromPoint={([px]) => X[0] + ((px - 2) / (width - 4)) * (X[1] - X[0])}
            onChange={setL}
          />
        </>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption="The waves that travel back toward the source at E = 5 and V₀ = 2, at one instant: the reflection off the front face, the wave that comes back out from inside (every further bounce included) and their sum. Drag the edge of the barrier. The dashed lines mark the two resonant widths, where the sum cancels. The waves are magnified: the incident wave, not drawn, has amplitude 1, about eight times the front-face reflection."
    >
      <FigureCanvas
        shrink
        role="group"
        label="Three waves to the left of a barrier whose width can be dragged: the reflection off its front face, the wave returning from inside it, and their sum. At width 1.283 and 2.565 the first two are exact opposites and the sum is a flat line. Halfway between, they are in step and the sum is about twice as tall as either."
        draw={draw}
      />
      <Readouts
        className="mt-3 max-w-xs font-sans text-t2"
        items={[
          { label: "Width L", value: L.toFixed(3) },
          { label: "Reflection probability R", value: R.toFixed(4) },
          { label: "Transmission probability T", value: (1 - R).toFixed(4) },
        ]}
      />
    </Figure>
  );
}
