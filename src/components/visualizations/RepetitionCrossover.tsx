"use client";

import { useState } from "react";
import { Handle, Readouts } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Axes, Curve, Dots, plotFrame, percentTick } from "@/components/figure/plot";
import { COLOR, STROKE } from "@/components/figure/spec";

/** Two or three of three independent flips: 3p²(1 − p) + p³. */
const encoded = (p: number) => 3 * p * p - 2 * p * p * p;

const percent = (v: number) => `${(v * 100).toFixed((v > 0 && v < 0.01) || (v > 0.999 && v < 1) ? 3 : 1)}%`;

export function RepetitionCrossover() {
  const [p, setP] = useState(0.2);

  const draw = ({ width, narrow }: Frame) => {
    const w = Math.min(width, 620);
    const height = narrow ? 320 : 360;
    const plot = plotFrame({
      width: w,
      height,
      x: { name: "flip probability per qubit, p", format: percentTick, domain: [0, 1] },
      y: { name: "failure probability", format: percentTick, domain: [0, 1] },
    });
    const x = plot.x(p);
    return {
      height,
      content: (
        <>
          <Axes plot={plot} />
          <Curve plot={plot} data={(v) => v} dashed label={{ text: "bare qubit", at: [0.66, 0.54], anchor: "start" }} />
          <Curve plot={plot} data={encoded} label={{ text: "three-qubit code", at: [0.72, 0.9], anchor: "end" }} />
          <line x1={x} x2={x} y1={plot.bottom} y2={plot.y(Math.max(p, encoded(p)))} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          <Dots plot={plot} points={[[p, p]]} ring />
          <Dots plot={plot} points={[[p, encoded(p)]]} />
          <circle cx={plot.x(0.5)} cy={plot.y(0.5)} r={9} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.outline} />
          <text x={plot.x(0.47)} y={plot.y(0.57)} textAnchor="end" fill={COLOR.ink}>
            equal at p = ½
          </text>
          <Handle
            x={x}
            y={plot.bottom}
            axis="x"
            label="Flip probability per qubit"
            value={p}
            min={0}
            max={1}
            step={0.01}
            valueText={`p = ${p.toFixed(2)}, bare qubit ${percent(p)}, three-qubit code ${percent(encoded(p))}`}
            fromPoint={([px]) => plot.x.invert(px)}
            onChange={setP}
          />
        </>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption="Drag the handle on the p axis. The code fails when two or three qubits flip, so it beats a bare qubit only below p = ½. The checks and the correction are taken to be perfect here; with faulty ones the crossover sits far lower."
    >
      <div className="grid items-center gap-x-10 gap-y-5 min-[701px]:grid-cols-[minmax(0,1fr)_15rem]">
        <FigureCanvas
          role="group"
          label="Failure probability against the flip probability p. A bare qubit fails with probability p, the three-qubit code with 3p squared minus 2p cubed. The curves cross at one half; below it the code fails less often than the bare qubit."
          draw={draw}
          widths={[350, 620]}
        />
        <Readouts
          items={[
            { label: "p", value: p.toFixed(2) },
            { label: "Bare qubit fails", value: percent(p) },
            { label: "Code fails", value: percent(encoded(p)) },
          ]}
        />
      </div>
    </Figure>
  );
}
