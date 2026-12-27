"use client";

import { useState } from "react";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Readouts, Slider } from "@/components/figure/controls";
import { Label } from "@/components/figure/marks";
import { Area, Axes, Curve, plotFrame } from "@/components/figure/plot";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";

/* Illustrative transition frequencies in GHz. */
const F01 = 5;
const F12 = 4.75;

/* Rounded, so that the server and the browser write the same attribute. */
const round = (value: number) => Math.round(value * 100) / 100;

/**
 * The amplitude spectrum of a Gaussian pulse Ω(t) ∝ exp(−t²/2σ²), divided by
 * its peak: exp(−(2π(f − f₀₁)σ)²/2), with f in GHz and σ in ns.
 */
const spectrum = (f: number, sigma: number) => Math.exp(-((2 * Math.PI * (f - F01) * sigma) ** 2) / 2);

const percent = (share: number) => (share < 0.001 ? "under 0.1%" : `${Number((100 * share).toPrecision(2))}%`);

/** Shorten the pulse and watch its spectrum reach the 1→2 transition. */
export function PulseBandwidth() {
  const [sigma, setSigma] = useState(1);
  const leak = spectrum(F12, sigma);

  const draw = ({ width, narrow }: Frame) => {
    const plot = plotFrame({
      width,
      height: 290,
      x: {
        name: "frequency f (GHz)",
        domain: [4.25, 5.5],
        ticks: narrow ? [4.5, 5, 5.5] : [4.25, 4.5, 4.75, 5, 5.25, 5.5],
      },
      y: { name: "drive amplitude at f ÷ peak", domain: [0, 1.15], ticks: [0, 0.5, 1] },
    });
    const line = (f: number) => (
      <line
        x1={plot.x(f)}
        y1={plot.top}
        x2={plot.x(f)}
        y2={plot.bottom}
        stroke={COLOR.ink}
        strokeWidth={STROKE.line}
        strokeDasharray={LEVEL_DASH}
      />
    );
    return {
      height: 290,
      content: (
        <>
          {line(F12)}
          {line(F01)}
          <Area plot={plot} data={(f) => spectrum(f, sigma)} />
          <Axes plot={plot} />
          <Curve plot={plot} data={(f) => spectrum(f, sigma)} />
          <circle cx={plot.x(F12)} cy={round(plot.y(leak))} r={5} fill={COLOR.ink} />
          <Label x={plot.x(F12) - 6} y={plot.top + 6} anchor="end" halo="panel">
            1→2
          </Label>
          <Label x={plot.x(F01) + 6} y={plot.top + 6} halo="panel">
            0→1
          </Label>
        </>
      ),
    };
  };

  return (
    <Figure
      panel
      className="not-prose max-w-178"
      caption="The spectrum of a Gaussian pulse centered on the 0→1 frequency. A shorter pulse is wider in frequency, so more of it falls on the 1→2 transition. The frequencies are illustrative, and only the pulse is shown: pulse shaping and the qubit's own response are left out."
    >
      <FigureCanvas
        label={`The frequency spectrum of a Gaussian pulse with width σ of ${sigma} ns, peaked at the 0 to 1 frequency of 5.00 GHz. At the 1 to 2 frequency of 4.75 GHz its amplitude is ${percent(leak)} of the peak.`}
        draw={draw}
        widths={[350, 640]}
      />
      <div className="mt-4 grid items-end gap-x-10 gap-y-4 font-sans sm:grid-cols-2">
        <Slider label="Pulse width σ" value={sigma} min={0.5} max={4} step={0.25} unit="ns" onChange={setSigma} />
        <Readouts items={[{ label: "Pulse amplitude at the 1→2 frequency", value: percent(leak) }]} />
      </div>
    </Figure>
  );
}
