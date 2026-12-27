"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, Tex } from "@/components/figure/marks";
import { Area, Axes, Curve, plotFrame } from "@/components/figure/plot";
import { STROKE } from "@/components/figure/spec";

/* With ħ = 1 and ψ = exp(−x²/2), both orderings are i times a real function:
   x̂p̂ψ = −i x ψ′ = i x²ψ, and p̂x̂ψ = −i (ψ + xψ′) = i (x² − 1)ψ. */
const psi = (x: number) => Math.exp((-x * x) / 2);
const xThenP = (x: number) => x * x * psi(x);
const pThenX = (x: number) => (x * x - 1) * psi(x);

function draw({ width, narrow }: Frame) {
  const height = narrow ? 300 : 340;
  const plot = plotFrame({
    width,
    height,
    x: { name: "position x, units with ħ = 1", domain: [-4, 4], ticks: [-4, -2, 0, 2, 4] },
    y: { name: "imaginary part", domain: [-1.25, 1.25], ticks: [-1, 0, 1] },
  });
  const { x, y } = plot;

  return {
    height,
    content: (
      <>
        <Area plot={plot} data={psi} />
        <Axes plot={plot} />
        <Curve plot={plot} data={xThenP} />
        <Curve plot={plot} data={pThenX} dashed />
        {/* At x = 0 the gap from the second curve to the first is ψ(0) = 1. */}
        <Arrow from={[x(0), y(pThenX(0))]} to={[x(0), y(xThenP(0))]} width={STROKE.line} both />
        <Tex x={x(0) + 8} y={y(-0.45) + 6} halo="ground">
          ψ(0) = 1
        </Tex>
        <Tex x={x(1.75)} y={y(0.82)} halo="ground">
          x̂p̂ψ
        </Tex>
        <Tex x={x(-0.75)} y={y(-1) + 8} anchor="end" halo="ground">
          p̂x̂ψ
        </Tex>
        <Tex x={x(0)} y={y(1) - 9} anchor="middle" halo="ground">
          ψ
        </Tex>
      </>
    ),
  };
}

/** The two orderings of x̂ and p̂ on one Gaussian; their difference is iħψ. */
export function CommutatorOrderings() {
  return (
    <Figure
      className="not-prose"
      caption="Both orderings applied to the Gaussian ψ = exp(−x²/2), with ħ = 1 and ψ not normalized. Each result is i times a real function, and those functions are drawn: solid for x̂p̂ψ, dashed for p̂x̂ψ. At every x the solid curve sits above the dashed one by the height of the shaded ψ, which is the statement [x̂, p̂]ψ = iψ."
    >
      <FigureCanvas
        label="A shaded bell curve psi, a solid curve with two humps that is zero at the origin, and a dashed curve that dips to minus 1 at the origin. The vertical distance from the dashed curve up to the solid one equals the height of psi everywhere, and is 1 at the origin."
        draw={draw}
      />
    </Figure>
  );
}
