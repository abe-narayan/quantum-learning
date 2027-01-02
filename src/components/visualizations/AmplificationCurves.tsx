"use client";

import { useState } from "react";
import { Handle, Readouts } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label } from "@/components/figure/marks";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";

const K_MAX = 91;

/** Exact probability that a majority of k copies (k odd) is wrong, each with probability 1/3. */
function exact(k: number) {
  let term = (2 / 3) ** k;
  let sum = 0;
  for (let i = 1; i <= k; i++) {
    term *= ((k - i + 1) / i) * 0.5;
    if (i >= (k + 1) / 2) sum += term;
  }
  return sum;
}

const hoeffding = (k: number) => Math.exp(-k / 18);

const KS = Array.from({ length: (K_MAX + 1) / 2 }, (_, i) => 2 * i + 1);

/** The first odd k at which `f` is 1% or less. */
const firstBelowOnePercent = (f: (k: number) => number) => KS.find((k) => f(k) <= 0.01)!;
const K_EXACT = firstBelowOnePercent(exact);
const K_BOUND = firstBelowOnePercent(hoeffding);

const percent = (v: number) => `${(v * 100).toFixed(v < 0.001 ? 3 : v < 0.1 ? 2 : 1)}%`;

const Y_TICKS = [
  [0, "100%"],
  [-1, "10%"],
  [-2, "1%"],
  [-3, "0.1%"],
] as const;
const Y_MIN = -3.5;

export function AmplificationCurves() {
  const [k, setK] = useState(K_EXACT);

  const draw = ({ width, narrow }: Frame) => {
    const w = Math.min(width, 620);
    const height = narrow ? 340 : 380;
    const left = 52;
    const right = w - 12;
    const top = 36;
    const bottom = height - 52;
    // Rounded so server and browser print the same attribute.
    const round = (v: number) => Math.round(v * 100) / 100;
    const x = (v: number) => round(left + ((v - 1) / (K_MAX - 1)) * (right - left));
    const y = (p: number) => round(top + (Math.log10(p) / Y_MIN) * (bottom - top));
    const path = (f: (v: number) => number) => KS.map((v, i) => `${i ? "L" : "M"}${x(v).toFixed(1)} ${y(f(v)).toFixed(1)}`).join("");
    const line = (x1: number, y1: number, x2: number, y2: number, dash?: string) => (
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={COLOR.ink} strokeWidth={STROKE.line} strokeDasharray={dash} />
    );
    return {
      height,
      content: (
        <>
          <Label x={0} y={16} muted>
            failure probability (log scale)
          </Label>
          {line(left, top, left, bottom)}
          {line(left, bottom, right, bottom)}
          {Y_TICKS.map(([power, text]) => (
            <g key={text}>
              {line(left - 6, y(10 ** power), left, y(10 ** power))}
              <Label x={left - 10} y={y(10 ** power) + 5.5} anchor="end" muted>
                {text}
              </Label>
            </g>
          ))}
          {line(left, y(0.01), right, y(0.01), LEVEL_DASH)}
          {[1, 25, K_EXACT, K_BOUND].map((v) => (
            <g key={v}>
              {line(x(v), bottom, x(v), bottom + 6)}
              <Label x={x(v)} y={bottom + 24} anchor="middle" muted>
                {v}
              </Label>
            </g>
          ))}
          {[K_EXACT, K_BOUND].map((v) => (
            <g key={v}>{line(x(v), y(0.01), x(v), bottom, LEVEL_DASH)}</g>
          ))}
          <Label x={(left + right) / 2} y={bottom + 46} anchor="middle" muted>
            witness copies, k
          </Label>
          <path d={path(exact)} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.curve} />
          <path d={path(hoeffding)} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.curve} strokeDasharray="10 5" />
          <Label x={x(55)} y={y(hoeffding(55)) - 12} halo="ground">
            Hoeffding bound
          </Label>
          <Label x={x(63)} y={y(exact(63)) - 10} halo="ground">
            exact
          </Label>
          <line x1={x(k)} x2={x(k)} y1={y(hoeffding(k))} y2={bottom} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          <circle cx={x(k)} cy={y(hoeffding(k))} r={4.5} fill={COLOR.panel} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
          <circle cx={x(k)} cy={y(exact(k))} r={4.5} fill={COLOR.ink} />
          <Handle
            x={x(k)}
            y={bottom}
            axis="x"
            label="Number of witness copies"
            value={k}
            min={1}
            max={K_MAX}
            step={2}
            valueText={`k = ${k}, exact ${percent(exact(k))}, bound ${percent(hoeffding(k))}`}
            fromPoint={([px]) => Math.min(K_MAX, Math.max(1, 2 * Math.round(((px - left) / (right - left)) * ((K_MAX - 1) / 2)) + 1))}
            onChange={setK}
          />
        </>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption={`Drag the handle along the k axis. Each copy is wrong with probability 1/3 and k is odd. The exact majority-vote failure probability first reaches 1% or less at k = ${K_EXACT}, the bound exp(−k/18) only at k = ${K_BOUND}.`}
    >
      <div className="grid items-center gap-x-10 gap-y-5 min-[701px]:grid-cols-[minmax(0,1fr)_13rem]">
        <FigureCanvas
          shrink
          role="group"
          label={`Failure probability against the number of witness copies, on a logarithmic scale. The solid exact curve falls from one third and crosses 1 percent at k = ${K_EXACT}. The dashed Hoeffding bound lies above it everywhere and crosses 1 percent at k = ${K_BOUND}.`}
          draw={draw}
          widths={[350, 620]}
        />
        <Readouts
          items={[
            { label: "k", value: String(k) },
            { label: "Exact", value: percent(exact(k)) },
            { label: "Bound", value: percent(hoeffding(k)) },
          ]}
        />
      </div>
    </Figure>
  );
}
