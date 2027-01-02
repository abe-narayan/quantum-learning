"use client";

import { useState } from "react";
import { Readouts, Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, LevelLine } from "@/components/figure/marks";
import { Axes, Curve, Dots, plotFrame } from "@/components/figure/plot";
import { COLOR, STROKE } from "@/components/figure/spec";

/*
 * Google Quantum AI, arXiv:2408.13687: logical error per cycle of the surface
 * code memory, neural-network decoder (Table S1), and the fitted factor gained
 * per step of 2 in distance.
 */
const MEASURED = [
  [3, 6.5e-3],
  [5, 3.03e-3],
  [7, 1.43e-3],
] as const;
const LAMBDA = 2.14;

/** The fit carried through the measured distance-7 point. */
const error = (d: number) => MEASURED[2][1] * LAMBDA ** (-(d - 7) / 2);
const qubits = (d: number) => 2 * d * d - 1;

/** "7.1 × 10⁻⁷" */
function scientific(v: number) {
  const power = Math.floor(Math.log10(v));
  const digits = [...String(-power)].map((c) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(c)]).join("");
  return `${(v / 10 ** power).toFixed(1)} × 10⁻${digits}`;
}

export function LogicalErrorScaling() {
  const [d, setD] = useState(7);

  const draw = ({ width, narrow }: Frame) => {
    const w = Math.min(width, 620);
    const height = narrow ? 320 : 360;
    const plot = plotFrame({
      width: w,
      height,
      x: { name: "code distance d", domain: [3, 55], ticks: [3, 15, 27, 39, 51] },
      y: { name: "log₁₀ (logical error per cycle)", domain: [-11, -2], ticks: [-10, -8, -6, -4, -2] },
    });
    const log = (v: number) => Math.log10(error(v));
    const x = plot.x(d);
    const y = plot.y(log(d));
    return {
      height,
      content: (
        <>
          <LevelLine x1={plot.left} x2={plot.right} y={plot.y(-10)} />
          <Axes plot={plot} />
          <Curve plot={plot} data={log} from={3} to={7} />
          <Curve plot={plot} data={log} from={7} dashed label={{ text: "extrapolated", at: [29, -5.6], anchor: "start" }} />
          <Dots plot={plot} points={MEASURED.map(([at, v]) => [at, Math.log10(v)])} />
          <Label x={plot.x(9)} y={plot.y(-2.45)}>
            measured, d = 3, 5, 7
          </Label>
          <line x1={x} x2={x} y1={y} y2={plot.bottom} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          <circle cx={x} cy={y} r={7} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.curve} />
          {/* Left of the middle, well away from where the curve crosses, and
              after the slider's line so the words stay whole over it. */}
          <Label x={plot.x(5)} y={plot.y(-10) - 8} halo="panel">
            target for many applications
          </Label>
        </>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption="Each step of 2 in distance divides the error by the same factor, 2.14 on this device, while the qubit count grows as d². Beyond d = 7 the line assumes nothing new goes wrong; rare correlated faults could set a floor. The dashed level is 10⁻¹⁰: many applications need a logical error below it, and on this fit the line gets there near d = 51. A device with lower physical error rates has a larger factor and needs a smaller patch."
      credit={
        <>
          Data from Google Quantum AI,{" "}
          <a href="https://arxiv.org/abs/2408.13687" className="underline">
            Quantum error correction below the surface code threshold
          </a>
          , 2024.
        </>
      }
    >
      <div className="grid items-center gap-x-10 gap-y-5 min-[701px]:grid-cols-[minmax(0,1fr)_16rem]">
        <FigureCanvas
          label={`Logical error per cycle against code distance on a logarithmic scale: a straight falling line through measured points at distance 3, 5 and 7, extrapolated beyond. The line passes 10 to the minus 10 near distance 51. Marked: distance ${d}, ${qubits(d)} physical qubits, error ${scientific(error(d))} per cycle.`}
          draw={draw}
          widths={[350, 620]}
        />
        <div>
          <Slider label="Distance d" value={d} min={3} max={51} step={2} onChange={setD} />
          <Readouts
            className="mt-4"
            items={[
              { label: "Physical qubits, 2d² − 1", value: qubits(d).toLocaleString("en-US") },
              { label: d > 7 ? "Error per cycle, extrapolated" : "Error per cycle, fitted", value: scientific(error(d)) },
            ]}
          />
        </div>
      </div>
    </Figure>
  );
}
