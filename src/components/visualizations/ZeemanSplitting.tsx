"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Tex } from "@/components/figure/marks";
import { Axes, Curve, plotFrame } from "@/components/figure/plot";
import { COLOR, STROKE } from "@/components/figure/spec";

/*
 * An l = 1 level in a magnetic field B, spin left out: E = E0 + m μ_B B for
 * m = +1, 0, −1. Both axes are in arbitrary units, so only zero is ticked.
 */

const LINES = [
  { m: "m = +1", slope: 1 },
  { m: "m = 0", slope: 0 },
  { m: "m = −1", slope: -1 },
] as const;

export function ZeemanSplitting() {
  const draw = ({ width, narrow }: Frame) => {
    const plot = plotFrame({
      width,
      height: narrow ? 270 : 300,
      x: { name: "magnetic field B (arbitrary units)", domain: [0, 1], ticks: [0] },
      y: { name: "E − E₀ (arbitrary units)", domain: [-1.15, 1.15], ticks: [0] },
      right: 74,
    });
    return {
      height: narrow ? 270 : 300,
      content: (
        <>
          <Axes plot={plot} />
          {LINES.map(({ m, slope }) => (
            <g key={m}>
              <Curve plot={plot} data={(b) => slope * b} />
              <Tex x={plot.right + 8} y={plot.y(slope) + 6}>
                {m}
              </Tex>
            </g>
          ))}
          <circle cx={plot.x(0)} cy={plot.y(0)} r={4} fill={COLOR.ground} stroke={COLOR.ink} strokeWidth={STROKE.outline} />
          <Label x={plot.x(0) + 10} y={plot.y(1) + 6}>
            at B = 0: one level,
          </Label>
          <Label x={plot.x(0) + 10} y={plot.y(1) + 28}>
            a rank-3 projector
          </Label>
          <Label x={plot.right - 6} y={plot.y(-0.3) + 6} anchor="end">
            {narrow ? "each rank 1" : "B > 0: three levels, each rank 1"}
          </Label>
        </>
      ),
    };
  };

  return (
    <Figure
      className="not-prose max-w-2xl"
      caption={
        <>
          A level with orbital angular momentum l = 1, spin left out. At zero field three states share one energy. A
          field B shifts the state with quantum number m by mμ<sub>B</sub>B, where μ<sub>B</sub> is the Bohr magneton,
          so the three separate. Real atoms, with spin, split into other patterns.
        </>
      }
    >
      <FigureCanvas
        label="Energy against magnetic field for one level with l = 1. The three lines start together at zero field and fan apart in straight lines: m = +1 rises, m = 0 stays at the original energy, m = −1 falls by as much as m = +1 rises. At zero field one rank-3 projector covers the level; at any other field there are three levels, each with a rank-1 projector."
        widths={[350, 640]}
        draw={draw}
      />
    </Figure>
  );
}
