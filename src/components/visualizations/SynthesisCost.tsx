"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label } from "@/components/figure/marks";
import { Axes, Curve, plotFrame } from "@/components/figure/plot";

/* log₁₀ of the T-count at n digits, ε = 10⁻ⁿ, with b = log₂(1/ε) bits. */
const bits = (n: number) => n * Math.log2(10);
const solovayKitaev = (n: number) => Math.log10(bits(n) ** 3.97);
const typical = (n: number) => Math.log10(3 * bits(n));
const worst = (n: number) => Math.log10(4 * bits(n));

function draw({ width }: Frame) {
  const height = 320;
  const plot = plotFrame({
    width,
    height,
    x: { name: "digits of precision n, ε = 10⁻ⁿ", domain: [2, 12], ticks: [2, 4, 6, 8, 10, 12] },
    y: { name: "log₁₀ of the T-count", domain: [0, 7], ticks: [0, 2, 4, 6] },
  });
  return {
    height,
    content: (
      <>
        <Axes plot={plot} />
        <Curve plot={plot} data={solovayKitaev} />
        <Curve plot={plot} data={typical} />
        <Curve plot={plot} data={worst} dashed />
        <Label x={plot.x(12)} y={plot.y(solovayKitaev(12)) - 14} anchor="end">
          Solovay-Kitaev, scaling only
        </Label>
        <Label x={plot.x(12)} y={plot.y(worst(12)) - 12} anchor="end">
          dashed: 4 log₂(1/ε), worst case
        </Label>
        <Label x={plot.x(12)} y={plot.y(typical(12)) + 24} anchor="end">
          solid: 3 log₂(1/ε), typical
        </Label>
      </>
    ),
  };
}

export function SynthesisCost() {
  return (
    <Figure
      className="not-prose"
      caption={
        <>
          T-count against precision. The upper curve is (log₂(1/ε))<sup>3.97</sup> with its prefactor set to 1, so only
          its growth means anything. The lower pair are the Ross-Selinger counts for a z-rotation, lower-order terms left
          out.
        </>
      }
    >
      <FigureCanvas
        label="Log base 10 of the T-count against digits of precision from 2 to 12. The Solovay-Kitaev scaling rises from about 3.3 to 6.4. The Ross-Selinger counts, 3 to 4 times log base 2 of 1 over epsilon, rise from about 1.3 to 2.2."
        widths={[330, 640]}
        draw={draw}
      />
    </Figure>
  );
}
