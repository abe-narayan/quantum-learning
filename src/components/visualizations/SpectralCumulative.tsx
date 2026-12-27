"use client";

import { useState } from "react";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Handle, Readouts } from "@/components/figure/controls";
import { Dimension, Tex } from "@/components/figure/marks";
import { Axes, Curve, Dots, formatValue, plotFrame, type Plot } from "@/components/figure/plot";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";

/* erf by Abramowitz and Stegun 7.1.26, good to 1.5e-7. */
function erf(x: number) {
  const t = 1 / (1 + 0.3275911 * Math.abs(x));
  const poly = t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
  return Math.sign(x) * (1 - poly * Math.exp(-x * x));
}

/* ⟨ψ|E(λ)|ψ⟩ for position in ψ = π^(−1/4) e^(−x²/2). */
export const positionCumulative = (x: number) => (1 + erf(x)) / 2;

/* A spin-1 component, in units of ħ, with outcome probabilities ¼, ½, ¼. */
const OUTCOMES = [
  [-1, 0.25],
  [0, 0.5],
  [1, 0.25],
] as const;
export const spinCumulative = (x: number) => OUTCOMES.reduce((sum, [v, p]) => (v <= x ? sum + p : sum), 0);

const LIMIT = 3;
const STEP = 0.1;
const MIN_GAP = 0.5;

const STAIRS: [number, number][] = [
  [-LIMIT, 0],
  [-1, 0],
  [-1, 0.25],
  [0, 0.25],
  [0, 0.75],
  [1, 0.75],
  [1, 1],
  [LIMIT, 1],
];

export function SpectralCumulative() {
  const [a, setA] = useState(-0.5);
  const [b, setB] = useState(1.2);
  const position = positionCumulative(b) - positionCumulative(a);
  const spin = spinCumulative(b) - spinCumulative(a);

  const draw = ({ width, narrow }: Frame) => {
    const height = narrow ? 190 : 210;
    const x = { name: "λ", domain: [-LIMIT, LIMIT] as const, ticks: [-3, -2, -1, 0, 1, 2, 3] };
    const y = (name: string) => ({ name, domain: [0, 1.05] as const, ticks: [0, 0.5, 1] });
    const top = plotFrame({ width, height, x, y: y("P(outcome ≤ λ), position"), right: 62 });
    const bottom = plotFrame({ width, height, at: [0, height], x, y: y("P(outcome ≤ λ), spin-1 component"), right: 62 });

    /* The rise of a curve from a to b, measured at the right of the plot. */
    const rise = (plot: Plot, cumulative: (v: number) => number) => {
      const from = plot.y(cumulative(a));
      const to = plot.y(cumulative(b));
      const at = plot.right + 12;
      return (
        <g>
          {[from, to].map((level, i) => (
            <line
              key={i}
              x1={plot.x(i === 0 ? a : b)}
              y1={level}
              x2={at}
              y2={level}
              stroke={COLOR.ink}
              strokeWidth={STROKE.line}
              strokeDasharray={LEVEL_DASH}
            />
          ))}
          <Dimension from={[at, from]} to={[at, to]} value={(cumulative(b) - cumulative(a)).toFixed(2)} />
        </g>
      );
    };

    /* The interval is drawn on each plot, so that no line crosses the second plot's title. */
    const band = [top, bottom].map((plot, i) => (
      <rect
        key={i}
        x={plot.x(a)}
        y={plot.top}
        width={plot.x(b) - plot.x(a)}
        height={plot.bottom - plot.top}
        fill={COLOR.fill}
      />
    ));

    const bound = (value: number, name: "a" | "b", min: number, max: number, onChange: (v: number) => void) => (
      <g>
        {[top, bottom].map((plot, i) => (
          <line
            key={i}
            x1={plot.x(value)}
            y1={plot.top}
            x2={plot.x(value)}
            y2={plot.bottom}
            stroke={COLOR.ink}
            strokeWidth={STROKE.line}
          />
        ))}
        <Tex x={bottom.x(value)} y={top.top - 6} anchor="middle" halo="ground">
          {name}
        </Tex>
        <Handle
          axis="x"
          x={bottom.x(value)}
          y={bottom.bottom}
          label={`Bound ${name}`}
          value={value}
          min={min}
          max={max}
          step={STEP}
          valueText={`${name} = ${formatValue(value, 1)}`}
          fromPoint={([px]) => bottom.x.invert(px)}
          onChange={onChange}
        />
      </g>
    );

    return {
      height: 2 * height,
      content: (
        <>
          {band}
          <Axes plot={top} xName={false} />
          <Curve plot={top} data={positionCumulative} />
          <Axes plot={bottom} />
          <Curve plot={bottom} data={STAIRS} />
          <Dots plot={bottom} points={OUTCOMES.map(([v]): [number, number] => [v, spinCumulative(v)])} />
          <Dots plot={bottom} ring points={OUTCOMES.map(([v, p]): [number, number] => [v, spinCumulative(v) - p])} />
          {rise(top, positionCumulative)}
          {rise(bottom, spinCumulative)}
          {bound(a, "a", -LIMIT, b - MIN_GAP, (v) => setA(Math.min(v, b - MIN_GAP)))}
          {bound(b, "b", a + MIN_GAP, LIMIT, (v) => setB(Math.max(v, a + MIN_GAP)))}
        </>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption="The same rule for both: the probability of an outcome in Δ = (a, b] is the rise of ⟨ψ|E(λ)|ψ⟩ from a to b. Position, in a Gaussian state, rises smoothly. The spin-1 component, in units of ħ and in a state with probabilities ¼, ½, ¼, rises only at its outcomes −1, 0 and 1."
    >
      <FigureCanvas
        role="group"
        label={`Two cumulative probability curves over the same axis, with the interval from a = ${formatValue(a, 1)} to b = ${formatValue(b, 1)} shaded. Position rises smoothly and gains ${position.toFixed(2)} across the interval. The spin-1 component is a staircase with steps at minus one, zero and one and gains ${spin.toFixed(2)}.`}
        draw={draw}
      />
      <Readouts
        className="mt-3 max-w-xs"
        items={[
          { label: "Interval Δ", value: `(${formatValue(a, 1)}, ${formatValue(b, 1)}]` },
          { label: "Position: P(Δ)", value: position.toFixed(3) },
          { label: "Spin: P(Δ)", value: spin.toFixed(2) },
        ]}
      />
    </Figure>
  );
}
