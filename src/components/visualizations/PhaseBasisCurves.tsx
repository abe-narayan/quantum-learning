"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Tex } from "@/components/figure/marks";
import { Axes, Curve, Dots, plotFrame, percentTick } from "@/components/figure/plot";
import { COLOR, STROKE } from "@/components/figure/spec";

/* Born-rule probabilities for (|0⟩ + e^{iφ}|1⟩)/√2. */
const plus = (phi: number) => (1 + Math.cos(phi)) / 2;
const plusI = (phi: number) => (1 + Math.sin(phi)) / 2;

/** Two phases that P(+) cannot tell apart. */
const PAIR = [Math.PI / 3, (5 * Math.PI) / 3] as const;

function draw({ width, narrow }: Frame) {
  const height = narrow ? 280 : 320;
  const plot = plotFrame({
    width,
    height,
    x: { name: "relative phase φ (radians)", domain: [0, 2 * Math.PI], unit: Math.PI },
    y: { name: "probability", format: percentTick, domain: [0, 1], ticks: [0, 0.25, 0.5, 0.75, 1] },
    right: 18,
  });
  const { x, y } = plot;

  return {
    height,
    content: (
      <>
        {PAIR.map((phi) => (
          <line key={phi} x1={x(phi)} y1={plot.top} x2={x(phi)} y2={plot.bottom} stroke={COLOR.ink} strokeWidth={STROKE.line} opacity={0.45} />
        ))}
        <Axes plot={plot} />
        <line x1={plot.left} y1={y(0.5)} x2={plot.right} y2={y(0.5)} stroke={COLOR.ink} strokeWidth={STROKE.curve} strokeDasharray="2 4" />
        <Curve plot={plot} data={plus} />
        <Curve plot={plot} data={plusI} dashed />
        {/* No halo: no line crosses these, and on math the halo of each run is
            painted over the run before it, which turned P into F. */}
        <Tex x={x(Math.PI)} y={y(0) - 10} anchor="middle">
          P(+)
        </Tex>
        <Tex x={x(Math.PI / 2)} y={y(1) - 8} anchor="middle">
          P(+i)
        </Tex>
        <Tex x={x(1.22 * Math.PI)} y={y(0.5) - 8} anchor="middle">
          P(0)
        </Tex>
        <Dots plot={plot} points={PAIR.map((phi) => [phi, plus(phi)] as const)} />
        <Dots plot={plot} points={PAIR.map((phi) => [phi, plusI(phi)] as const)} />
        <Label x={x(PAIR[0]) - 7} y={y(plus(PAIR[0])) + 20} anchor="end" halo="ground">
          0.75
        </Label>
        <Label x={x(PAIR[1]) + 7} y={y(plus(PAIR[1])) + 20} halo="ground">
          0.75
        </Label>
        <Label x={x(PAIR[0]) + 7} y={y(plusI(PAIR[0])) + 18} halo="ground">
          0.93
        </Label>
        <Label x={x(PAIR[1]) - 7} y={y(plusI(PAIR[1])) - 8} anchor="end" halo="ground">
          0.07
        </Label>
      </>
    ),
  };
}

/**
 * The three probabilities against the relative phase: P(0) is blind to it, P(+)
 * cannot tell φ from 2π − φ, and P(+i) can.
 */
export function PhaseBasisCurves() {
  return (
    <Figure
      className="not-prose"
      caption={
        <>
          P(0) (dotted), P(+) (solid) and P(+i) (long dashes) for (|0⟩ + e<sup>iφ</sup>|1⟩)/√2, computed from the formulas.
          The upright lines mark φ = π/3 and 5π/3: P(+) is 75% at both, while P(+i) is 93% at one and 7% at the other.
          These are the ideal probabilities; an experiment estimates each from many repeated runs.
        </>
      }
    >
      <FigureCanvas
        label="Three probabilities plotted against the relative phase from 0 to 2 pi. P(0) is flat at 50%. P(+) starts at 100%, falls to 0% at pi and returns to 100%. P(+i) starts at 50%, rises to 100% at pi over 2, falls to 0% at 3 pi over 2 and returns to 50%. At pi over 3 and 5 pi over 3, P(+) is 75% both times, and P(+i) is 93% and then 7%."
        draw={draw}
      />
    </Figure>
  );
}
