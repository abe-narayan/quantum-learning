"use client";

import { useState } from "react";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Handle, Readouts } from "@/components/figure/controls";
import { Tex } from "@/components/figure/marks";
import { Area, Axes, Curve, formatValue, plotFrame } from "@/components/figure/plot";
import { COLOR, STROKE } from "@/components/figure/spec";

/* |ψ|² for the worked example's A·e^(−x²/2σ²) with σ = 1, so A² = 1/√π. */
const density = (x: number) => Math.exp(-x * x) / Math.sqrt(Math.PI);

/* Simpson's rule; for this curve 200 intervals are exact to many places. */
export function regionProbability(a: number, b: number) {
  const n = 200;
  const h = (b - a) / n;
  let sum = density(a) + density(b);
  for (let i = 1; i < n; i++) sum += (i % 2 ? 4 : 2) * density(a + i * h);
  return (sum * h) / 3;
}

const LIMIT = 3;
const STEP = 0.05;

export function RegionProbability() {
  /* Opens on the left half, not on ±σ, which the lesson has just asked the
     reader to guess. */
  const [a, setA] = useState(-2);
  const [b, setB] = useState(0);
  const p = regionProbability(a, b);

  const draw = ({ width, narrow }: Frame) => {
    const height = narrow ? 270 : 320;
    const plot = plotFrame({
      width,
      height,
      x: { name: "position x, natural units", domain: [-3.4, 3.4], ticks: [-3, -2, -1, 0, 1, 2, 3] },
      y: { name: "probability density |ψ(x)|²", domain: [0, 0.65], ticks: [0, 0.2, 0.4, 0.6] },
    });
    const handle = (value: number, name: "a" | "b", min: number, max: number, onChange: (v: number) => void) => (
      <g>
        <line
          x1={plot.x(value)}
          y1={plot.bottom}
          x2={plot.x(value)}
          y2={plot.y(density(value)) - 14}
          stroke={COLOR.ink}
          strokeWidth={STROKE.line}
        />
        <Tex x={plot.x(value)} y={plot.y(density(value)) - 20} anchor={name === "a" ? "end" : "start"} halo="ground">
          {name}
        </Tex>
        <Handle
          axis="x"
          x={plot.x(value)}
          y={plot.bottom}
          label={`Bound ${name}`}
          value={value}
          min={min}
          max={max}
          step={STEP}
          valueText={`${name} = ${formatValue(value, 2)}`}
          fromPoint={([px]) => plot.x.invert(px)}
          onChange={onChange}
        />
      </g>
    );
    return {
      height,
      content: (
        <>
          <Area plot={plot} data={density} from={a} to={b} strong />
          <Axes plot={plot} />
          <Curve plot={plot} data={density} />
          {handle(a, "a", -LIMIT, b, setA)}
          {handle(b, "b", a, LIMIT, setB)}
        </>
      ),
    };
  };

  return (
    <Figure panel className="not-prose">
      <FigureCanvas
        role="group"
        label={`A bell-shaped probability density centered on zero, with the area between x = ${formatValue(a, 2)} and x = ${formatValue(b, 2)} shaded. That area is ${p.toFixed(3)}.`}
        draw={draw}
      />
      <Readouts
        className="mt-3 max-w-xs"
        items={[
          { label: "Bound a", value: formatValue(a, 2) },
          { label: "Bound b", value: formatValue(b, 2) },
          { label: "P(a ≤ x ≤ b)", value: p.toFixed(3) },
        ]}
      />
    </Figure>
  );
}
