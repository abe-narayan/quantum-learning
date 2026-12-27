"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Leader, Tex } from "@/components/figure/marks";
import { Area, Axes, Curve, Dots, plotFrame } from "@/components/figure/plot";

/*
 * The smallest timescale ħ/(2ΔE) allowed at each energy spread, with ħ = 1,
 * and the lesson's worked numbers ΔE = 0.5, Δt = 2/3, which fall below it.
 */

const least = (spread: number) => Math.min(8, 0.5 / spread);

export function TimescaleBound() {
  const draw = ({ width, narrow }: Frame) => {
    const height = narrow ? 300 : 340;
    const plot = plotFrame({
      width,
      height,
      x: { name: "energy spread ΔE (ħ = 1)", domain: [0, 4] },
      y: { name: "timescale Δt", domain: [0, 2.5] },
    });
    return {
      height,
      content: (
        <>
          <Area plot={plot} data={least} />
          <Axes plot={plot} />
          <Curve plot={plot} data={least} />
          <Tex x={plot.x(0.42)} y={plot.y(1.75)}>
            Δt = ħ/(2ΔE)
          </Tex>
          <Label x={plot.x(2.6)} y={plot.y(1.9)} anchor="middle">
            allowed
          </Label>
          <Label x={plot.x(0.1)} y={plot.y(0.12)}>
            {narrow ? "forbidden" : "forbidden: ΔE Δt < ħ/2"}
          </Label>
          <Leader
            points={[
              [plot.x(0.5) + 5, plot.y(2 / 3) - 3],
              [plot.x(1.25), plot.y(1.08)],
            ]}
          />
          <Dots plot={plot} points={[[0.5, 2 / 3]]} ring />
          <Label x={plot.x(1.25) + 4} y={plot.y(1.08)}>
            {narrow ? "impossible: 0.5, 0.667" : "impossible: ΔE = 0.5, Δt = 0.667"}
          </Label>
        </>
      ),
    };
  };

  return (
    <Figure
      className="not-prose max-w-2xl"
      caption="The least Δt that any observable can have, for each energy spread ΔE, in units with ħ = 1. No state reaches into the shaded region. Above the curve is allowed by this bound, though a particular observable may sit well above it."
    >
      <FigureCanvas
        label="The minimum timescale plotted against the energy spread: a curve proportional to one over the spread, falling steeply from large values near zero spread and flattening toward zero. The region below the curve is shaded as forbidden. The point from the worked example, spread 0.5 and timescale 0.667, lies inside the shaded region, below the minimum of 1 at that spread."
        widths={[350, 640]}
        draw={draw}
      />
    </Figure>
  );
}
