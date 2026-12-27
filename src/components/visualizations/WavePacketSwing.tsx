"use client";

import { useState } from "react";
import { Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Tex } from "@/components/figure/marks";
import { Area, Axes, Curve, plotFrame, type Plot } from "@/components/figure/plot";
import { COLOR, STROKE } from "@/components/figure/spec";

/* m = ω = ħ = 1 throughout. */
const ALPHA = 1.5;
const ROOT_PI = Math.sqrt(Math.PI);

/** |ψ(x, t)|² of the coherent state with real α = 1.5, at phase ωt. */
export const coherentDensity = (x: number, phase: number) =>
  Math.exp(-((x - Math.SQRT2 * ALPHA * Math.cos(phase)) ** 2)) / ROOT_PI;

/** |ψ₂(x)|²: the second excited state, the same at every time. */
export const numberDensity = (x: number) => ((4 * x * x - 2) ** 2 * Math.exp(-x * x)) / (8 * ROOT_PI);

const PANEL = 210;

export function WavePacketSwing({ ariaLabel }: { ariaLabel: string }) {
  const [steps, setSteps] = useState(0);
  const phase = (steps * Math.PI) / 12;

  const draw = ({ width, narrow }: Frame) => {
    const frame = (top: number): Plot =>
      plotFrame({
        width,
        height: PANEL,
        x: { name: "x, natural units", domain: [-5, 5], ticks: [-4, -2, 0, 2, 4] },
        y: { name: "probability density", domain: [0, 0.62], ticks: [0, 0.2, 0.4, 0.6] },
        at: [0, top],
      });
    const upper = frame(22);
    const lower = frame(PANEL + 54);
    const mean = Math.SQRT2 * ALPHA * Math.cos(phase);
    const panel = (plot: Plot, data: (x: number) => number, title: string, xName: boolean) => {
      // The well, drawn for its shape: half x squared, scaled into the panel.
      const well = Array.from({ length: 101 }, (_, i) => -5 + i / 10)
        .map((x, i) => `${i ? "L" : "M"}${plot.x(x).toFixed(1)} ${plot.y((x * x) / 2 / 21).toFixed(1)}`)
        .join("");
      return (
        <g>
          <Label x={width / 2} y={plot.at[1] - 4} anchor="middle">
            {title}
          </Label>
          <path d={well} fill="none" stroke={COLOR.ink} strokeWidth={STROKE.line} opacity={0.35} />
          <Area plot={plot} data={data} />
          <Axes plot={plot} xName={xName} yName={!narrow || plot.at[1] < 100} />
          <Curve plot={plot} data={data} />
        </g>
      );
    };

    return {
      height: 2 * PANEL + 58,
      content: (
        <>
          {panel(upper, (x) => coherentDensity(x, phase), "coherent state, α = 1.5", false)}
          {panel(lower, numberDensity, "number state n = 2", true)}
          <circle cx={upper.x(mean)} cy={upper.bottom} r={5} fill={COLOR.ink} />
          <Tex x={upper.x(mean)} y={upper.bottom + 40} anchor="middle" halo="ground">
            ⟨x⟩
          </Tex>
        </>
      ),
    };
  };

  return (
    <Figure
      panel
      caption="The thin parabola is the oscillator well, drawn for its shape and not to the density scale. Over a period the coherent packet crosses the well and returns without changing width. The number state's density stays put."
    >
      <div className="grid gap-4">
        <FigureCanvas label={ariaLabel} draw={draw} />
        <Slider
          label="Time, in periods"
          value={steps}
          min={0}
          max={24}
          step={1}
          format={(v) => (v / 24).toFixed(2)}
          onChange={setSteps}
          className="max-w-96"
        />
      </div>
    </Figure>
  );
}
