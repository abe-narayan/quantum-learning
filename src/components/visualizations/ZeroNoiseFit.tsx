"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label } from "@/components/figure/marks";
import { Axes, Curve, Dots, plotFrame, type Plot } from "@/components/figure/plot";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";

/** The decay (1 − p)^λ, and the straight line through its values at λ = 1 and 3. */
export function ZeroNoiseFit({ p }: { p: number }) {
  const exact = (lambda: number) => (1 - p) ** lambda;
  const [one, three] = [exact(1), exact(3)];
  const zero = 1.5 * one - 0.5 * three;
  const fit = (lambda: number) => zero + ((three - one) / 2) * lambda;

  const lines = (plot: Plot) => (
    <>
      <line
        x1={plot.left}
        x2={plot.right}
        y1={plot.y(1)}
        y2={plot.y(1)}
        stroke={COLOR.ink}
        strokeWidth={STROKE.line}
        strokeDasharray={LEVEL_DASH}
      />
      <Axes plot={plot} zero={false} />
      <Curve plot={plot} data={exact} />
      <Curve plot={plot} data={fit} dashed />
    </>
  );

  const draw = ({ width, narrow }: Frame) => {
    const half = narrow ? width : Math.floor((width - 32) / 2);
    const whole = plotFrame({
      width: half,
      height: 270,
      x: { name: "noise level λ", domain: [0, 3.3], ticks: [0, 1, 2, 3] },
      y: { name: "⟨Z⟩", domain: [0.84, 1.02], ticks: [0.85, 0.9, 0.95, 1] },
    });
    const close = plotFrame({
      width: half,
      height: 270,
      at: narrow ? [0, 290] : [half + 32, 0],
      x: { name: "λ, near zero", domain: [0, 0.6], ticks: [0, 0.2, 0.4, 0.6] },
      y: { name: "⟨Z⟩, magnified", domain: [0.966, 1.006], ticks: [0.97, 0.98, 0.99, 1] },
    });
    return {
      height: narrow ? 560 : 270,
      content: (
        <>
          {lines(whole)}
          <Dots plot={whole} points={[[1, one]]} />
          <Dots plot={whole} points={[[3, three]]} ring />
          <Label x={whole.x(1) + 6} y={whole.y(one) - 10} halo="ground">
            {one.toFixed(4)}
          </Label>
          <Label x={whole.x(3)} y={whole.y(three) - 14} anchor="middle" halo="ground">
            {three.toFixed(4)}
          </Label>
          {lines(close)}
          <Dots plot={close} points={[[0, zero]]} ring />
          <Label x={close.x(0) + 8} y={close.y(zero) + 46} halo="ground">
            {zero.toFixed(4)}
          </Label>
          <Label x={close.right} y={close.y(1) - 8} anchor="end">
            ideal, 1
          </Label>
        </>
      ),
    };
  };

  return (
    <Figure
      className="not-prose"
      caption={`The exact decay (solid curve), which no experiment sees, and the straight line through the two measured points (long dashes): the filled dot is the circuit as written, the ring at λ = 3 the folded one. The second plot magnifies the region near λ = 0, where the line arrives at ${zero.toFixed(4)} and the curve at 1.`}
    >
      <FigureCanvas
        label={`The exact decay of the Z expectation value with noise level, with measured points ${one.toFixed(4)} at noise level 1 and ${three.toFixed(4)} at level 3. A straight line through them reaches ${zero.toFixed(4)} at level zero, just under the ideal value 1 that the curve reaches.`}
        draw={draw}
        widths={[350, 760]}
      />
    </Figure>
  );
}
