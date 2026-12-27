import type { Grid1D } from "@/lib/quantum/wavefunction";
import type { TunnelingFrame } from "./tunnelingTrajectory";

const WIDTH = 640;
const HEIGHT = 200;
const PADDING_X = 12;
const PADDING_TOP = 12;
const PADDING_BOTTOM = 16;
const PLOT_HEIGHT = HEIGHT - PADDING_TOP - PADDING_BOTTOM;
const BASELINE_Y = HEIGHT - PADDING_BOTTOM;

function pathFrom(xs: readonly number[], ys: readonly number[]): string {
  return xs.map((x, i) => `${i === 0 ? "M" : "L"} ${x.toFixed(2)} ${ys[i].toFixed(2)}`).join(" ");
}

function scaleX(xValues: readonly number[]): (x: number) => number {
  const min = xValues[0];
  const max = xValues[xValues.length - 1];
  const span = max - min || 1;
  return (x) => PADDING_X + ((x - min) / span) * (WIDTH - 2 * PADDING_X);
}

/**
 * One precomputed trajectory frame: |psi(x)|^2 as a filled curve, shaded darker
 * beyond the barrier's far edge so the transmitted piece is told apart. The
 * barrier is schematic, on its own vertical scale. No SVG text: the labels are
 * HTML so they keep their size at any width.
 */
export function TunnelingIntroCanvas({
  grid,
  frame,
  maxDensity,
  barrierLeftEdge,
  barrierRightEdge,
  barrierHeight,
  ariaLabel,
}: {
  grid: Grid1D;
  frame: TunnelingFrame;
  maxDensity: number;
  barrierLeftEdge: number;
  barrierRightEdge: number;
  barrierHeight: number;
  ariaLabel: string;
}) {
  const toX = scaleX(grid.x as number[]);
  const xs = grid.x.map(toX);
  const ys = frame.density.map((p) => BASELINE_Y - (p / maxDensity) * PLOT_HEIGHT);

  const rightEdgeX = toX(barrierRightEdge);
  const leftEdgeX = toX(barrierLeftEdge);

  // Split the filled curve into a reflected-side path (x <= barrier's far
  // edge) and a transmitted-side path (x > barrier's far edge), sharing the
  // one boundary point so the two fills meet with no gap or overlap.
  let splitIndex = grid.x.findIndex((x) => x > barrierRightEdge);
  if (splitIndex === -1) splitIndex = grid.x.length - 1;
  if (splitIndex === 0) splitIndex = 1;

  const leftXs = xs.slice(0, splitIndex + 1);
  const leftYs = ys.slice(0, splitIndex + 1);
  const rightXs = xs.slice(splitIndex);
  const rightYs = ys.slice(splitIndex);

  // Barrier schematic: a flat-topped rectangle outline at a fixed display
  // height (never the physics scale) — same "schematic, its own scale"
  // framing WavefunctionCanvas uses for V(x).
  const barrierTopY = PADDING_TOP;
  const barrierPath = [
    `M ${leftEdgeX.toFixed(2)} ${BASELINE_Y}`,
    `L ${leftEdgeX.toFixed(2)} ${barrierTopY}`,
    `L ${rightEdgeX.toFixed(2)} ${barrierTopY}`,
    `L ${rightEdgeX.toFixed(2)} ${BASELINE_Y}`,
  ].join(" ");

  const transmittedPct = Math.round(frame.transmittedFraction * 100);
  const reflectedPct = Math.round(frame.reflectedFraction * 100);
  const area = (px: number[], py: number[]) => `${pathFrom(px, py)} L ${px[px.length - 1]} ${BASELINE_Y} L ${px[0]} ${BASELINE_Y} Z`;

  return (
    <div>
      {/* The SVG's aria-label already says this split. */}
      <div aria-hidden="true" className="mb-2 flex flex-wrap justify-between gap-x-4 tabular-nums">
        <span>Near side {reflectedPct}%</span>
        <span className="max-sm:order-last max-sm:w-full">
          Barrier <i>V</i>
          <sub>0</sub> = {barrierHeight}
        </span>
        <span>Got through {transmittedPct}%</span>
      </div>

      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="w-full" role="img" aria-label={ariaLabel}>
        <path
          d={barrierPath}
          fill="var(--fig-apparatus)"
          stroke="var(--fig-edge)"
          strokeWidth={1.75}
          vectorEffect="non-scaling-stroke"
        />
        <line
          x1={PADDING_X}
          y1={BASELINE_Y}
          x2={WIDTH - PADDING_X}
          y2={BASELINE_Y}
          stroke="var(--fig-ink)"
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={area(leftXs, leftYs)}
          fill="var(--fig-fill)"
          stroke="var(--fig-ink)"
          strokeWidth={2.25}
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={area(rightXs, rightYs)}
          fill="var(--fig-fill-2)"
          stroke="var(--fig-ink)"
          strokeWidth={2.25}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
}
