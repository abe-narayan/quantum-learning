"use client";

/**
 * Reduced purity 1 - 2x² against x = |ad - bc| for two-qubit pure states, with
 * the states the lesson works out marked on the curve.
 */
import type { ReactNode } from "react";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, Tex } from "@/components/figure/marks";
import { Axes, Curve, Dots, plotFrame } from "@/components/figure/plot";

const purity = (x: number) => 1 - 2 * x * x;

/** a|00⟩ + d|11⟩ with |a|² = p has |ad - bc| = sqrt(p(1 - p)). */
const det = (p: number) => Math.sqrt(p * (1 - p));

function draw({ width, narrow }: Frame) {
  const plot = plotFrame({
    width,
    height: narrow ? 280 : 320,
    x: { name: "|ad − bc|", domain: [0, 0.5], ticks: [0, 0.1, 0.2, 0.3, 0.4, 0.5] },
    y: { name: "purity of one qubit, Tr(ρ²)", domain: [0.4, 1.1], ticks: [0.5, 0.75, 1] },
    right: 24,
  });
  const marks = [0, det(0.99), det(0.9), 0.5].map((x) => [x, purity(x)] as const);
  const [product, weak, example, bell] = marks.map(([x, y]) => [plot.x(x), plot.y(y)] as const);

  return {
    height: narrow ? 280 : 320,
    content: (
      <>
        <Axes plot={plot} />
        <Curve plot={plot} data={purity} />
        <Dots plot={plot} points={marks} />
        <Label x={product[0] + 6} y={product[1] - 12}>
          product
        </Label>
        {/* Above the curve and clear of "product", which sits a few pixels left. */}
        <Label x={weak[0] + 16} y={weak[1] - 26}>
          99% / 1%
        </Label>
        <line x1={weak[0] + 3} y1={weak[1] - 4} x2={weak[0] + 14} y2={weak[1] - 24} stroke="var(--fig-ink)" />
        <Label x={example[0] + 8} y={example[1] - 8}>
          90% / 10%
        </Label>
        {/* Below the curve's end, where nothing else is. */}
        <Tex x={bell[0]} y={bell[1] + 22} anchor="end">
          |Φ^+⟩
        </Tex>
      </>
    ),
  };
}

export function PurityFromDeterminant({ caption }: { caption?: ReactNode }) {
  return (
    <Figure caption={caption} className="not-prose">
      <FigureCanvas
        label="The purity of one qubit's reduced state falls along a parabola, 1 minus 2 times the determinant squared, from 1 at a product state to 0.5 at the Bell state. Marked: the product state at determinant 0, the 99 to 1 state at 0.099 with purity 0.980, the 90 to 10 state at 0.3 with purity 0.82, and the Bell state at 0.5 with purity 0.5."
        draw={draw}
      />
    </Figure>
  );
}
