"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Arrow, Tex } from "@/components/figure/marks";
import { Area, Axes, StepPath, plotFrame } from "@/components/figure/plot";
import { COLOR, EXTENSION_OPACITY, STROKE } from "@/components/figure/spec";

/* The top-hat on [0, 1]: mean 1/2, spread 1/√12. */
const MEAN = 0.5;
const SPREAD = 1 / Math.sqrt(12);
const flat = () => 1;

function draw({ width, narrow }: Frame) {
  const height = narrow ? 260 : 300;
  const plot = plotFrame({
    width,
    height,
    x: { name: "position x, natural units", domain: [-0.2, 1.2], ticks: [0, 0.5, 1] },
    y: { name: "probability density |ψ(x)|²", domain: [0, 1.5], ticks: [0, 1] },
  });
  const { x, y } = plot;
  const arrows = y(1.14);
  return {
    height,
    content: (
      <>
        <Area plot={plot} data={flat} from={0} to={1} />
        <Area plot={plot} data={flat} from={MEAN - SPREAD} to={MEAN + SPREAD} strong />
        <Axes plot={plot} />
        <StepPath plot={plot} edges={[-0.2, 0, 1, 1.2]} values={[0, 1, 0]} />
        <line x1={x(MEAN)} y1={y(0)} x2={x(MEAN)} y2={y(1.3)} stroke={COLOR.ink} strokeWidth={STROKE.curve} />
        <Tex x={x(MEAN)} y={y(1.3) - 8} anchor="middle">
          ⟨x⟩
        </Tex>
        {[-1, 1].map((side) => {
          const end = x(MEAN + side * SPREAD);
          return (
            <g key={side}>
              <line x1={end} y1={y(1)} x2={end} y2={arrows - 6} stroke={COLOR.ink} strokeWidth={STROKE.line} opacity={EXTENSION_OPACITY} />
              <Arrow from={[x(MEAN), arrows]} to={[end, arrows]} width={STROKE.line} />
              <Tex x={(x(MEAN) + end) / 2} y={arrows - 8} anchor="middle" halo="ground">
                Δx
              </Tex>
            </g>
          );
        })}
      </>
    ),
  };
}

export function TopHatSpread() {
  return (
    <Figure
      className="not-prose"
      caption="The top-hat density for L = 1. The upright line is the mean, ⟨x⟩ = 0.5, and the darker band reaches Δx = 1/(2√3) ≈ 0.289 to each side of it. That band holds 2Δx ≈ 58% of the probability, less than the 68% a Gaussian holds within one spread."
    >
      <FigureCanvas
        label="A flat probability density of height 1 between x = 0 and x = 1. A line marks the mean at 0.5, and a darker band runs from 0.21 to 0.79, one spread to each side."
        widths={[350, 600]}
        draw={draw}
      />
    </Figure>
  );
}
