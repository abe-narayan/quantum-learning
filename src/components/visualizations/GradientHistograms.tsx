"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label } from "@/components/figure/marks";
import { Axes, plotFrame, StepPath } from "@/components/figure/plot";
import { COLOR } from "@/components/figure/spec";

/**
 * Sampled gradients at two sizes on one axis: the wide histogram as an outline,
 * the narrow one filled. `few` and `many` are counts in equal bins from -1 to 1,
 * which the lesson makes.
 */
export function GradientHistograms({
  few,
  many,
  fewName,
  manyName,
  caption,
  ariaLabel,
}: {
  few: number[];
  many: number[];
  fewName: string;
  manyName: string;
  caption: string;
  ariaLabel: string;
}) {
  const bins = few.length;
  const edges = Array.from({ length: bins + 1 }, (_, i) => -1 + (2 * i) / bins);
  const top = Math.ceil(Math.max(...few, ...many) / 20) * 20;

  const draw = ({ width, narrow }: Frame) => {
    const height = narrow ? 250 : 300;
    const plot = plotFrame({
      width,
      height,
      x: { name: "gradient ∂C/∂θ", domain: [-1, 1] },
      y: { name: `samples of 300, in bins ${(2 / bins).toFixed(2)} wide`, domain: [0, top] },
    });
    const zero = plot.y(0);
    // The fewest samples that stand at the peak of the wide histogram.
    const shoulder = Math.max(...few.slice(Math.round(bins * 0.7), Math.round(bins * 0.8)));
    return {
      height,
      content: (
        <>
          {many.map((count, i) => (
            <rect
              key={i}
              x={plot.x(edges[i])}
              y={plot.y(count)}
              width={plot.x(edges[i + 1]) - plot.x(edges[i])}
              height={zero - plot.y(count)}
              fill={COLOR.fill2}
            />
          ))}
          <StepPath plot={plot} edges={edges} values={many} />
          <StepPath plot={plot} edges={edges} values={few} />
          <Axes plot={plot} zero={false} />
          <Label x={plot.x(0.14)} y={plot.y(Math.max(...many) * 0.8)} halo="ground">
            {manyName}
          </Label>
          <Label x={plot.x(0.5)} y={plot.y(shoulder) - 10} anchor="middle" halo="ground">
            {fewName}
          </Label>
        </>
      ),
    };
  };

  return (
    <Figure caption={caption}>
      <FigureCanvas label={ariaLabel} draw={draw} />
    </Figure>
  );
}
