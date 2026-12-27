"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, Tex } from "@/components/figure/marks";
import { Axes, Curve, plotFrame } from "@/components/figure/plot";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";

/**
 * Energy levels of the harmonic oscillator inside V(x) = ½mω²x², with energy in
 * units of ħω and x in units of √(ħ/mω), where V = x²/2. Each level is drawn
 * between its classical turning points, x = ±√(2E).
 */
export function OscillatorWell({ energies }: { energies: readonly number[] }) {
  function draw({ width, narrow }: Frame) {
    const height = narrow ? 370 : 430;
    const plot = plotFrame({
      width,
      height,
      x: { name: "position x, in units of √(ħ/mω)", domain: [-4.2, 4.2], ticks: [-3, -2, -1, 0, 1, 2, 3] },
      y: { name: "energy, in ħω", domain: [0, 6.2], ticks: [0, 2, 4, 6] },
      right: 26,
    });
    const { x, y } = plot;
    const zero = energies[0];
    /* The step that is measured: between levels 2 and 3, both wider than x = −1.2. */
    const [low, high] = [energies[2], energies[3]];

    return {
      height,
      content: (
        <>
          {energies.map((energy, n) => {
            const turn = Math.sqrt(2 * energy);
            return (
              <g key={n}>
                <line
                  x1={x(-turn)}
                  y1={y(energy)}
                  x2={x(turn)}
                  y2={y(energy)}
                  stroke={COLOR.ink}
                  strokeWidth={n === 0 ? STROKE.curve : STROKE.line}
                  strokeDasharray={LEVEL_DASH}
                />
                <Tex x={x(turn) + 12} y={y(energy) + 5.5}>
                  {`n = ${n}`}
                </Tex>
              </g>
            );
          })}
          <Axes plot={plot} />
          <Curve plot={plot} data={(at) => (at * at) / 2} />
          {/* No halos on the math: nothing crosses these names, and a halo on
              several runs paints over the run before (it broke the bar of ħ). */}
          <Tex x={x(-4.05)} y={y(narrow ? 2.1 : 1.9)}>
            V(x)
          </Tex>

          {/* The gap between the bottom of the well and the lowest level. */}
          <Arrow from={[x(0), y(0)]} to={[x(0), y(zero)]} width={STROKE.line} both />
          <line x1={x(0) - 4} y1={y(zero / 2)} x2={x(-1.3)} y2={y(zero / 2)} stroke={COLOR.ink} strokeWidth={STROKE.line} />
          <Tex x={x(-1.3) - 6} y={y(zero / 2) + 3} anchor="end">
            E_0 = ½ħω
          </Tex>

          <Arrow from={[x(-1.2), y(low)]} to={[x(-1.2), y(high)]} width={STROKE.line} both />
          <Tex x={x(-1.2) + 8} y={y((low + high) / 2) + 5.5}>
            ħω
          </Tex>
        </>
      ),
    };
  }

  return (
    <Figure
      className="not-prose"
      caption="The six lowest levels inside the potential V(x) = ½mω²x². The bottom of the well is at zero energy, and the lowest level sits half a spacing above it. Each level is drawn only between the two points where V equals its energy, the range a classical particle of that energy could reach; the quantum state extends somewhat beyond them."
    >
      <FigureCanvas
        label={`A parabolic potential well with ${energies.length} equally spaced energy levels inside it, n = 0 to ${energies.length - 1}. The lowest level is half of ħω above the bottom of the well, and each level is ħω above the one below. Higher levels are wider.`}
        widths={[350, 560]}
        draw={draw}
      />
    </Figure>
  );
}
