"use client";

/**
 * The adversary bound √N for one marked item, against the list size N, with
 * Grover's iteration counts and a fixed query count k that the reader sets.
 */
import { useState } from "react";
import { Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, type Point } from "@/components/figure/marks";
import { Axes, Curve, Dots, plotFrame } from "@/components/figure/plot";
import { LEVEL_DASH, COLOR, STROKE } from "@/components/figure/spec";
import { optimalGroverIterations } from "@/lib/quantum/grover";

const END = 1024;
const QUBITS = [4, 6, 8, 10];
const BOUND: Point[] = QUBITS.map((n) => [2 ** n, Math.sqrt(2 ** n)] as const);
const GROVER: Point[] = QUBITS.map((n) => [2 ** n, optimalGroverIterations(n)] as const);

export function QueryGrowthPlot() {
  const [k, setK] = useState(8);
  const crossing = k * k;

  const draw = ({ width, narrow }: Frame) => {
    const height = narrow ? 320 : 360;
    const plot = plotFrame({
      width,
      height,
      x: { name: "list size N", domain: [0, END], ticks: narrow ? [0, 512, 1024] : [0, 256, 512, 768, 1024] },
      y: { name: "queries", domain: [0, 34], ticks: [0, 8, 16, 24, 32] },
      right: 62,
    });
    const level = plot.y(k);
    const at = plot.x(crossing);
    return {
      height,
      content: (
        <>
          <line x1={plot.left} y1={level} x2={plot.right} y2={level} stroke={COLOR.ink} strokeWidth={STROKE.line} strokeDasharray={LEVEL_DASH} />
          <line x1={at} y1={level} x2={at} y2={plot.bottom} stroke={COLOR.ink} strokeWidth={STROKE.line} strokeDasharray={LEVEL_DASH} />
          <Axes plot={plot} />
          <Curve plot={plot} data={Math.sqrt} />
          <Dots plot={plot} points={BOUND} />
          <Dots plot={plot} points={GROVER} ring />
          <circle cx={at} cy={level} r={6.5} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.curve} />
          <Label x={plot.right + 6} y={level + 5.5}>
            {`k = ${k}`}
          </Label>
          <Label x={plot.x(620)} y={plot.y(27.5)} anchor="end" halo="panel">
            √N, adversary bound
          </Label>
          <Label x={plot.right} y={plot.y(25) + 26} anchor="end" halo="panel">
            Grover circuit
          </Label>
        </>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption="Filled discs: the adversary bound √N at N = 16, 64, 256 and 1024. Rings: the iterations of the success-maximizing Grover circuit there, 3, 6, 12 and 25. The curve sets the suppressed constant to 1. A smaller constant c moves the crossing out to N = (k/c)², and the line is still crossed."
    >
      <FigureCanvas
        label={`Queries against list size N from 0 to 1024. The square root of N rises to 32, and Grover's iteration counts at N = 16, 64, 256 and 1024 are 3, 6, 12 and 25. A level line at a fixed count of ${k} queries is crossed by the square root curve at N = ${crossing}.`}
        draw={draw}
      />
      <div className="mt-3 max-w-measure">
        <Slider label="Fixed query count k" value={k} min={1} max={30} step={1} onChange={setK} />
        <p className="mt-2" aria-live="polite">
          √N reaches {k} at N = {crossing}.
        </p>
      </div>
    </Figure>
  );
}
