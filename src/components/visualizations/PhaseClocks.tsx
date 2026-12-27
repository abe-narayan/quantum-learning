"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label } from "@/components/figure/marks";
import { Axes, Curve, plotFrame } from "@/components/figure/plot";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";

/* ω₀ = 1, cone half-angle 60°, one loop in a time T, so ω = 2π/T. */
const COS = 0.5;
const T_MAX = 40;
/** Below this the field turns at more than half the splitting. */
const FAST = 4 * Math.PI;

/** Adiabatic dynamical phase, ω₀T/2. */
export const dynamicalPhase = (T: number) => T / 2;
/** Adiabatic Berry phase, π(1 − cos θ). */
export const adiabaticPhase = Math.PI * (1 - COS);
/** Geometric phase of the state that returns to itself after one turn, π(1 − cos θ′). */
export function cyclicPhase(T: number) {
  if (T <= 0) return 0;
  const x = (2 * Math.PI) / T;
  return Math.PI * (1 - (COS + x) / Math.sqrt(1 + 2 * x * COS + x * x));
}

const ARIA =
  "Two graphs against loop duration T from 0 to 40. In the upper one the dynamical phase rises in a straight line to 20 radians. In the lower one the geometric phase of the returning state climbs from zero toward the dashed level pi over 2, reaching about 1.24 radians at T equals 40. The range below T equals 4 pi, where the field turns too fast to be adiabatic, is shaded.";

function draw({ width, narrow }: Frame) {
  const upperHeight = narrow ? 200 : 220;
  const lowerHeight = narrow ? 210 : 230;
  const x = { name: "loop duration T, in units of 1/ω₀", domain: [0, T_MAX] as const };
  const lower = plotFrame({
    width,
    height: lowerHeight,
    x,
    y: { name: "geometric phase magnitude, rad", domain: [0, 1.9], ticks: [0, Math.PI / 4, Math.PI / 2], unit: Math.PI },
    at: [0, upperHeight - 12],
  });
  const upperAxes = {
    height: upperHeight,
    x,
    y: { name: "dynamical phase, rad", domain: [0, 20] as const, ticks: [0, 5, 10, 15, 20] },
  };
  // Both time axes start at the same x, though their tick labels differ in width.
  const inset = lower.left - plotFrame({ ...upperAxes, width }).left;
  const upper = plotFrame({ ...upperAxes, width: width - inset, at: [inset, 0] });
  const shade = (plot: typeof upper) => (
    <rect x={plot.x(0)} y={plot.top} width={plot.x(FAST) - plot.x(0)} height={plot.bottom - plot.top} fill={COLOR.fill} />
  );

  return {
    height: upperHeight + lowerHeight - 12,
    content: (
      <>
        {shade(upper)}
        {shade(lower)}
        <line
          x1={lower.left}
          y1={lower.y(adiabaticPhase)}
          x2={lower.right}
          y2={lower.y(adiabaticPhase)}
          stroke={COLOR.ink}
          strokeWidth={STROKE.line}
          strokeDasharray={LEVEL_DASH}
        />
        <Axes plot={upper} xName={false} />
        <Axes plot={lower} />
        <Curve plot={upper} data={dynamicalPhase} />
        <Curve plot={lower} data={cyclicPhase} />
        <Label x={upper.x(26)} y={upper.y(dynamicalPhase(26)) - 12} anchor="end" halo="ground">
          ω₀T/2
        </Label>
        <Label x={lower.right} y={lower.y(adiabaticPhase) - 8} anchor="end" halo="ground">
          adiabatic value π/2
        </Label>
        <Label x={lower.x(24)} y={lower.y(cyclicPhase(24)) + 24} halo="ground">
          returning state
        </Label>
        {/* Between the dashed level above and the curve below. */}
        <Label x={(lower.x(0) + lower.x(FAST)) / 2} y={lower.y(1.1)} anchor="middle">
          too fast
        </Label>
      </>
    ),
  };
}

export function PhaseClocks() {
  return (
    <Figure caption="The θ = 60° loop with ω₀ = 1. Shaded: T < 4π, where the field turns at more than ω₀/2 and the adiabatic formulas do not describe a real loop. The upper curve is the adiabatic formula ω₀T/2. The lower one is the exact geometric phase of the state that returns to itself after one turn, which approaches π/2 with corrections of order 1/T.">
      <FigureCanvas label={ARIA} draw={draw} widths={[350, 640]} />
    </Figure>
  );
}
