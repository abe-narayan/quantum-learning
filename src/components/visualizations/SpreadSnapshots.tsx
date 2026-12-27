"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label } from "@/components/figure/marks";
import { Area, Axes, Curve, plotFrame } from "@/components/figure/plot";

/* A free Gaussian with σ₀ = 1, at rest, ħ = m = 1: σ² = 1 + t²/4. */
const spread = (t: number) => Math.sqrt(1 + (t * t) / 4);
const density = (t: number) => (x: number) => {
  const s = spread(t);
  return Math.exp((-x * x) / (2 * s * s)) / (Math.sqrt(2 * Math.PI) * s);
};
const peak = (t: number) => density(t)(0);

function draw({ width, narrow }: Frame) {
  const height = narrow ? 280 : 320;
  const plot = plotFrame({
    width,
    height,
    x: { name: "position x, natural units", domain: [-7, 7], ticks: [-6, -3, 0, 3, 6] },
    y: { name: "probability density |ψ|²", domain: [0, 0.45], ticks: [0, 0.1, 0.2, 0.3, 0.4] },
  });
  const { x, y } = plot;
  /* Where each name sits: a point on its curve, to the right of the peak. */
  const names = [
    { t: 0, at: 0.75 },
    { t: 2, at: 1.7 },
    { t: 5, at: 3.6 },
  ];

  return {
    height,
    content: (
      <>
        <Area plot={plot} data={density(5)} />
        <Axes plot={plot} />
        <Curve plot={plot} data={density(0)} />
        <Curve plot={plot} data={density(2)} dashed />
        <Curve plot={plot} data={density(5)} />
        {names.map(({ t, at }) => (
          <Label key={t} x={x(at) + 6} y={y(density(t)(at)) - 6} halo="ground">
            t = {t}
          </Label>
        ))}
        <Label x={x(-7) + 8} y={y(peak(0))} halo="ground">
          {narrow ? "" : "equal areas, each 1"}
        </Label>
      </>
    ),
  };
}

/** The same free packet at t = 0, 2 and 5: lower and wider, with the same area. */
export function SpreadSnapshots() {
  return (
    <Figure
      className="not-prose"
      caption="The density of a free Gaussian packet at rest with starting width 1, in natural units (ħ = m = 1), at t = 0 (solid), t = 2 (dashed) and t = 5 (shaded). Its width is 1, then about 1.41, then about 2.69, and the peak falls from 0.40 to 0.15 so that the area stays 1."
    >
      <FigureCanvas
        label="Three bell curves centered on zero: a tall narrow one at time 0, a lower and wider dashed one at time 2, and a shaded one at time 5 that is lower and wider still. All three enclose the same area."
        draw={draw}
      />
    </Figure>
  );
}
