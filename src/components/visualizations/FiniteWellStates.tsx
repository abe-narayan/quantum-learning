"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, LevelLine, Tex } from "@/components/figure/marks";
import { Axes, Curve, formatValue, plotFrame, StepPath, type Plot } from "@/components/figure/plot";
import { COLOR, EXTENSION_OPACITY, STROKE } from "@/components/figure/spec";
import { wellStates, wellWave } from "./finiteWell";

const A = 2;
const V0 = 4;
const X = [-4, 4] as const;
const LOWEST = wellStates(A, V0).slice(0, 2);

function walls(plot: Plot) {
  return [-A, A].map((x) => (
    <line
      key={x}
      x1={plot.x(x)}
      y1={plot.top}
      x2={plot.x(x)}
      y2={plot.bottom}
      stroke={COLOR.ink}
      strokeWidth={STROKE.line}
      opacity={EXTENSION_OPACITY}
    />
  ));
}

function draw({ width }: Frame) {
  // The room at the right holds the energies, on every panel so the axes line up.
  const right = 92;
  const well = plotFrame({
    width,
    height: 240,
    x: { name: "position x, natural units", domain: X },
    y: { name: "energy, natural units", domain: [-4.4, 1.2], ticks: [-4, -2, 0] },
    right,
  });
  const panel = (indent: number, n: number) =>
    plotFrame({
      width: width - indent,
      height: 160,
      at: [indent, 244 + n * 150],
      x: { name: "position x, natural units", domain: X },
      y: { name: n === 0 ? "ψ₀, even" : "ψ₁, odd", domain: [-0.75, 0.75], ticks: [0] },
      right,
    });
  // The narrower tick labels of these panels must not knock the x axes out of line.
  const indent = well.left - panel(0, 0).left;
  const lower = LOWEST.map((state, n) => ({ state, n, plot: panel(indent, n) }));

  return {
    height: 244 + 2 * 150 + 10,
    content: (
      <>
        <Axes plot={well} xName={false} />
        {walls(well)}
        <StepPath plot={well} edges={[X[0], -A, A, X[1]]} values={[0, -V0, 0]} />
        <Label x={well.x(-3)} y={well.y(0.45)} anchor="middle">
          decays
        </Label>
        <Label x={well.x(0)} y={well.y(0.45)} anchor="middle">
          oscillates
        </Label>
        <Label x={well.x(3)} y={well.y(0.45)} anchor="middle">
          decays
        </Label>
        <Tex x={well.x(X[0]) + 8} y={well.y(0) + 20}>
          V(x)
        </Tex>
        {LOWEST.map((s, n) => (
          <g key={n}>
            <LevelLine x1={well.x(-A)} x2={well.x(A)} y={well.y(s.energy)} />
            <Tex x={well.x(A) + 8} y={well.y(s.energy) + (n === 0 ? 9 : 1)} halo="ground">
              {`E_${n} = ${formatValue(s.energy, 2)}`}
            </Tex>
          </g>
        ))}
        {lower.map(({ plot, state, n }) => (
          <g key={n}>
            <Axes plot={plot} xName={n === 1} />
            {walls(plot)}
            <Curve plot={plot} data={(x) => wellWave(state, A, x)} />
          </g>
        ))}
      </>
    ),
  };
}

/** The two lowest states of one finite well, under the well they live in. */
export function FiniteWellStates() {
  return (
    <Figure
      className="not-prose"
      caption="The two lowest of the four bound states in a well with a = 2 and V₀ = 4. Both oscillate between the walls and decay outside them. The lower is even and the next is odd. The heights of ψ₀ and ψ₁ are not energies."
    >
      <FigureCanvas
        label="A finite square well of half-width 2 and depth 4 with two energy levels, E0 = −3.78 and E1 = −3.12. Below it, on the same position axis, the ground state is a single hump, symmetric about the center, and the next state has one node at the center and opposite signs on the two sides. Both have short exponential tails beyond the walls at x = −2 and x = 2."
        draw={draw}
        widths={[350, 640]}
      />
    </Figure>
  );
}
