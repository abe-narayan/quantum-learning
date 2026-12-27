/** A linear map from data to pixels. `invert` goes back, for dragging. */
export function linearScale(domain: readonly [number, number], range: readonly [number, number]) {
  const k = (range[1] - range[0]) / (domain[1] - domain[0]);
  const scale = (value: number) => range[0] + (value - domain[0]) * k;
  scale.invert = (pixel: number) => domain[0] + (pixel - range[0]) / k;
  return scale;
}

/**
 * Three to five round ticks inside [min, max]. With `unit = Math.PI` the ticks
 * are round multiples of π (steps of π/4, π/2, π, 2π and so on).
 */
export function niceTicks(min: number, max: number, unit = 1): number[] {
  const lo = Math.min(min, max) / unit;
  const hi = Math.max(min, max) / unit;
  if (!(hi > lo)) return [min];

  const smallest = (hi - lo) / 5;
  const power = unit === 1 ? 10 ** Math.floor(Math.log10(smallest)) : 2 ** Math.floor(Math.log2(smallest));
  const steps =
    unit === 1
      ? [1, 2, 2.5, 5, 10, 20].map((m) => m * power)
      : [1, 2, 4].map((m) => m * power);

  // The tolerance keeps an end such as 0.30000000000000004 from being dropped.
  const first = (step: number) => Math.ceil(lo / step - 1e-9);
  const count = (step: number) => Math.floor(hi / step + 1e-9) - first(step) + 1;
  const step = steps.find((s) => count(s) <= 5) ?? steps[steps.length - 1];

  return Array.from({ length: count(step) }, (_, i) => Number(((first(step) + i) * step).toPrecision(12)) * unit);
}

/**
 * A number as a textbook prints it: whole numbers to ten million in full, others
 * from 0.001 up in decimals, the rest as 3.50×10⁻⁵.
 */
export function formatPower(value: number, figures = 3): string {
  if (value === 0) return "0";
  const sign = value < 0 ? "−" : "";
  const size = Math.abs(value);
  if (Number.isInteger(size) && size < 1e7) return sign + size.toLocaleString("en-US");
  const [mantissa, exponent] = size.toExponential(figures - 1).split("e");
  const power = Number(exponent);
  if (power >= -3 && power < figures) return sign + size.toPrecision(figures);
  const raised = String(power).replace(/./g, (c) => (c === "-" ? "⁻" : "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(c)]));
  return `${sign}${mantissa}×10${raised}`;
}

/** A tick or value label: a true minus sign, 0 as 0, multiples of π as π. */
export function formatTick(value: number): string {
  if (Math.abs(value) < 1e-12) return "0";
  const sign = value < 0 ? "−" : "";
  const size = Math.abs(value);
  for (const q of [1, 2, 3, 4, 6, 8]) {
    const p = (size * q) / Math.PI;
    const n = Math.round(p);
    if (n > 0 && Math.abs(p - n) < 1e-9) {
      return `${sign}${n === 1 ? "" : n}π${q === 1 ? "" : `/${q}`}`;
    }
  }
  return sign + String(Number(size.toPrecision(12)));
}
