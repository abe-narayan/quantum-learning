"use client";

import { useState } from "react";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Readouts, Segmented } from "@/components/figure/controls";
import { Label } from "@/components/figure/marks";
import { Axes, Curve, plotFrame } from "@/components/figure/plot";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";

/** The 0→1 to 1→2 offset marked on the spectrum, in MHz. Illustrative. */
const OFFSET = 250;

/* Pulse lengths that put the offset on a side lobe of the square pulse, not in
   one of its zeros, where the comparison would read as no leakage at all. */
const LENGTHS = { "6": 6, "10": 10, "18": 18 } as const;

/* The smooth envelope: a Gaussian with σ = T/4, cut at ±T/2 and lowered so
   that it starts and ends at zero. Peak 1 − e⁻². */
function gaussian(t: number, length: number) {
  const sigma = length / 4;
  return Math.exp(-(t * t) / (2 * sigma * sigma)) - Math.exp(-2);
}

/* The integral of f over the pulse (Simpson's rule). */
function integrate(length: number, f: (t: number) => number) {
  const n = 200;
  const h = length / n;
  let sum = f(-length / 2) + f(length / 2);
  for (let i = 1; i < n; i++) sum += (i % 2 ? 4 : 2) * f(-length / 2 + i * h);
  return (sum * h) / 3;
}

/** Spectral power at `f` MHz from the carrier, as a share of the power at 0. */
function squarePower(length: number, f: number) {
  const x = Math.PI * f * length * 1e-3;
  return x === 0 ? 1 : (Math.sin(x) / x) ** 2;
}

function smoothPower(length: number, f: number, area: number) {
  // The envelope is even in t, so its transform is a cosine integral.
  const at = integrate(length, (t) => gaussian(t, length) * Math.cos(2 * Math.PI * f * t * 1e-3));
  return (at / area) ** 2;
}

const asPercent = (share: number) => `${Number((100 * share).toPrecision(2))}%`;

/**
 * A square and a smooth π pulse of the same length, and where their power sits
 * in frequency next to the transmon's second transition.
 */
export function PulseSpectrum() {
  const [choice, setChoice] = useState<keyof typeof LENGTHS>("10");
  const length = LENGTHS[choice];
  const area = integrate(length, (t) => gaussian(t, length));
  // Both pulses flip the qubit, so ∫Ω dt = π/2: the square one has Ω/2π = 1/(4T).
  const square = 1000 / (4 * length);
  // Rounded: exp can differ in the last digit between server and browser.
  const scale = Math.round((1e4 * square * length) / area) / 1e4;
  const atOffset = { square: squarePower(length, OFFSET), smooth: smoothPower(length, OFFSET, area) };

  const draw = ({ width, narrow }: Frame) => {
    const envelope = plotFrame({
      width: narrow ? width : 330,
      height: 260,
      x: { name: "time (ns)", domain: [-10, 10], ticks: [-10, -5, 0, 5, 10] },
      y: { name: "drive strength Ω/2π (MHz)", domain: [0, 90], ticks: [0, 30, 60, 90] },
    });
    const spectrum = plotFrame({
      width: narrow ? width : width - 360,
      height: 260,
      at: narrow ? [0, 276] : [360, 0],
      x: { name: "frequency − drive frequency (MHz)", domain: [-500, 500], ticks: [-500, -250, 0, 250, 500] },
      y: { name: "log₁₀ (power ÷ peak power)", domain: [-7, 1], ticks: [-6, -4, -2, 0] },
    });
    const half = length / 2;
    const log = (share: number) => Math.log10(Math.max(share, 1e-9));
    const line = spectrum.x(-OFFSET);

    return {
      height: narrow ? 536 : 260,
      content: (
        <>
          <Axes plot={envelope} />
          <path
            d={`M${envelope.x(-half)} ${envelope.y(0)}V${envelope.y(square)}H${envelope.x(half)}V${envelope.y(0)}`}
            fill="none"
            stroke={COLOR.ink}
            strokeWidth={STROKE.curve}
            strokeDasharray="10 5"
          />
          <Curve plot={envelope} from={-half} to={half} data={(t) => scale * gaussian(t, length)} />
          <Label x={envelope.x(half) + 6} y={envelope.y(square) + 5} halo="panel">
            square
          </Label>
          <Label x={envelope.x(0) + 14} y={envelope.y(scale * gaussian(0, length))} halo="panel">
            smooth
          </Label>

          <Axes plot={spectrum} />
          <Curve plot={spectrum} data={(f) => log(squarePower(length, f))} dashed />
          <Curve plot={spectrum} data={(f) => log(smoothPower(length, f, area))} />
          <line x1={line} y1={spectrum.top} x2={line} y2={spectrum.bottom} stroke={COLOR.ink} strokeWidth={STROKE.line} strokeDasharray={LEVEL_DASH} />
          <Label x={line - 6} y={spectrum.y(0.35)} anchor="end" halo="panel">
            1→2
          </Label>
        </>
      ),
    };
  };

  return (
    <Figure
      panel
      caption="Left or above: a square and a smooth (Gaussian) pulse of the same length and the same area, so both flip the qubit. Right or below: how their power spreads over frequency, on a logarithmic scale, dashed for the square pulse. The dashed upright line marks the 1→2 transition, 250 MHz below the drive here; that offset is an illustrative value. The smooth pulse is a Gaussian with σ = T/4, cut off at both ends and shifted to start at zero. DRAG correction and distortion in the wiring are left out."
    >
      <FigureCanvas
        label={`A square pulse and a smooth pulse, both ${length} nanoseconds long and of equal area, and their power spectra. At 250 MHz from the drive the square pulse still has ${asPercent(atOffset.square)} of its peak power and the smooth pulse ${asPercent(atOffset.smooth)}.`}
        draw={draw}
      />
      <div className="mt-4 grid items-end gap-x-10 gap-y-4 font-sans sm:grid-cols-2">
        <Segmented
          label="Pulse length"
          value={choice}
          onChange={setChoice}
          options={[
            { value: "6", label: "6 ns" },
            { value: "10", label: "10 ns" },
            { value: "18", label: "18 ns" },
          ]}
        />
        <div>
          <p className="text-ink-2">Power left at the 1→2 transition</p>
          <Readouts
            items={[
              { label: "Square pulse", value: asPercent(atOffset.square) },
              { label: "Smooth pulse", value: asPercent(atOffset.smooth) },
            ]}
          />
        </div>
      </div>
    </Figure>
  );
}
