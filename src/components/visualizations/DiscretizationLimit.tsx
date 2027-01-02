"use client";

import { useState } from "react";
import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Readouts, Slider } from "@/components/figure/controls";
import { Label, Tex } from "@/components/figure/marks";
import { Axes, Curve, plotFrame } from "@/components/figure/plot";
import { COLOR, STROKE } from "@/components/figure/spec";

/** Standard deviation of the fixed Gaussian |ψ(x)|². */
const SIGMA = 1.2;
/** The grid covers four standard deviations on each side. */
const HALF_WIDTH = 4 * SIGMA;
const CELLS = [4, 8, 12, 20, 32, 50, 80, 140];

const density = (x: number) => Math.exp(-(x * x) / (2 * SIGMA * SIGMA)) / (SIGMA * Math.sqrt(2 * Math.PI));

/* Each cell's height is |ψ|² at its middle, so its area is |cᵢ|². */
function grid(n: number) {
  const dx = (2 * HALF_WIDTH) / n;
  const cells = Array.from({ length: n }, (_, i) => {
    const from = -HALF_WIDTH + i * dx;
    return { from, height: density(from + dx / 2) };
  });
  return { n, dx, cells, sum: cells.reduce((total, cell) => total + cell.height * dx, 0) };
}

const GRIDS = CELLS.map(grid);

function draw({ width, narrow }: Frame, { dx, cells }: ReturnType<typeof grid>) {
  const height = narrow ? 264 : 300;
  const plot = plotFrame({
    width,
    height,
    x: { name: "position x", domain: [-HALF_WIDTH, HALF_WIDTH], ticks: [-4, -2, 0, 2, 4] },
    y: { name: "probability density", domain: [0, 0.38], ticks: [0, 0.1, 0.2, 0.3] },
  });
  const { x, y, bottom } = plot;
  // Past about 50 cells an outline on every bar would be nearly all the ink.
  const outlined = cells.length <= 50;

  return {
    height,
    content: (
      <>
        {cells.map((cell) => (
          <rect
            key={cell.from}
            x={x(cell.from)}
            y={y(cell.height)}
            width={x(cell.from + dx) - x(cell.from)}
            height={bottom - y(cell.height)}
            fill={COLOR.fill2}
            stroke={outlined ? COLOR.ink : undefined}
            strokeWidth={outlined ? STROKE.line : undefined}
          />
        ))}
        <Axes plot={plot} />
        <Curve plot={plot} data={density} />
        {/* Above the coarsest bars, which stop at 0.2, and clear of the curve. */}
        <Tex x={x(1.1)} y={y(0.29)} halo="ground">
          |ψ(x)|^2
        </Tex>
        <Label x={x(-HALF_WIDTH) + 8} y={y(0.3)} halo="ground">
          bar area = |cᵢ|²
        </Label>
      </>
    ),
  };
}

/**
 * A grid of cells under one Gaussian density. The reader refines the grid: the
 * bars fuse into the curve, and the sum of their areas stays near 1.
 */
export function DiscretizationLimit({ ariaLabel }: { ariaLabel: string }) {
  const [index, setIndex] = useState(0);
  const chosen = GRIDS[index];

  return (
    <Figure
      panel
      className="not-prose"
      caption="A grid of cells under a Gaussian density |ψ|². A bar's height is |ψ|² at the middle of its cell and its width is Δx, so its area is |cᵢ|², the number the Born rule sums to 1. On the coarsest grid this sampling leaves the sum at 0.9856. On fine grids it settles at 0.9999, because the grid stops four standard deviations from the middle. Position is in arbitrary units of length."
    >
      <FigureCanvas label={ariaLabel} draw={(frame) => draw(frame, chosen)} />
      <div className="mt-4 grid items-start gap-x-10 gap-y-3 sm:grid-cols-2">
        <Slider
          label="Number of cells N"
          value={index}
          min={0}
          max={GRIDS.length - 1}
          step={1}
          format={(i) => `${GRIDS[i].n}`}
          onChange={setIndex}
        />
        <Readouts
          items={[
            { label: "Cell width Δx", value: chosen.dx.toFixed(2) },
            { label: "Sum of bar areas Σ|cᵢ|²", value: chosen.sum.toFixed(4) },
          ]}
        />
      </div>
    </Figure>
  );
}
