"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, Label } from "@/components/figure/marks";
import { Axes, EnergyLevels, plotFrame } from "@/components/figure/plot";
import { COLOR, STROKE } from "@/components/figure/spec";

/* Well with a = 1: n²π²/8. Hydrogen: −1/(2n²), atomic units. */
export const wellLevels = [1, 2, 3, 4, 5].map((n) => ({ energy: (n * n * Math.PI ** 2) / 8, label: `n = ${n}` }));
export const hydrogenLevels = Array.from({ length: 12 }, (_, i) => ({
  energy: -1 / (2 * (i + 1) ** 2),
  label: i < 2 ? `n = ${i + 1}` : undefined,
}));

const HEIGHT = 330;

function draw({ width, narrow }: Frame) {
  const gap = narrow ? 14 : 60;
  const panel = (width - gap) / 2;
  const well = plotFrame({
    width: panel,
    height: HEIGHT,
    x: { name: "infinite well" },
    y: { name: "energy E", domain: [0, 34], ticks: [0, 10, 20, 30] },
    right: narrow ? 14 : 30,
  });
  const atom = plotFrame({
    width: panel,
    height: HEIGHT,
    at: [panel + gap, 0],
    x: { name: "hydrogen, l = 0" },
    y: { name: "energy E", domain: [-0.56, 0.16], ticks: [-0.5, -0.25, 0] },
    right: narrow ? 6 : 30,
  });
  const span = (plot: typeof well) => ({ from: 0.06, to: narrow ? 0.56 : 0.72, plot });
  const zero = atom.y(0);

  return {
    height: HEIGHT,
    content: (
      <>
        <Axes plot={well} zero={false} />
        <EnergyLevels {...span(well)} levels={wellLevels} />
        <Arrow from={[well.x(0.3), well.y(31.4)]} to={[well.x(0.3), well.y(34)]} width={STROKE.line} />
        <Label x={well.x(0.3) + 8} y={well.y(32.2) + 4}>
          to ∞
        </Label>

        <rect x={atom.x(0)} y={atom.top} width={atom.x(1) - atom.x(0)} height={zero - atom.top} fill={COLOR.fill} />
        <line x1={atom.x(0)} y1={zero} x2={atom.x(1)} y2={zero} stroke={COLOR.ink} strokeWidth={STROKE.curve} />
        <Axes plot={atom} zero={false} />
        <EnergyLevels {...span(atom)} levels={hydrogenLevels} />
        <Label x={atom.x(0.06)} y={atom.y(0.1)}>
          continuum
        </Label>
        <Label x={atom.x(0.06)} y={atom.y(0.04)}>
          E ≥ 0
        </Label>
      </>
    ),
  };
}

export function WellAndHydrogenLevels() {
  return (
    <Figure
      className="not-prose"
      caption="The infinite well (a = 1) has discrete levels n²π²/8 climbing without limit, and they are all of its spectrum. Hydrogen's bound levels −1/(2n²), in atomic units, crowd toward zero (twelve are drawn), and a continuum fills E ≥ 0. The two energy scales differ."
    >
      <FigureCanvas
        shrink
        label="Two energy level diagrams. Left: the infinite well, levels n equals one to five spreading further apart upward, with an arrow toward infinity. Right: hydrogen, levels piling up just below zero energy from minus one half, under a shaded continuum starting at zero."
        draw={draw}
      />
    </Figure>
  );
}
