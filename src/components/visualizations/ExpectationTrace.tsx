import { ParametricCurveView, type CurveSeries } from "./ParametricCurveView";

export type TracePoint = { t: number; value: number };

export type TraceSeries = {
  label: string;
  /** "reference" for a closed-form curve to compare with: it is drawn dashed. */
  role?: "reference";
  points: TracePoint[];
};

/**
 * A scalar against time, e.g. ⟨x⟩(t) or σ(t)², drawn as a fixed set of curves.
 * The lesson computes the points from its own closed forms.
 */
export function ExpectationTrace({
  series,
  xLabel,
  yLabel,
  annotation,
  ariaLabel,
}: {
  series: TraceSeries[];
  /** Name of the time axis, with its unit. */
  xLabel: string;
  /** Name of the plotted quantity, e.g. "⟨x⟩(t)", with its unit. */
  yLabel: string;
  /** Caption under the plot. */
  annotation?: string;
  ariaLabel: string;
}) {
  const curves: CurveSeries[] = series.map(({ label, role, points }) => ({
    label,
    role,
    points: points.map(({ t, value }) => ({ x: t, y: value })),
  }));
  return (
    <ParametricCurveView
      frames={[{ paramLabel: "", series: curves }]}
      xAxisLabel={xLabel}
      yAxisLabel={yLabel}
      caption={annotation}
      ariaLabel={ariaLabel}
    />
  );
}
