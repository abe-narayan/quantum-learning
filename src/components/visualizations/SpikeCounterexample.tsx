"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Tex } from "@/components/figure/marks";
import { Axes, Curve, Dots, plotFrame } from "@/components/figure/plot";

const SPIKES = [1, 2, 3, 4, 5];

/* ψ is a cos² bump of height n and width n⁻⁴ at every whole number n. */
const SHAPE: [number, number][] = [
  [0, 0],
  ...SPIKES.flatMap((n) => {
    const width = n ** -4;
    return Array.from({ length: 41 }, (_, i): [number, number] => {
      const u = i / 40 - 0.5;
      return [n + u * width, n * Math.cos(Math.PI * u) ** 2];
    });
  }),
  [5.8, 0],
];

/* Area under one bump: ∫cos⁴ = 3/8, and ∫(d/du cos²)² = π²/2, then scaled. */
const SQUARE = SPIKES.map((n): [number, number] => [n, Math.log10((3 / 8) * n ** -2)]);
const SLOPE = SPIKES.map((n): [number, number] => [n, Math.log10((Math.PI ** 2 / 2) * n ** 6)]);

function draw({ width, narrow }: Frame) {
  const top = narrow ? 220 : 240;
  const bottom = narrow ? 240 : 260;
  const x = { name: "position x", domain: [0, 5.8] as const, ticks: [0, 1, 2, 3, 4, 5] };
  const shape = plotFrame({
    width,
    height: top,
    x,
    y: { name: "ψ(x)", domain: [0, 5.4], ticks: [0, 1, 2, 3, 4, 5] },
  });
  const areas = plotFrame({
    width,
    height: bottom,
    at: [0, top + 8],
    x,
    y: { name: "log₁₀ of the area under one spike", domain: [-3, 6], ticks: [-2, 0, 2, 4, 6] },
  });
  return {
    height: top + 8 + bottom,
    content: (
      <>
        <Axes plot={shape} xName={false} />
        <Curve plot={shape} data={SHAPE} />
        <Axes plot={areas} />
        <Dots plot={areas} points={SQUARE} />
        <Dots plot={areas} points={SLOPE} ring />
        <Tex x={areas.x(5) + 10} y={areas.y(SLOPE[4][1]) + 6} halo="ground">
          {"|ψ′|^2"}
        </Tex>
        <Tex x={areas.x(5) + 10} y={areas.y(SQUARE[4][1]) + 6} halo="ground">
          {"|ψ|^2"}
        </Tex>
      </>
    ),
  };
}

export function SpikeCounterexample() {
  return (
    <Figure
      className="not-prose"
      caption="Bumps of height n and width n⁻⁴ (drawn as cos² shapes; the narrow ones are thinner than the line). The area under |ψ|² falls like n⁻², so its sum over all n is finite, about 0.62. The area under |ψ′|² grows like n⁶, so ψ′ is not square-integrable."
    >
      <FigureCanvas
        label="Top: a function with a bump of height n at each whole number n, the bumps getting taller and much narrower, up to height five at x = 5. It never tends to zero. Bottom: on a logarithmic scale, the area of psi squared under each bump falls from about 0.4 to 0.015, while the area of the derivative squared rises from about 5 to about 77000."
        draw={draw}
      />
    </Figure>
  );
}
