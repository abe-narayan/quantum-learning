"use client";

import { useState } from "react";
import { Readouts, Slider } from "@/components/figure/controls";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label } from "@/components/figure/marks";
import { Axes, Dots, plotFrame } from "@/components/figure/plot";
import { formatPower } from "@/components/figure/scale";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";

/* Below this the computed weights are rounding noise. */
const FLOOR = 1e-12;

const discarded = (weights: number[], chi: number) => weights.slice(chi).reduce((sum, w) => sum + w, 0);
const print = (x: number) => (x < FLOOR ? "below 10⁻¹²" : formatPower(x, 2));
const points = (weights: number[]) =>
  weights.flatMap((w, i) => (w >= FLOOR ? [[i + 1, Math.log10(w)] as const] : []));

function draw(gapped: number[], random: number[], chi: number, { width }: Frame) {
  const height = 300;
  const plot = plotFrame({
    width,
    height,
    x: { name: "Schmidt index a, largest first", domain: [0, 33], ticks: [1, 8, 16, 24, 32] },
    y: { name: "log₁₀ of the weight σₐ²", domain: [-12, 0.5], ticks: [-12, -8, -4, 0] },
  });
  const cut = plot.x(chi + 0.5);
  return {
    height,
    content: (
      <>
        <line
          x1={cut}
          y1={plot.top}
          x2={cut}
          y2={plot.bottom}
          stroke={COLOR.ink}
          strokeWidth={STROKE.line}
          strokeDasharray={LEVEL_DASH}
        />
        <Axes plot={plot} zero={false} />
        <Dots plot={plot} points={points(gapped)} />
        <Dots plot={plot} points={points(random)} ring />
        <Label x={cut + (chi > 24 ? -8 : 8)} y={plot.y(-3.2)} anchor={chi > 24 ? "end" : "start"} halo="panel">
          keep a ≤ {chi}
        </Label>
        <Label x={plot.x(6.5)} y={plot.y(-6.4)} halo="panel">
          gapped chain (dots)
        </Label>
        <Label x={plot.x(32)} y={plot.y(-0.15)} anchor="end" halo="panel">
          random state (rings)
        </Label>
      </>
    ),
  };
}

export function SchmidtSpectraPlot({ gapped, random }: { gapped: number[]; random: number[] }) {
  const [chi, setChi] = useState(4);
  return (
    <Figure
      panel
      className="not-prose"
      caption={
        <>
          The weights σₐ² across the middle cut of 10 qubits, on a log scale: dots for the ground state of the gapped
          chain H = −ΣZZ − 2ΣX, rings for one random real state. Weights under 10⁻¹² are not drawn. Keeping the first
          χ terms throws away the sum of the rest.
        </>
      }
    >
      <FigureCanvas
        label={`Schmidt weights across the middle cut of ten qubits, on a log scale. The gapped chain's weights fall from about 0.98 to 0.018, then 0.000006 and lower, so keeping ${chi} of them discards ${print(discarded(gapped, chi))}. The random state's 32 weights lie between about 0.12 and 0.000002, and keeping ${chi} discards ${print(discarded(random, chi))}.`}
        widths={[310, 760]}
        draw={(frame) => draw(gapped, random, chi, frame)}
      />
      <Slider
        label={
          <>
            Terms kept, <var className="font-serif">χ</var>
          </>
        }
        value={chi}
        min={1}
        max={32}
        step={1}
        onChange={setChi}
        className="mt-3 max-w-md"
      />
      <div aria-live="polite" aria-atomic="true">
        <Readouts
          className="mt-3 max-w-md"
          items={[
            { label: "Discarded weight, gapped chain", value: print(discarded(gapped, chi)) },
            { label: "Discarded weight, random state", value: print(discarded(random, chi)) },
          ]}
        />
      </div>
    </Figure>
  );
}
