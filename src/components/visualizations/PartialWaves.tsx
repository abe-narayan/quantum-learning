import { ParametricCurve } from "./ParametricCurve";

/*
 * Hard-sphere phase shifts, tan δ_l = j_l(x)/n_l(x) with x = ka, so
 * sin²δ_l = j_l² / (j_l² + n_l²). j_l from its power series (accurate for the
 * x ≤ 4 drawn here), n_l by upward recurrence, which is stable.
 */
function besselJ(l: number, x: number) {
  let term = 1;
  for (let k = 1; k <= l; k += 1) term *= x / (2 * k + 1);
  let sum = term;
  for (let k = 1; k <= 30; k += 1) {
    term *= -(x * x) / 2 / (k * (2 * l + 2 * k + 1));
    sum += term;
  }
  return sum;
}

function besselN(l: number, x: number) {
  let previous = -Math.cos(x) / x;
  if (l === 0) return previous;
  let current = -Math.cos(x) / (x * x) - Math.sin(x) / x;
  for (let n = 1; n < l; n += 1) [previous, current] = [current, ((2 * n + 1) / x) * current - previous];
  return current;
}

/** The l-th partial cross section of a hard sphere, in units of 4πa². */
export function partialCrossSection(l: number, ka: number) {
  const j = besselJ(l, ka);
  const n = besselN(l, ka);
  return ((2 * l + 1) * ((j * j) / (j * j + n * n))) / (ka * ka);
}

/** Summed far enough that the missing terms are invisible up to ka = 4. */
export const totalCrossSection = (ka: number) =>
  Array.from({ length: 14 }, (_, l) => partialCrossSection(l, ka)).reduce((a, b) => a + b, 0);

const XS = Array.from({ length: 161 }, (_, i) => 0.02 + (i / 160) * (4 - 0.02));

const series = (label: string, f: (x: number) => number) => ({ label, points: XS.map((x) => ({ x, y: f(x) })) });

export function PartialWaves() {
  return (
    <ParametricCurve
      frames={[
        {
          paramLabel: "hard sphere",
          series: [
            series("total", totalCrossSection),
            series("l = 0", (x) => partialCrossSection(0, x)),
            series("l = 1", (x) => partialCrossSection(1, x)),
            series("l = 2", (x) => partialCrossSection(2, x)),
          ],
        },
      ]}
      xAxisLabel="ka"
      yAxisLabel="cross section / 4πa²"
      ariaLabel="Hard sphere cross section in units of 4 pi a squared against ka. The s-wave curve starts at 1 and matches the total near ka equals zero. By ka equals 1 the l equals 1 wave adds visibly, and the s-wave falls to zero at ka equals pi while the total stays above 0.5, carried mostly by the l equals 1 and l equals 2 waves."
    />
  );
}
