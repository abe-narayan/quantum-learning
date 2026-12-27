"use client";

import { useState } from "react";
import { Handle, Readouts, Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, type Point } from "@/components/figure/marks";
import { Curve, greek, plotFrame } from "@/components/figure/plot";
import { formatPower } from "@/components/figure/scale";
import { COLOR, LEVEL_DASH, STROKE, TICK_LENGTH } from "@/components/figure/spec";

/* How many sets of w faulty inputs pass all four checks, for w = 0 to 15: a set
   passes when the XOR of its input numbers (1 to 15) is 0. */
const PASSING = (() => {
  const counts = new Array<number>(16).fill(0);
  for (let set = 0; set < 1 << 15; set += 1) {
    let syndrome = 0;
    let weight = 0;
    for (let q = 1; q <= 15; q += 1) {
      if (set & (1 << (q - 1))) {
        syndrome ^= q;
        weight += 1;
      }
    }
    if (syndrome === 0) counts[weight] += 1;
  }
  return counts;
})();

/* Output error of one round that passed, for input error e. A passing set
   spoils the output when its size is odd. */
function outputError(e: number) {
  let bad = 0;
  let passed = 0;
  PASSING.forEach((count, w) => {
    const term = count * e ** w * (1 - e) ** (15 - w);
    passed += term;
    if (w % 2 === 1) bad += term;
  });
  return bad / passed;
}

/* The input error a round returns unchanged, by bisection (about 0.141). */
const BREAK_EVEN = (() => {
  let low = 0.05;
  let high = 0.3;
  for (let i = 0; i < 50; i += 1) {
    const mid = (low + high) / 2;
    if (outputError(mid) < mid) low = mid;
    else high = mid;
  }
  return low;
})();

/* Both axes are log10 of an error rate. */
const X: readonly [number, number] = [-6, Math.log10(0.5)];
const Y: readonly [number, number] = [-14, 0];
const MIN = -2.5;
const MAX = -0.4;
const X_TICKS = [-6, -4, -2];
const Y_TICKS = [-12, -8, -4, 0];
/* A tick at the exponent n (zero or negative) as a power of ten. */
const power = (n: number) => (n === 0 ? "1" : `10⁻${String(-n).replace(/\d/g, (d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(d)])}`);

const exact = (x: number) => Math.log10(outputError(10 ** x));
const leading = (x: number) => Math.log10(35) + 3 * x;

/**
 * Output error against input error for one 15-to-1 round, on log axes, with the
 * staircase of two rounds from an input the reader drags.
 */
export function DistillationMap() {
  const [start, setStart] = useState(-2);
  const e0 = 10 ** start;
  const e1 = outputError(e0);
  const e2 = outputError(e1);
  const better = e1 < e0;
  const verdict = better
    ? "Below break-even, each round lowers the error."
    : "Above break-even, each round makes the state worse.";

  const draw = ({ width, narrow }: Frame) => {
    const height = narrow ? 340 : 420;
    const own = Math.min(width, 640);
    const plot = plotFrame({
      width: own - 14,
      height,
      at: [14, 0],
      x: { name: "input error ε", domain: X, ticks: X_TICKS },
      y: { name: "error after one round", domain: Y, ticks: Y_TICKS },
    });
    const { left, right, top, bottom } = plot;
    const at = (x: number, y: number): Point => [plot.x(x), plot.y(Math.max(Y[0], Math.min(Y[1], y)))];

    // Up to the curve, across to output = input, and to the curve again.
    const x1 = Math.log10(e1);
    const x2 = Math.log10(e2);
    const stairs: Point[] = [at(start, Y[0]), at(start, x1), at(x1, x1), at(x1, x2)];
    const axis = { stroke: COLOR.ink, strokeWidth: STROKE.line };
    const star = Math.log10(BREAK_EVEN);

    return {
      height,
      content: (
        <g>
          <line x1={left} y1={top} x2={left} y2={bottom} {...axis} />
          <line x1={left} y1={bottom} x2={right} y2={bottom} {...axis} />
          {X_TICKS.map((t) => (
            <g key={t}>
              <line x1={plot.x(t)} y1={bottom} x2={plot.x(t)} y2={bottom + TICK_LENGTH} {...axis} />
              <Label x={plot.x(t)} y={bottom + 24} anchor="middle" muted>
                {greek(power(t))}
              </Label>
            </g>
          ))}
          {Y_TICKS.map((t) => (
            <g key={t}>
              <line x1={left - TICK_LENGTH} y1={plot.y(t)} x2={left} y2={plot.y(t)} {...axis} />
              <Label x={left - TICK_LENGTH - 4} y={plot.y(t) + 5.5} anchor="end" muted>
                {greek(power(t))}
              </Label>
            </g>
          ))}
          <Label x={0} y={16} muted>
            error after a round
          </Label>
          <Label x={(left + right) / 2} y={bottom + 46} anchor="middle" muted>
            input error
          </Label>

          {/* Output equal to input: a round above this line has made things worse. */}
          <line
            x1={plot.x(X[0])}
            y1={plot.y(X[0])}
            x2={plot.x(X[1])}
            y2={plot.y(X[1])}
            {...axis}
            strokeDasharray={LEVEL_DASH}
          />
          <Curve plot={plot} data={leading} dashed />
          <Curve plot={plot} data={exact} />
          <Label x={plot.x(-2.8)} y={plot.y(-2.8) - 10} anchor="end" halo="ground">
            output = input
          </Label>
          <Label x={plot.x(-4) + 10} y={plot.y(exact(-4)) + 14} halo="ground">
            one round
          </Label>

          <polyline
            points={stairs.map((p) => p.join(",")).join(" ")}
            fill="none"
            stroke={COLOR.ink}
            strokeWidth={STROKE.outline}
          />
          {[stairs[1], ...(x2 >= Y[0] ? [stairs[3]] : [])].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={4} fill={COLOR.ink} />
          ))}

          <circle cx={plot.x(star)} cy={plot.y(star)} r={5} fill={COLOR.ground} stroke={COLOR.ink} strokeWidth={STROKE.curve} />
          <Label x={plot.x(star) - 12} y={plot.y(star) - 6} anchor="end" halo="ground">
            {`break-even ${BREAK_EVEN.toFixed(3)}`}
          </Label>

          <Handle
            axis="x"
            x={plot.x(start)}
            y={bottom}
            label="Input error"
            valueText={formatPower(e0, 2)}
            value={start}
            min={MIN}
            max={MAX}
            step={0.01}
            fromPoint={([x]) => X[0] + ((x - left) / (right - left)) * (X[1] - X[0])}
            onChange={setStart}
          />
        </g>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption="Output error against input error on logarithmic axes. The solid curve is the Bravyi-Kitaev expression for one round that passes, the long dashes 35ε³, and the staircase feeds the first round's output into a second. At an input of 0.01 the two give 3.6×10⁻⁵ and 3.5×10⁻⁵ after one round."
    >
      <FigureCanvas
        role="group"
        label={`Output error of one 15-to-1 round against input error, on log axes. The curve is far below the line output equals input at small errors and crosses it at ${BREAK_EVEN.toFixed(3)}. From ${formatPower(e0, 2)}, one round gives ${formatPower(e1, 2)} and a second gives ${formatPower(e2, 2)}.`}
        widths={[350, 640]}
        wideFrom={600}
        draw={draw}
      />
      <Slider
        className="mt-2 max-w-md"
        label="Input error"
        value={start}
        min={MIN}
        max={MAX}
        step={0.01}
        format={(x) => formatPower(10 ** x, 2)}
        onChange={setStart}
      />
      <Readouts
        className="mt-4 max-w-md"
        items={[
          { label: "After one round", value: formatPower(e1, 2) },
          { label: "After two rounds", value: formatPower(e2, 2) },
        ]}
      />
      <p aria-live="polite" aria-atomic="true" className="mt-3 min-h-14">
        {verdict}
      </p>
    </Figure>
  );
}
