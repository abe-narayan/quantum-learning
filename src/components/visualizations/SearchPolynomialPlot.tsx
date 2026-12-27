"use client";

/**
 * Grover's acceptance probability as a polynomial in the number k of marked
 * items: T iterations and one checking query give p(k) = sin²((2T+1) θ) with
 * sin²θ = k/N, of degree 2T+1 in k.
 */
import { useState } from "react";
import { Readouts, Segmented, Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label } from "@/components/figure/marks";
import { Axes, Curve, Dots, formatValue, plotFrame } from "@/components/figure/plot";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";

const SIZES = ["16", "64", "256"] as const;
type Size = (typeof SIZES)[number];

const accept = (T: number, N: number, k: number) => Math.sin((2 * T + 1) * Math.asin(Math.sqrt(k / N))) ** 2;

export function SearchPolynomialPlot() {
  const [size, setSize] = useState<Size>("16");
  const [T, setT] = useState(2);
  const N = Number(size);
  const one = accept(T, N, 1);
  const degree = 2 * T + 1;

  const draw = ({ width, narrow }: Frame) => {
    const height = narrow ? 270 : 300;
    const plot = plotFrame({
      width,
      height,
      x: { name: "marked items k", domain: [0, N], ticks: narrow ? [0, N / 2, N] : [0, N / 4, N / 2, (3 * N) / 4, N] },
      y: { name: "acceptance probability p(k)", domain: [0, 1.12], ticks: [0, 0.5, 1] },
      right: 38,
    });
    const threshold = plot.y(2 / 3);
    return {
      height,
      content: (
        <>
          <line x1={plot.left} y1={threshold} x2={plot.right} y2={threshold} stroke={COLOR.ink} strokeWidth={STROKE.line} strokeDasharray={LEVEL_DASH} />
          <Axes plot={plot} />
          <Curve plot={plot} data={(k) => accept(T, N, Math.max(0, Math.min(N, k)))} />
          <Dots
            plot={plot}
            points={[
              [0, 0],
              [1, one],
            ]}
          />
          <Label x={plot.right + 6} y={threshold + 5.5}>
            2/3
          </Label>
        </>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption="Discs mark p(0) and p(1). The smallest T that lifts p(1) above 2/3 is 2, 4 and 8 for N = 16, 64 and 256, so it doubles when N grows fourfold. This curve only has to be right for k = 0 and k = 1. A polynomial for OR itself would also have to stay above 2/3 for every k from 1 to N."
    >
      <FigureCanvas
        label={`A polynomial of degree ${degree} in the number k of marked items, from 0 to ${N}, staying between 0 and 1. It is 0 at k = 0 and ${formatValue(one, 3)} at k = 1, ${one >= 2 / 3 ? "above" : "below"} the level 2/3.`}
        draw={draw}
      />
      <div className="mt-3 grid gap-x-10 gap-y-4 sm:grid-cols-2">
        <div className="flex flex-col gap-3">
          <Segmented
            label="List size N"
            options={SIZES.map((value) => ({ value, label: `N = ${value}` }))}
            value={size}
            onChange={setSize}
          />
          <Slider label="Grover iterations T" value={T} min={0} max={10} step={1} onChange={setT} />
        </div>
        <Readouts
          items={[
            { label: "Queries, T + 1", value: T + 1 },
            { label: "Degree, 2T + 1", value: degree },
            { label: "p(1)", value: formatValue(one, 3) },
          ]}
        />
      </div>
    </Figure>
  );
}
