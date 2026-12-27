import { ParametricCurveView, type CurveFrame, type CurveSeries } from "./ParametricCurveView";

export type { CurveFrame, CurveSeries };

/**
 * The server half of the plot. `ParametricCurveView` is a Client Component, so
 * every sample in `frames` is serialized into the page on its way there, and
 * lessons compute them at full double precision: about 55 bytes a point, which
 * was once 39% of the heaviest page on the site. This rounds each coordinate to
 * what the drawing can show, here, before it crosses the boundary.
 * `__tests__/parametricCurvePrecision.test.ts` holds that nothing visible moves.
 */

/** The largest drawing, in pixels, so the precision is fine enough for all. */
const PLOT_WIDTH = 900;
const PLOT_HEIGHT = 300;

/** How far a rounded point may move, in pixels: far below what is visible. */
const TOLERANCE_UNITS = 0.001;

/** Kept whatever the tolerance says, so no sample near zero is annihilated. */
const SIGNIFICANT_DIGIT_FLOOR = 4;

/**
 * The largest step a coordinate may be moved by, in data units, for a plot of
 * `extent` pixels showing a data range of `span`. Rounding to a step
 * `q` has a worst-case error of `q / 2`, which the plot magnifies by
 * `extent / span`, and that product is what `TOLERANCE_UNITS` bounds.
 */
function quantumFor(span: number, extent: number): number | null {
  // A degenerate or non-finite span has no scale to reason about, and the
  // view has its own handling for it. Round nothing.
  if (!Number.isFinite(span) || span <= 0) return null;
  return 2 * TOLERANCE_UNITS * (span / extent);
}

/**
 * `value`, rounded to a step of `quantum`.
 *
 * Expressed in *significant* digits rather than decimal places, which is the
 * same rounding said in the units the number is actually stored in. Decimal
 * places break down at both ends of the corpus's range: a fidelity curve
 * covering 0.98446 to 1 needs six of them to keep its shape, and a
 * path-integral amplitude around 1e-27 would need thirty-three, past the
 * point where a double has digits to drop and past `toFixed`'s own limit.
 * Significant digits are scale-free, so one rule covers both.
 *
 * `k = floor(log10|v|) + 1 + ceil(-log10 q)` is exactly the number of
 * significant digits that rounding to a step of `q` would leave on a value of
 * this magnitude, so this is a restatement, not an approximation.
 */
function round(value: number, quantum: number | null): number {
  if (quantum === null || value === 0 || !Number.isFinite(value)) return value;
  const magnitude = Math.floor(Math.log10(Math.abs(value)));
  const digits = magnitude + 1 + Math.ceil(-Math.log10(quantum));
  if (!Number.isFinite(digits)) return value;
  // `toPrecision` accepts 1..100. Past 100 digits there is nothing left of a
  // double to round anyway, so clamping only makes the call legal.
  return Number(value.toPrecision(Math.min(100, Math.max(SIGNIFICANT_DIGIT_FLOOR, digits))));
}

type Axis = { min: number; max: number; span: number };

/** Min/max over `values`, or null if there is nothing finite to measure. */
function extent(values: number[]): Axis | null {
  const finite = values.filter((value) => Number.isFinite(value));
  if (finite.length === 0) return null;
  const min = Math.min(...finite);
  const max = Math.max(...finite);
  return { min, max, span: max - min };
}

/** Markers and walls span the plot whatever their values, so they set no axis. */
function scalingSeries(frames: CurveFrame[]): CurveSeries[] {
  return frames.flatMap((frame) => frame.series).filter((series) => series.role !== "marker" && series.role !== "apparatus");
}

/**
 * A coordinate of a series that sets the axis, rounded but pinned inside the
 * range it came from. The extremes stay exact, so the axes and their tick
 * labels cannot change.
 */
function roundInDomain(value: number, quantum: number | null, axis: Axis | null): number {
  if (axis === null) return round(value, quantum);
  if (value === axis.min || value === axis.max) return value;
  return Math.min(axis.max, Math.max(axis.min, round(value, quantum)));
}

/** `frames`, with every coordinate rounded to the precision the view can
 *  draw. Exported for the test that pins the rendered figure to the
 *  unrounded one. */
export function roundFrames(frames: CurveFrame[]): CurveFrame[] {
  const scaling = new Set(scalingSeries(frames));
  const points = [...scaling].flatMap((series) => series.points);
  const xAxis = extent(points.map((point) => point.x));
  const yAxis = extent(points.map((point) => point.y));
  const xQuantum = quantumFor(xAxis?.span ?? 0, PLOT_WIDTH);
  const yQuantum = quantumFor(yAxis?.span ?? 0, PLOT_HEIGHT);
  if (xQuantum === null && yQuantum === null) return frames;

  return frames.map((frame) => ({
    ...frame,
    series: frame.series.map((series) => {
      // A marker or wall needs no pinning, but it travels too.
      const sets = scaling.has(series);
      return {
        ...series,
        points: series.points.map((point) => ({
          x: sets ? roundInDomain(point.x, xQuantum, xAxis) : round(point.x, xQuantum),
          y: sets ? roundInDomain(point.y, yQuantum, yAxis) : round(point.y, yQuantum),
        })),
      };
    }),
  }));
}

/** See `./ParametricCurveView.tsx` for what is drawn. */
export function ParametricCurve({
  frames,
  ...rest
}: React.ComponentProps<typeof ParametricCurveView>) {
  return <ParametricCurveView frames={roundFrames(frames)} {...rest} />;
}
