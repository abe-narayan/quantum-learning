"use client";

import { useState } from "react";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Handle } from "@/components/figure/controls";
import { Label, LevelLine, Tex } from "@/components/figure/marks";
import { Axes, Curve, formatValue, plotFrame, StepPath } from "@/components/figure/plot";
import { COLOR, STROKE } from "@/components/figure/spec";
import { wellStates } from "./finiteWell";

const A = 1;
const V0 = 5;
const X = [-5, 5] as const;
const LEVELS = wellStates(A, V0);
const STEP = 0.05;
const MIN = -4.95;
const MAX = 3;

/** The bound level at this energy, if there is one within half a step. */
const boundAt = (energy: number) => LEVELS.find((s) => Math.abs(s.energy - energy) < STEP / 2);

/**
 * A real solution of the stationary equation at energy E. Below zero it is the
 * one that dies away on the left; above zero, the even one.
 */
function solution(energy: number) {
  const k = Math.sqrt(2 * (energy + V0));
  if (energy > 0) {
    const q = Math.sqrt(2 * energy);
    return (x: number) => {
      const out = Math.abs(x) - A;
      return out <= 0
        ? Math.cos(k * x)
        : Math.cos(k * A) * Math.cos(q * out) - (k / q) * Math.sin(k * A) * Math.sin(q * out);
    };
  }
  const bound = boundAt(energy);
  const kappa = Math.sqrt(-2 * energy);
  const inside = (x: number) => Math.cos(k * (x + A)) + (kappa / k) * Math.sin(k * (x + A));
  const slope = -k * Math.sin(2 * k * A) + kappa * Math.cos(2 * k * A);
  // Past the right wall, the parts that grow and that die away.
  const grows = bound ? 0 : (inside(A) + slope / kappa) / 2;
  const dies = bound ? inside(A) : (inside(A) - slope / kappa) / 2;
  return (x: number) => {
    if (x < -A) return Math.exp(kappa * (x + A));
    if (x <= A) return inside(x);
    return grows * Math.exp(kappa * (x - A)) + dies * Math.exp(-kappa * (x - A));
  };
}

export function BoundAndFree() {
  const [energy, setEnergy] = useState(LEVELS[1].energy);
  const bound = energy > 0 ? undefined : boundAt(energy);
  const psi = solution(energy);
  // Scaled so that its largest value inside the well is 1.
  const peak = Math.max(...Array.from({ length: 101 }, (_, i) => Math.abs(psi(-A + (i / 50) * A))));
  const shown = formatValue(energy, bound && bound.energy > -0.01 ? 3 : 2);
  const verdict =
    energy > 0
      ? "ψ keeps oscillating on both sides. This is a scattering state, and every E above 0 has one."
      : bound
        ? `ψ dies away on both sides${bound.energy > -0.01 ? ", here so slowly that most of each tail lies beyond this plot" : ""}. This is a bound state, ${bound.even ? "even" : "odd"} about the center.`
        : "ψ grows without limit on the right. No state has this energy.";

  const draw = ({ width }: Frame) => {
    const right = 62;
    const lower = plotFrame({
      width,
      height: 290,
      at: [0, 190],
      x: { name: "position x, natural units", domain: X },
      y: { name: "energy, natural units", domain: [-5.6, 3.4] },
      right,
    });
    const panel = (indent: number) =>
      plotFrame({
        width: width - indent,
        height: 210,
        at: [indent, 0],
        x: { name: "position x, natural units", domain: X },
        y: { name: "ψ(x), height rescaled", domain: [-1.6, 1.6], ticks: [-1, 0, 1] },
        right,
      });
    const upper = panel(lower.left - panel(0).left);
    const y = lower.y(energy);
    const walls = [-A, A].map((x) => (
      <line key={x} x1={upper.x(x)} y1={upper.top} x2={upper.x(x)} y2={upper.bottom} stroke={COLOR.ink} strokeWidth={STROKE.line} opacity={0.5} />
    ));

    return {
      height: 480,
      content: (
        <>
          {walls}
          <Axes plot={upper} xName={false} />
          <Curve plot={upper} data={(x) => psi(x) / peak} />

          <rect x={lower.left} y={lower.top} width={lower.right - lower.left} height={lower.y(0) - lower.top} fill={COLOR.fill} />
          <Label x={(lower.left + lower.right) / 2} y={lower.y(2.6)} anchor="middle">
            continuum, every E &gt; 0
          </Label>
          <Axes plot={lower} />
          <StepPath plot={lower} edges={[X[0], -A, A, X[1]]} values={[0, -V0, 0]} />
          {LEVELS.map((s, n) => (
            <g key={n}>
              <LevelLine x1={lower.left} x2={lower.right} y={lower.y(s.energy)} />
              <Tex x={lower.right + 8} y={lower.y(s.energy) + 6}>
                {formatValue(s.energy, n === 2 ? 3 : 2)}
              </Tex>
            </g>
          ))}
          <line x1={lower.left} y1={y} x2={lower.right} y2={y} stroke={COLOR.ink} strokeWidth={STROKE.curve} />
          {/* Under the line where a level runs just above it. */}
          <Tex
            x={lower.x(2.2)}
            y={LEVELS.some((s) => s.energy > energy && y - lower.y(s.energy) < 26) ? y + 20 : y - 8}
            halo="ground"
          >
            {`E = ${shown}`}
          </Tex>
          <Handle
            axis="y"
            x={lower.x(-3.6)}
            y={y}
            label="Energy E"
            value={energy}
            min={MIN}
            max={MAX}
            step={STEP}
            valueText={`E = ${shown}. ${verdict}`}
            fromPoint={([, py]) => lower.y.invert(py)}
            onChange={(next) => setEnergy(boundAt(next)?.energy ?? next)}
          />
        </>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption="A well with a = 1 and V₀ = 5. Drag the energy line. Below zero, ψ dies away on both sides at three energies only; above zero it stays bounded at every energy. ψ is built to die away on the left below zero, and above zero one of the two solutions at each energy is drawn. The third level lies 0.002 below zero, too close to separate from it at this scale."
    >
      <FigureCanvas
        role="group"
        label="Above, the wavefunction at the chosen energy; below, a finite well of half-width 1 and depth 5 with dashed levels at −4.30, −2.31 and −0.002 and a shaded continuum above zero. At a dashed level the wavefunction dies away on both sides, at the highest one so slowly that it has fallen only a little at the edges of the plot. Between levels it runs off the top or bottom of the plot on the right. Above zero it oscillates across the whole width."
        draw={draw}
      />
      <p className="mt-3 min-h-12 font-sans text-t2">{verdict}</p>
    </Figure>
  );
}
