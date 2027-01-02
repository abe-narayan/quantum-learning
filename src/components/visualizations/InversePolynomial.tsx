"use client";

import { useState } from "react";
import { Slider, Readouts } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Tex } from "@/components/figure/marks";
import { Axes, Curve, plotFrame } from "@/components/figure/plot";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";

const EPSILON = 0.01;
const exponent = (delta: number) => Math.ceil(Math.log(1 / EPSILON) / (delta * delta));

/* δ/(2x) (1 − (1 − x²)^b): odd, of degree 2b − 1, and zero at x = 0. */
const bounded = (delta: number) => {
  const b = exponent(delta);
  return (x: number) => (x === 0 ? 0 : (delta / (2 * x)) * (1 - Math.pow(1 - x * x, b)));
};
const inverse = (x: number) => 1 / x;

const draw =
  (delta: number) =>
  ({ width, narrow }: Frame) => {
    const height = narrow ? 300 : 340;
    const plot = plotFrame({
      width,
      height,
      x: { name: "x", domain: [-1, 1], ticks: [-1, -0.5, 0, 0.5, 1] },
      y: { name: "value", domain: [-1.5, 1.5], ticks: [-1, 0, 1] },
    });
    const target = (x: number) => delta / (2 * x);
    return {
      height,
      content: (
        <>
          <rect
            x={plot.x(-delta)}
            y={plot.top}
            width={plot.x(delta) - plot.x(-delta)}
            height={plot.bottom - plot.top}
            fill={COLOR.fill}
          />
          {[1, -1].map((level) => (
            <line
              key={level}
              x1={plot.left}
              x2={plot.right}
              y1={plot.y(level)}
              y2={plot.y(level)}
              stroke={COLOR.ink}
              strokeWidth={STROKE.line}
              strokeDasharray={LEVEL_DASH}
            />
          ))}
          <Axes plot={plot} />
          <Curve plot={plot} data={inverse} from={0.5} dashed />
          <Curve plot={plot} data={inverse} to={-0.5} dashed />
          {/* The target inside the window, where P leaves it. */}
          {[1, -1].map((side) => (
            <path
              key={side}
              d={Array.from({ length: 25 }, (_, i) => {
                const x = side * (delta / 3 + ((delta - delta / 3) * i) / 24);
                return `${i ? "L" : "M"}${plot.x(x).toFixed(2)} ${plot.y(target(x)).toFixed(2)}`;
              }).join("")}
              fill="none"
              stroke={COLOR.ink}
              strokeWidth={STROKE.curve}
              strokeDasharray="2 4"
            />
          ))}
          <Curve plot={plot} data={bounded(delta)} />
          <Tex x={plot.x(0.78)} y={plot.y(1.38)} halo="ground">
            1/x
          </Tex>
          <Tex x={plot.x(delta / 3) - 8} y={plot.y(1.25)} anchor="end">
            δ/(2x)
          </Tex>
          <Tex x={plot.x(0.55)} y={plot.y(delta / 1.1) - 10} halo="ground">
            P(x)
          </Tex>
          <Label x={plot.left + 6} y={plot.y(1) - 8}>
            bound 1
          </Label>
          <Tex x={plot.x(delta) + 8} y={plot.bottom - 10}>
            |x| &lt; δ
          </Tex>
        </>
      ),
    };
  };

/** A bounded odd polynomial that follows δ/(2x) outside the window |x| < δ. */
export function InversePolynomial() {
  const [delta, setDelta] = useState(0.2);
  const degree = 2 * exponent(delta) - 1;
  return (
    <Figure
      panel
      className="not-prose"
      caption="One simple choice, P(x) = δ/(2x) (1 − (1 − x²)ᵇ) with b = ⌈ln(1/0.01)/δ²⌉, which is within 0.01 of δ/(2x) outside the shaded window. It is not the lowest-degree choice. The dotted line is δ/(2x) inside the window, where P turns back to zero. The dashed curve 1/x passes 1 and runs off the plot."
    >
      <FigureCanvas
        label={`For x from -1 to 1 with window half-width ${delta}, an odd polynomial of degree ${degree} follows δ over 2x outside the window, passes through zero inside it and stays between -1 and 1. The curve 1/x is at least 1 in size everywhere and leaves the plot.`}
        draw={draw(delta)}
      />
      <div className="mt-4 grid gap-x-9 gap-y-3 @xl:grid-cols-2">
        <Slider label="Window half-width δ" value={delta} min={0.1} max={0.4} step={0.02} onChange={setDelta} />
        <Readouts items={[{ label: "Polynomial degree 2b − 1", value: degree }]} />
      </div>
    </Figure>
  );
}
