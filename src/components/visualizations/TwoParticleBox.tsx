"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label } from "@/components/figure/marks";
import { Axes, plotFrame } from "@/components/figure/plot";
import { COLOR, DOT_RADIUS, HALO, LEVEL_DASH, STROKE } from "@/components/figure/spec";
import { mulberry32 } from "@/lib/random";

/* Box of length 1, one particle in n = 1 and the other in n = 2. */
const phi = (n: number, x: number) => Math.SQRT2 * Math.sin(n * Math.PI * x);

const DOTS = 900;
/* Above the largest value of any of the three densities, which is 4.74. */
const CEILING = 4.8;

/* <(x1 - x2)^2> = <x^2>_1 + <x^2>_2 - 2<x>_1<x>_2 - 2 s <1|x|2>^2, with s = 0,
   +1 or -1, <x> = 1/2, <x^2>_n = 1/3 - 1/(2 n^2 pi^2), <1|x|2> = -16/(9 pi^2). */
const meanSquare = (n: number) => 1 / 3 - 1 / (2 * n * n * Math.PI * Math.PI);
const separation = (s: number) =>
  Math.sqrt(meanSquare(1) + meanSquare(2) - 0.5 - 2 * s * (16 / (9 * Math.PI * Math.PI)) ** 2);

const PANELS = [
  {
    name: "Distinguishable",
    sign: 0,
    density: (a: number, b: number) => (phi(1, a) * phi(2, b)) ** 2,
  },
  {
    name: "Symmetric, bosons",
    sign: 1,
    density: (a: number, b: number) => (phi(1, a) * phi(2, b) + phi(2, a) * phi(1, b)) ** 2 / 2,
  },
  {
    name: "Antisymmetric, fermions",
    sign: -1,
    density: (a: number, b: number) => (phi(1, a) * phi(2, b) - phi(2, a) * phi(1, b)) ** 2 / 2,
  },
].map((panel, i) => {
  // Seeded, so server and browser draw the same dots.
  const random = mulberry32(17 + i);
  const dots: (readonly [number, number])[] = [];
  while (dots.length < DOTS) {
    const a = random();
    const b = random();
    if (random() * CEILING < panel.density(a, b)) dots.push([a, b]);
  }
  return { ...panel, dots };
});

/**
 * Where two particles in a box are found together, for the three kinds of
 * two-particle state. One dot is one measurement of both positions.
 */
export function TwoParticleBox({ ariaLabel }: { ariaLabel: string }) {
  function draw({ width, narrow }: Frame) {
    const across = narrow ? Math.min(width, 290) : (width - 32) / 3;
    const start = narrow ? (width - across) / 2 : 0;
    /* The plot is square: the margins of plotFrame are 39 + 14 and 34 + 52. */
    const height = Math.round(across - 53) + 86;
    const block = height + 58;

    return {
      height: narrow ? block * 3 : block,
      content: PANELS.map((panel, i) => {
        const x = narrow ? start : i * (across + 16);
        const y = narrow ? i * block : 0;
        const plot = plotFrame({
          width: across,
          height,
          at: [x, y + 26],
          x: { name: "x₁, box lengths", domain: [0, 1], ticks: [0, 0.5, 1] },
          y: { name: "x₂, box lengths", domain: [0, 1], ticks: [0, 0.5, 1] },
        });
        const dots = panel.dots.map(([a, b]) => `M${plot.x(a).toFixed(1)} ${plot.y(b).toFixed(1)}h0`).join("");
        const diagonal = `M${plot.left} ${plot.bottom}L${plot.right} ${plot.top}`;
        return (
          <g key={panel.name}>
            <Label x={(plot.left + plot.right) / 2} y={y + 16} anchor="middle">
              <tspan fontWeight={600}>{panel.name}</tspan>
            </Label>
            <path d={dots} stroke={COLOR.ink} strokeWidth={2 * (narrow ? DOT_RADIUS.narrow : DOT_RADIUS.wide)} strokeLinecap="round" />
            <path d={diagonal} stroke={COLOR.ground} strokeWidth={HALO} />
            <path d={diagonal} stroke={COLOR.ink} strokeWidth={STROKE.line} strokeDasharray={LEVEL_DASH} />
            <Axes plot={plot} />
            <Label x={(plot.left + plot.right) / 2} y={plot.bottom + 72} anchor="middle">
              {`rms distance ${separation(panel.sign).toFixed(2)}`}
            </Label>
          </g>
        );
      }),
    };
  }

  return (
    <Figure
      className="not-prose"
      caption="One particle is in the box's lowest state and the other in the next. Each dot is one measurement of both positions, and each square has 900 dots sampled from the densities above. On the dashed line the two are found at the same place: bosons crowd toward it and fermions stay away. The fermion square is the case of two equal spins, where the position part alone has to be antisymmetric. No forces act between the particles in any of the three."
    >
      <FigureCanvas label={ariaLabel} draw={draw} widths={[350, 900]} />
    </Figure>
  );
}
