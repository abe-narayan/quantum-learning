"use client";

/**
 * A Gaussian trial on a well whose ground state is not Gaussian, H = p²/2 + x⁴
 * (m = ħ = 1). The reader drags the width: the trial energy 1/(8σ²) + 3σ⁴
 * never reaches the exact level, which comes from diagonalizing H on a grid.
 */
import { useState } from "react";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Handle, Readouts, Slider } from "@/components/figure/controls";
import { Label, LevelLine } from "@/components/figure/marks";
import { Axes, Curve, plotFrame } from "@/components/figure/plot";
import { COLOR, EXTENSION_OPACITY, STROKE } from "@/components/figure/spec";
import { groundState1D } from "./groundState1D";

const exact = groundState1D((x) => x ** 4, 5, 0.005);

/** ⟨T⟩ + ⟨V⟩ for ψ ∝ exp(−x²/4σ²): ⟨p²⟩/2 = 1/(8σ²) and ⟨x⁴⟩ = 3σ⁴. */
const trialEnergy = (s: number) => 1 / (8 * s * s) + 3 * s ** 4;
const BEST = 48 ** (-1 / 6);

const trial = (s: number) => (x: number) => (2 * Math.PI * s * s) ** -0.25 * Math.exp((-x * x) / (4 * s * s));
const exactAt = (x: number) => exact.psi[Math.min(exact.psi.length - 1, Math.max(0, Math.round((x - exact.x[0]) / 0.005)))];

const MIN = 0.4;
const MAX = 0.7;
const STEP = 0.005;

export function GaussianQuarticTrial() {
  const [sigma, setSigma] = useState(0.45);
  const energy = trialEnergy(sigma);
  const gauss = trial(sigma);

  const draw = ({ width, narrow }: Frame) => {
    const panel = narrow ? width : (width - 40) / 2;
    const height = narrow ? 240 : 300;
    const waves = plotFrame({
      width: panel,
      height,
      x: { name: "position x, natural units", domain: [-2, 2], ticks: [-2, -1, 0, 1, 2] },
      y: { name: "wavefunction ψ(x)", domain: [0, 1.15], ticks: [0, 0.5, 1] },
    });
    const energies = plotFrame({
      width: panel,
      height,
      at: narrow ? [0, height + 24] : [panel + 40, 0],
      x: { name: "trial width σ", domain: [MIN, MAX], ticks: [0.4, 0.5, 0.6, 0.7] },
      /* Low enough that the knob on the axis passes under the exact level's name. */
      y: { name: "energy, natural units", domain: [0.62, 1], ticks: [0.7, 0.8, 0.9, 1] },
    });
    const at = energies.x(sigma);
    /* A key, since the two curves swap which one is outside as the width changes. */
    const key = waves.x(0.85);

    return {
      height: narrow ? 2 * height + 24 : height,
      content: (
        <>
          <Axes plot={waves} />
          <Curve plot={waves} data={exactAt} />
          <Curve plot={waves} data={gauss} dashed />
          <line x1={key} y1={waves.y(1.1)} x2={key + 26} y2={waves.y(1.1)} stroke={COLOR.ink} strokeWidth={STROKE.curve} />
          <Label x={key + 34} y={waves.y(1.1) + 5}>
            exact
          </Label>
          <line x1={key} y1={waves.y(0.95)} x2={key + 26} y2={waves.y(0.95)} stroke={COLOR.ink} strokeWidth={STROKE.curve} strokeDasharray="10 5" />
          <Label x={key + 34} y={waves.y(0.95) + 5}>
            trial
          </Label>

          <LevelLine x1={energies.left} x2={energies.right} y={energies.y(exact.energy)} />
          {/* Above its line at the right, where the curve is well clear of it. */}
          <Label x={energies.right} y={energies.y(exact.energy) - 8} anchor="end">
            exact E₀
          </Label>
          <Axes plot={energies} />
          <Curve plot={energies} data={trialEnergy} label={{ text: "E(σ)", at: [0.66, trialEnergy(0.66) + 0.02], anchor: "end" }} />
          <line x1={at} y1={energies.y(energy)} x2={at} y2={energies.bottom} stroke={COLOR.ink} strokeWidth={STROKE.line} opacity={EXTENSION_OPACITY} />
          <circle cx={at} cy={energies.y(energy)} r={5} fill={COLOR.ink} />
          <Handle
            axis="x"
            x={at}
            y={energies.bottom}
            label="Trial width"
            value={sigma}
            min={MIN}
            max={MAX}
            step={STEP}
            valueText={`width ${sigma.toFixed(3)}, trial energy ${energy.toFixed(4)}`}
            fromPoint={([px]) => energies.x.invert(px)}
            onChange={setSigma}
          />
        </>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption={
        <>
          A Gaussian trial (dashed) against the true ground state (solid) of <i>H</i> = <i>p</i>²/2 + <i>x</i>⁴. Change the
          width σ: the trial energy bottoms out at 0.6814, still above the exact 0.6680. The energy axis starts at 0.62, not
          at zero.
        </>
      }
    >
      <FigureCanvas
        role="group"
        label={`Two plots for the quartic well. The first overlays the exact ground state and a Gaussian of width ${sigma.toFixed(3)}. The second shows the Gaussian trial energy against width, a curve with its minimum of 0.6814 near width 0.525 that stays above the dashed exact level 0.6680. At the chosen width the trial energy is ${energy.toFixed(4)}.`}
        draw={draw}
        widths={[350, 640, 860]}
      />
      <Slider
        className="mt-3 max-w-md font-sans text-t2"
        label="Trial width σ"
        value={sigma}
        min={MIN}
        max={MAX}
        step={STEP}
        format={(v) => v.toFixed(3)}
        mark={{ value: Number((Math.round(BEST / STEP) * STEP).toFixed(3)), label: "best width" }}
        endLabels={["0.4", "0.7"]}
        onChange={setSigma}
      />
      <Readouts
        className="mt-3 max-w-md font-sans text-t2"
        items={[
          { label: "Trial energy E(σ)", value: energy.toFixed(4) },
          { label: "Exact ground energy", value: exact.energy.toFixed(4) },
          { label: "Trial above exact by", value: `${((100 * (energy - exact.energy)) / exact.energy).toFixed(1)}%` },
        ]}
      />
    </Figure>
  );
}
