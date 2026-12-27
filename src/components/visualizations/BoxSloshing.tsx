"use client";

/**
 * A particle between two walls, ψ_n = √2 sin(nπx/L). One energy level keeps the
 * same |ψ|² forever; the equal superposition of levels 1 and 2 has
 * |ψ|² = (ψ₁² + ψ₂² + 2ψ₁ψ₂ cos ωt)/2 with ω = (E₂ − E₁)/ħ, so its mean
 * position swings as L/2 − (16L/9π²) cos ωt. Time runs in periods T = 2π/ω.
 */
import { useState } from "react";
import { Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label } from "@/components/figure/marks";
import { Area, Axes, Curve, formatValue, plotFrame, StepPath } from "@/components/figure/plot";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";

const PI = Math.PI;
const psi = (n: number, x: number) => Math.SQRT2 * Math.sin(n * PI * x);
const inside = (f: (x: number) => number) => (x: number) => (x <= 0 || x >= 1 ? 0 : f(x));
const one = inside((x) => psi(1, x) ** 2);
const both = (turn: number) => {
  const c = Math.cos(2 * PI * turn);
  return inside((x) => (psi(1, x) ** 2 + psi(2, x) ** 2 + 2 * psi(1, x) * psi(2, x) * c) / 2);
};
/* ∫x|ψ|²dx in units of L. */
const meanPosition = (turn: number) => 0.5 - (16 / (9 * PI * PI)) * Math.cos(2 * PI * turn);
const px = (value: number) => Math.round(value * 100) / 100;

export function BoxSloshing() {
  const [turn, setTurn] = useState(0);
  const mean = meanPosition(turn);
  const words = `at t = ${formatValue(turn, 2)} T the superposition's mean position is ${formatValue(mean, 2)} L, and the single level's stays at 0.50 L`;

  const draw = ({ width, narrow }: Frame) => {
    const each = narrow ? width : (width - 24) / 2;
    const tall = 250;
    const height = narrow ? 2 * tall + 16 : tall;
    const frame = (at: [number, number], name: string) =>
      plotFrame({
        width: each,
        height: tall,
        at,
        x: { name: "position x / L", domain: [-0.1, 1.1], ticks: [0, 0.5, 1] },
        y: { name, domain: [0, 3.4], ticks: [0, 1, 2, 3] },
      });
    const panels = [
      { plot: frame([0, 0], "|ψ|², one level"), data: one, centre: 0.5 },
      { plot: frame(narrow ? [0, tall + 16] : [each + 24, 0], "|ψ|², two levels"), data: both(turn), centre: mean },
    ];
    return {
      height,
      content: (
        <g>
          {panels.map(({ plot, data, centre }, i) => (
            <g key={i}>
              <StepPath plot={plot} edges={[-0.1, 0, 1, 1.1]} values={[Infinity, 0, Infinity]} apparatus />
              <Area plot={plot} data={data} from={0} to={1} />
              <Axes plot={plot} />
              <line
                x1={px(plot.x(centre))}
                y1={plot.top}
                x2={px(plot.x(centre))}
                y2={plot.bottom}
                stroke={COLOR.ink}
                strokeWidth={STROKE.line}
                strokeDasharray={LEVEL_DASH}
              />
              <Curve plot={plot} data={data} from={0} to={1} />
              <Label x={px(plot.x(centre))} y={plot.top + 2} anchor="middle" halo="ground">
                ⟨x⟩
              </Label>
            </g>
          ))}
        </g>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption="A particle between two walls, in one energy level (first) and in an equal mix of the two lowest (second). Drag the time: the first density never changes, while the second moves from side to side and returns after T = h/(E₂ − E₁). The dashed line marks the average position."
    >
      <FigureCanvas label={`Two probability densities between walls: ${words}.`} draw={draw} />
      <Slider
        label="Time t, in periods T"
        className="mt-4 max-w-md font-sans"
        value={turn}
        min={0}
        max={1}
        step={0.025}
        format={(v) => `${formatValue(v, 2)} T`}
        endLabels={["0", "T"]}
        onChange={setTurn}
      />
    </Figure>
  );
}
