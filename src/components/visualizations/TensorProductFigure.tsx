"use client";

/**
 * The tensor product of two real qubit states, built the way the definition
 * reads: the second pair of bars copied once under each amplitude of the first
 * and scaled by it.
 */
import { useState } from "react";
import { Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label } from "@/components/figure/marks";
import { Axes, Bars, formatValue, plotFrame } from "@/components/figure/plot";
import { COLOR, STROKE } from "@/components/figure/spec";

type Pair = readonly [number, number];

const qubit = (degrees: number): Pair => [Math.cos((degrees * Math.PI) / 360), Math.sin((degrees * Math.PI) / 360)];

/** A signed amplitude to two places. */
const amplitude = (value: number) => {
  const text = formatValue(value, 2);
  return value > 0 && Number(value.toFixed(2)) !== 0 ? `+${text}` : text;
};

const PANEL = 212;
const Y = { domain: [-1, 1] as [number, number], ticks: [-1, 0, 1] };

function drawing(a: Pair, b: Pair, { width, narrow }: Frame) {
  const gap = narrow ? 12 : 28;
  const single = narrow ? (width - gap) / 2 : (width - 2 * gap) / 4;
  const product = narrow ? width : width - 2 * single - 2 * gap;
  const factor = (values: Pair, name: string, x: number) => {
    const plot = plotFrame({ width: single, height: PANEL, at: [x, 0], x: { name: "" }, y: { name, ...Y } });
    return (
      <>
        <Axes plot={plot} xName={false} />
        <Bars plot={plot} kind="outcome" values={values} />
      </>
    );
  };
  const at: [number, number] = narrow ? [0, PANEL + 8] : [2 * single + 2 * gap, 0];
  const plot = plotFrame({ width: product, height: PANEL, at, x: { name: "" }, y: { name: "A ⊗ B", ...Y } });
  const room = (plot.right - plot.left) / 4;
  const bracketY = at[1] + PANEL + 2;
  const values = [a[0] * b[0], a[0] * b[1], a[1] * b[0], a[1] * b[1]];
  return {
    height: at[1] + PANEL + 34,
    content: (
      <>
        {factor(a, "qubit A", 0)}
        {factor(b, "qubit B", single + gap)}
        <Axes plot={plot} xName={false} />
        <Bars plot={plot} kind="register" values={values} labels={["00", "01", "10", "11"]} format={amplitude} />
        {a.map((scale, i) => {
          const from = plot.left + 2 * i * room + 6;
          const to = from + 2 * room - 12;
          return (
            <g key={i}>
              <path
                d={`M${from} ${bracketY - 6}V${bracketY}H${to}V${bracketY - 6}`}
                fill="none"
                stroke={COLOR.ink}
                strokeWidth={STROKE.line}
              />
              <Label x={(from + to) / 2} y={bracketY + 22} anchor="middle">
                {`${amplitude(scale)} × B`}
              </Label>
            </g>
          );
        })}
      </>
    ),
  };
}

export function TensorProductFigure() {
  const [degreesA, setA] = useState(60);
  const [degreesB, setB] = useState(120);
  const a = qubit(degreesA);
  const b = qubit(degreesB);
  const pair = (values: Pair) => `${amplitude(values[0])} on 0 and ${amplitude(values[1])} on 1`;
  const product = [a[0] * b[0], a[0] * b[1], a[1] * b[0], a[1] * b[1]].map(amplitude);

  return (
    <Figure
      panel
      className="not-prose"
      caption="The product has one pair of bars for each amplitude of qubit A, and each pair is qubit B’s two bars scaled by that amplitude. Each qubit here is cos(θ/2) on 0 and sin(θ/2) on 1. Only real amplitudes are drawn; complex ones multiply the same way."
    >
      <FigureCanvas
        role="img"
        draw={(frame) => drawing(a, b, frame)}
        label={`Qubit A has amplitudes ${pair(a)}. Qubit B has ${pair(b)}. Their tensor product has amplitudes ${product.join(", ")} on 00, 01, 10 and 11: B's two bars scaled by ${amplitude(a[0])}, then B's two bars scaled by ${amplitude(a[1])}.`}
      />
      <div className="mt-4 grid gap-x-10 gap-y-3 sm:grid-cols-2">
        <Slider label="Qubit A, angle θ" value={degreesA} min={-180} max={180} step={5} unit="°" onChange={setA} />
        <Slider label="Qubit B, angle θ" value={degreesB} min={-180} max={180} step={5} unit="°" onChange={setB} />
      </div>
    </Figure>
  );
}
