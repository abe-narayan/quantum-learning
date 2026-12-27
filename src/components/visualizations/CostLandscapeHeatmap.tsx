"use client";

import { Figure } from "@/components/figure/Figure";
import { FigureCanvas, type Frame } from "@/components/figure/FigureCanvas";
import { Label, labelWidth, type Point } from "@/components/figure/marks";
import { Axes, Contours, Dots, formatValue, plotFrame, type Plot } from "@/components/figure/plot";
import { COLOR } from "@/components/figure/spec";

export type CostLandscapeCell = { theta: number; phi: number; value: number };

/* The cubic through b and c whose slopes come from their neighbours. */
const cubic = (a: number, b: number, c: number, d: number, t: number) =>
  b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));

/* The value at position u, counted in grid steps, along equally spaced samples.
   Past an end the neighbour is continued from the last three, so the lines do
   not flatten at the edges. */
function sample(count: number, value: (i: number) => number, u: number) {
  const i = Math.min(count - 2, Math.max(0, Math.floor(u)));
  const at = (k: number) => {
    if (k < 0) return 3 * value(0) - 3 * value(1) + value(2);
    if (k >= count) return 3 * value(count - 1) - 3 * value(count - 2) + value(count - 3);
    return value(k);
  };
  return cubic(at(i - 1), at(i), at(i + 1), at(i + 2), u - i);
}

/* Where a point's name goes: above it, or below at the top edge, kept inside
   the frame. The box is the gap it cuts in the contour lines. */
function placeName(plot: Plot, at: Point, text: string) {
  const x = plot.x(at[0]);
  const y = plot.y(at[1]);
  const anchor = x < plot.left + 40 ? "start" : x > plot.right - 40 ? "end" : "middle";
  const textY = y < plot.top + 28 ? y + 24 : y - 11;
  const width = labelWidth(text) + 10;
  const left = anchor === "start" ? x - 3 : anchor === "end" ? x - width + 3 : x - width / 2;
  return { text, x, textY, anchor, box: { x: left, y: textY - 14, width, height: 18 } } as const;
}

const around = (plot: Plot, [theta, phi]: Point, reach: number) => ({
  x: plot.x(theta) - reach,
  y: plot.y(phi) - reach,
  width: 2 * reach,
  height: 2 * reach,
});

/**
 * A cost landscape over two ansatz angles as a contour map: ink lines labeled
 * with their values, the best grid point (its value is in the caption) and,
 * where an optimizer ran, its steps.
 * The lesson computes the grid (`grid[i][j]` at the i-th theta and j-th phi,
 * both equally spaced) so that only numbers cross to the browser.
 */
export function CostLandscapeHeatmap({
  grid,
  ariaLabel,
  thetaLabel,
  phiLabel,
  levels,
  valueLabel = "⟨H⟩",
  goal = "min",
  exactMin,
  exactLabel = "exact ground energy",
  path,
}: {
  grid: CostLandscapeCell[][];
  ariaLabel: string;
  /** Name of the horizontal axis, with its unit. */
  thetaLabel: string;
  /** Name of the vertical axis, with its unit. */
  phiLabel: string;
  /** The values the contour lines are drawn at. */
  levels: number[];
  valueLabel?: string;
  goal?: "min" | "max";
  /** The true optimal value, printed in the caption after the grid's best. */
  exactMin?: number;
  exactLabel?: string;
  /** The optimizer's parameters after each iteration, first to last. */
  path?: { theta: number; phi: number }[];
}) {
  const rows = grid.length;
  const columns = grid[0].length;
  const best = grid.flat().reduce((a, b) => ((goal === "max" ? b.value > a.value : b.value < a.value) ? b : a));
  const thetas = [grid[0][0].theta, grid[rows - 1][0].theta] as const;
  const phis = [grid[0][0].phi, grid[0][columns - 1].phi] as const;

  const value = (theta: number, phi: number) => {
    const u = ((theta - thetas[0]) / (thetas[1] - thetas[0])) * (rows - 1);
    const v = ((phi - phis[0]) / (phis[1] - phis[0])) * (columns - 1);
    return sample(rows, (i) => sample(columns, (j) => grid[i][j].value, v), u);
  };

  const steps: Point[] = path?.map(({ theta, phi }) => [theta, phi]) ?? [];

  const draw = ({ width }: Frame) => {
    const height = width + 30;
    const plot = plotFrame({
      width,
      height,
      x: { name: thetaLabel, domain: thetas, unit: Math.PI },
      y: { name: phiLabel, domain: phis, unit: Math.PI },
    });
    const bestPoint: Point = [best.theta, best.phi];
    const names = steps.length
      ? [placeName(plot, steps[0], "start"), placeName(plot, steps[steps.length - 1], "end")]
      : [];
    // A wide berth around the best point, so that the small loops circling it
    // stay closed; its neighbours elsewhere on the map carry their values.
    const keepClear = [around(plot, bestPoint, 36), ...steps.map((s) => around(plot, s, 8)), ...names.map((n) => n.box)];
    return {
      height,
      content: (
        <>
          <Contours plot={plot} value={value} levels={levels} keepClear={keepClear} />
          <Axes plot={plot} zero={false} />
          <Dots plot={plot} points={[bestPoint]} ring={steps.length > 0} />
          <Dots plot={plot} points={steps} />
          {names.map((name) => (
            <g key={name.text}>
              {/* A halo alone leaves the line showing around the word. */}
              <rect {...name.box} fill={COLOR.ground} />
              <Label x={name.x} y={name.textY} anchor={name.anchor}>
                <tspan fontWeight={600}>{name.text}</tspan>
              </Label>
            </g>
          ))}
        </>
      ),
    };
  };

  return (
    <Figure
      caption={
        <>
          Lines of equal {valueLabel}, drawn through a {rows} × {columns} grid of computed values. The{" "}
          {steps.length > 0 ? "ring" : "dot"} marks the {goal === "max" ? "highest" : "lowest"} grid value,{" "}
          {formatValue(best.value, 4)}.{exactMin !== undefined && ` The ${exactLabel} is ${formatValue(exactMin, 4)}.`}
          {steps.length > 0 && " The filled dots are the optimizer's steps."}
        </>
      }
    >
      <FigureCanvas label={ariaLabel} draw={draw} widths={[350, 560]} />
    </Figure>
  );
}
