"use client";

import { useState } from "react";
import { Readouts, Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, Label, Tex } from "@/components/figure/marks";
import { Axes, Curve, formatValue, plotFrame } from "@/components/figure/plot";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";

/*
 * A decaying excited state of lifetime τ, with ħ = 1. Its emission line is a
 * Lorentzian of half-width ΔE = 1/(2τ), so of full width at half maximum
 * 2ΔE = 1/τ. The curve is scaled to a peak of 1 at every width. τ here is a
 * lifetime, which is not the Δt_A of the derivation.
 */

/* Pixels of level height per unit of energy, in the level diagram. */
const SCALE = 28;

export function LinewidthDiagram({ ariaLabel }: { ariaLabel: string }) {
  const [tau, setTau] = useState(1);
  const half = 1 / (2 * tau);

  const draw = ({ width, narrow }: Frame) => {
    const levelWidth = narrow ? width : 300;
    const plotTop = narrow ? 208 : 0;
    const plot = plotFrame({
      width: narrow ? width : width - levelWidth - 24,
      height: 260,
      at: [narrow ? 0 : levelWidth + 24, plotTop],
      x: { name: "energy from line center (ħ = 1)", domain: [-3, 3], ticks: [-2, -1, 0, 1, 2] },
      y: { name: "emitted intensity", domain: [0, 1.15], ticks: [0, 0.5, 1] },
    });
    const excited = 70;
    const ground = 178;
    const band = half * SCALE;
    const lineRight = 180;
    const mid = plot.y(0.5);

    return {
      height: plotTop + 260,
      content: (
        <>
          <rect x={20} y={excited - band} width={lineRight - 20} height={2 * band} fill={COLOR.fill2} />
          <line x1={20} x2={lineRight} y1={excited} y2={excited} stroke={COLOR.ink} strokeWidth={STROKE.line} strokeDasharray={LEVEL_DASH} />
          <line x1={20} x2={lineRight} y1={ground} y2={ground} stroke={COLOR.ink} strokeWidth={STROKE.curve} />
          <Label x={20} y={18}>
            excited level
          </Label>
          <Label x={20} y={ground + 24}>
            ground level, sharp
          </Label>
          <Arrow from={[62, excited]} to={[62, ground]} />
          <Label x={72} y={(excited + ground) / 2 + 24}>
            photon
          </Label>
          {/* The height of the band, marked beside it. */}
          <line x1={lineRight + 4} x2={lineRight + 14} y1={excited - band} y2={excited - band} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          <line x1={lineRight + 4} x2={lineRight + 14} y1={excited + band} y2={excited + band} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          <line x1={lineRight + 9} x2={lineRight + 9} y1={excited - band} y2={excited + band} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          <Tex x={lineRight + 20} y={excited + 6}>
            2ΔE
          </Tex>

          <Axes plot={plot} />
          <line x1={plot.left} x2={plot.right} y1={mid} y2={mid} stroke={COLOR.ink} strokeWidth={STROKE.line} strokeDasharray={LEVEL_DASH} />
          <Curve plot={plot} data={(e) => (half * half) / (e * e + half * half)} />
          <Arrow from={[plot.x(-half), mid]} to={[plot.x(half), mid]} width={STROKE.line} both />
          <Tex x={plot.x(half) + 8} y={mid - 8} halo="panel">
            2ΔE
          </Tex>
        </>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose"
      caption="A shorter lifetime τ widens both the level and the line it emits. The band and the marked span are the full width at half maximum, 2ΔE = ħ/τ. The gap between the levels is nowhere near to scale: for sodium's yellow line it is tens of millions of times the width. Each curve is drawn with the same peak height."
    >
      <FigureCanvas
        label={`${ariaLabel} Now the lifetime is ${tau.toFixed(2)}, the half-width ${half.toFixed(2)} and the full width ${(2 * half).toFixed(2)}.`}
        draw={draw}
      />
      <div className="mt-4 flex flex-wrap items-start gap-x-12 gap-y-4 font-sans">
        <Slider
          className="w-full max-w-sm"
          label="Lifetime τ, natural units"
          value={tau}
          min={0.3}
          max={4}
          step={0.1}
          onChange={setTau}
        />
        <Readouts
          className="w-full max-w-64"
          items={[
            { label: "Half-width ΔE = ħ/2τ", value: formatValue(half, 3) },
            { label: "Full width 2ΔE", value: formatValue(2 * half, 3) },
          ]}
        />
      </div>
    </Figure>
  );
}
