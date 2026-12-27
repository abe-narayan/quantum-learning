"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label } from "@/components/figure/marks";
import { Axes, plotFrame } from "@/components/figure/plot";
import { COLOR, LEVEL_DASH, STROKE } from "@/components/figure/spec";

/** Widest first, so that each narrower block is painted over the wider ones. */
const WIDTHS = [4, 1, 0.25];

function draw({ width, narrow }: Frame) {
  const height = narrow ? 280 : 300;
  const plot = plotFrame({
    width,
    height,
    x: { name: "position x", domain: [0, 4.6], ticks: [0, 1, 2, 3, 4] },
    y: { name: "probability density |ψ|²", domain: [0, 4.5], ticks: [0, 1, 2, 3, 4] },
  });
  const { x, y, left, right, bottom } = plot;

  return {
    height,
    content: (
      <>
        {WIDTHS.map((L) => (
          <rect key={L} x={x(0)} y={y(1 / L)} width={x(L) - x(0)} height={bottom - y(1 / L)} fill={COLOR.fill} />
        ))}
        <line x1={left} y1={y(1)} x2={right} y2={y(1)} stroke={COLOR.ink} strokeWidth={STROKE.line} strokeDasharray={LEVEL_DASH} />
        <Axes plot={plot} />
        {WIDTHS.map((L) => (
          <path
            key={L}
            d={`M${x(0)} ${y(1 / L)}H${x(L)}V${bottom}`}
            fill="none"
            stroke={COLOR.ink}
            strokeWidth={STROKE.curve}
          />
        ))}
        <Label x={x(0.25) + 8} y={y(4) + 14}>
          L = 0.25, height 4
        </Label>
        <Label x={x(1) + 8} y={y(1) - 10} halo="ground">
          L = 1, height 1
        </Label>
        <Label x={x(4) - 8} y={y(0.25) - 8} anchor="end">
          L = 4, height 0.25
        </Label>
        <Label x={right} y={y(1) - 8} anchor="end" muted>
          {narrow ? "" : "density 1"}
        </Label>
      </>
    ),
  };
}

/** Three top-hat densities 1/L on [0, L]: each block has area 1. */
export function TopHatDensities() {
  return (
    <Figure
      className="not-prose"
      caption="The density |ψ|² = 1/L of a top-hat wavefunction for three widths, in any one unit of length. Every block has area 1, so the narrowest one rises to a density of 4."
    >
      <FigureCanvas
        label="Three rectangles starting at x = 0 on one set of axes: width 4 and height 0.25, width 1 and height 1, width 0.25 and height 4. Each has area 1, and the narrowest rises far above a density of 1."
        draw={draw}
      />
    </Figure>
  );
}
