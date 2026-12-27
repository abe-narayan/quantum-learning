"use client";

import { useState } from "react";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Slider } from "@/components/figure/controls";
import { Label, StateDot, Tex } from "@/components/figure/marks";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";

/** A seeded generator (mulberry32), so server and browser draw the same shots. */
function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Box-Muller: `count` points of a unit normal cloud in the plane. */
function cloud(seed: number, count: number) {
  const random = mulberry32(seed);
  return Array.from({ length: count }, () => {
    const radius = Math.sqrt(-2 * Math.log(1 - random()));
    const angle = 2 * Math.PI * random();
    return { i: radius * Math.cos(angle), q: radius * Math.sin(angle) };
  });
}

const SHOTS = 80;
/* The same noise at every separation, so the clouds slide instead of reshuffling. */
const NOISE = [cloud(42, SHOTS), cloud(43, SHOTS)];

/** Abramowitz and Stegun 7.1.26, error below 1.5e-7. */
function erf(x: number): number {
  const t = 1 / (1 + 0.3275911 * Math.abs(x));
  const poly = ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t;
  return Math.sign(x) * (1 - poly * Math.exp(-x * x));
}

/**
 * Fidelity for two Gaussian clouds of standard deviation `sigma` whose centres
 * are `separation` apart, split halfway: 1 − erfc(separation / (2√2 σ)) / 2.
 */
function computeReadoutFidelity(separation: number, sigma: number): number {
  return 1 - 0.5 * (1 - erf(separation / (2 * sigma * Math.SQRT2)));
}

/** Half the height of the plotted square, in units of σ. */
const REACH = 6.5;

/**
 * Single readout shots in the IQ plane: one cloud for each prepared state, split
 * by a threshold. The reader moves the clouds apart and watches the wrong-side
 * shots and the fidelity.
 */
export function ReadoutScatter() {
  const [separation, setSeparation] = useState(2);
  const fidelity = computeReadoutFidelity(separation, 1);
  // Prepared 0 is the upper cloud: a shot is wrong if it crosses the middle line.
  const shots = NOISE.flatMap((points, state) =>
    points.map(({ i, q }) => {
      const up = (state === 0 ? 1 : -1) * (separation / 2) + q;
      return { i, q: up, state: state as 0 | 1, wrong: state === 0 ? up < 0 : up > 0 };
    }),
  );
  const wrong = shots.filter((s) => s.wrong).length;

  const draw = ({ width }: Frame) => {
    const side = Math.min(width, 440);
    const left = (width - side) / 2;
    const unit = side / (2 * REACH);
    const x = (i: number) => left + (i + REACH) * unit;
    const y = (q: number) => 12 + (REACH - q) * unit;
    return {
      height: side + 24,
      content: (
        <>
          <line x1={left} y1={y(-REACH)} x2={left + side} y2={y(-REACH)} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          <line x1={left} y1={y(-REACH)} x2={left} y2={y(REACH)} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          <line x1={left} y1={y(0)} x2={left + side} y2={y(0)} stroke={COLOR.ink} strokeWidth={STROKE.line} strokeDasharray={LEVEL_DASH} />
          {shots.map((s, n) =>
            // A shot far outside the square is left out rather than drawn over the axes.
            Math.abs(s.i) > REACH - 0.3 || Math.abs(s.q) > REACH - 0.3 ? null : (
              <g key={n}>
                <StateDot cx={Math.round(x(s.i) * 10) / 10} cy={Math.round(y(s.q) * 10) / 10} r={4.5} outcome={s.state} />
                {s.wrong && (
                  <circle
                    cx={Math.round(x(s.i) * 10) / 10}
                    cy={Math.round(y(s.q) * 10) / 10}
                    r={8}
                    fill="none"
                    stroke={COLOR.ink}
                    strokeWidth={STROKE.line}
                  />
                )}
              </g>
            ),
          )}
          <Label x={left + 8} y={y(REACH) + 14} muted halo="panel">
            Q
          </Label>
          <Label x={left + side} y={y(-REACH) - 8} anchor="end" muted halo="panel">
            I
          </Label>
          {/* At the left end, clear of the state names on the right. */}
          <Label x={left + 8} y={y(0) - 8} halo="panel">
            threshold
          </Label>
          <Label x={left + side} y={y(separation / 2) - 22} anchor="end" halo="panel">
            prepared
          </Label>
          <Tex x={left + side} y={y(separation / 2)} anchor="end" color={COLOR.zero} halo="panel">
            |0⟩
          </Tex>
          <Label x={left + side} y={y(-separation / 2) + 18} anchor="end" halo="panel">
            prepared
          </Label>
          <Tex x={left + side} y={y(-separation / 2) + 40} anchor="end" color={COLOR.one} halo="panel">
            |1⟩
          </Tex>
        </>
      ),
    };
  };

  const percent = `${(fidelity * 100).toFixed(1)}%`;

  return (
    <Figure
      panel
      caption="Each dot is one shot, placed by the two numbers I and Q that the electronics extract from the returning signal. A ring marks a shot that landed on the wrong side of the threshold. The clouds are drawn as ideal round Gaussians of equal size, with no relaxation during the readout, and the separation is measured in units of their spread."
    >
      {/* Controls sit beside the square plot where there is room, else under it. */}
      <div className="flex flex-wrap items-center gap-x-10 gap-y-3">
        <div className="min-w-0 flex-[1_1_20rem]">
          <FigureCanvas
            widths={[350, 520]}
            label={`Scatter of single readout shots: a cloud of dots for prepared state 0 above a threshold line and one for prepared state 1 below it, centres ${separation} noise widths apart. ${wrong} of the ${2 * SHOTS} dots are on the wrong side, and the fidelity for very many shots is ${percent}.`}
            draw={draw}
          />
        </div>
        <div className="min-w-0 flex-[1_1_15rem] font-sans">
          <Slider
            label="Separation between the clouds"
            value={separation}
            min={1}
            max={6}
            step={0.5}
            unit="σ"
            onChange={setSeparation}
          />
          <p className="mt-3">
            Fidelity <span className="font-semibold">{percent}</span>, or about {Math.round(1000 * (1 - fidelity))} wrong
            answers in 1000 shots. Here {wrong} of {2 * SHOTS} are wrong.
          </p>
        </div>
      </div>
    </Figure>
  );
}
