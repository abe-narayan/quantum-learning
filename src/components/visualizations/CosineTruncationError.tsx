"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Tex, type Point } from "@/components/figure/marks";
import { Axes, Curve, Dots, plotFrame } from "@/components/figure/plot";

const polynomial = (x: number) => 1 - (x * x) / 2 + (x * x * x * x) / 24;
const SIGMAS = [0.2, 0.6, 0.9];
/** The error is drawn in thousandths. */
const error = (x: number) => (polynomial(x) - Math.cos(x)) * 1000;
const RINGS = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1].map((x): Point => [x, Math.cos(x)]);

const GAP = 32;

const draw = ({ width, narrow }: Frame) => {
  const height = narrow ? 240 : 270;
  const each = narrow ? width : (width - GAP) / 2;
  const x = { name: "x", domain: [0, 1] as const, ticks: [0, 0.5, 1] };
  const values = plotFrame({ width: each, height, x, y: { name: "value", domain: [0.5, 1], ticks: [0.5, 0.75, 1] } });
  const errors = plotFrame({
    width: each,
    height,
    at: narrow ? [0, height + 24] : [each + GAP, 0],
    x,
    y: { name: "P(x) − cos x, in thousandths", domain: [0, 1.5], ticks: [0, 0.5, 1, 1.5] },
  });
  return {
    height: narrow ? 2 * height + 24 : height,
    content: (
      <>
        <Axes plot={values} />
        <Curve plot={values} data={polynomial} />
        <Dots plot={values} points={RINGS} ring />
        <Label x={values.x(0.04)} y={values.y(0.66)}>
          line: P(x)
        </Label>
        <Label x={values.x(0.04)} y={values.y(0.66) + 22}>
          rings: cos x
        </Label>
        <Axes plot={errors} />
        <Curve plot={errors} data={error} />
        <Dots plot={errors} points={SIGMAS.map((s): Point => [s, error(s)])} />
        {SIGMAS.map((s, i) => (
          <Tex key={s} x={errors.x(s) - 6} y={errors.y(error(s)) - 10} anchor="end" halo="ground">
            {`σ_${i + 1}`}
          </Tex>
        ))}
      </>
    ),
  };
};

/** cos x, its degree-4 Taylor polynomial, and the difference between them. */
export function CosineTruncationError() {
  return (
    <Figure
      className="not-prose"
      caption="The polynomial against cos x on 0 to 1, where the singular values lie. P is even, so negative x mirrors this. The two cannot be told apart in the first plot; the second magnifies their difference a thousand times, up to 1.36 thousandths at x = 1."
    >
      <FigureCanvas
        label="Two plots for x from 0 to 1. In the first, the line P(x) passes through rings marking cos x and the two cannot be told apart. In the second, the difference P(x) minus cos x rises from zero to 0.00136 at x = 1. Dots mark the singular values 0.2, 0.6 and 0.9, where the difference is about 0.00000009, 0.00006 and 0.0007."
        draw={draw}
      />
    </Figure>
  );
}
