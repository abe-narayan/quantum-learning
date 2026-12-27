import { Figure } from "@/components/figure/Figure";
import { MathText } from "@/components/ui/MathText";
import { renderMath } from "@/lib/math/renderMath.mjs";
import type { Complex } from "@/lib/quantum/complex";
import { formatAmplitudeLatex } from "@/lib/quantum/format";
import type { StateVector } from "@/lib/quantum/state";

const PROBABILITY_EPSILON = 1e-9;

const near = (a: number, b: number) => Math.abs(a - b) < PROBABILITY_EPSILON;
/** Whether two decimals say less than the number does. */
const rounded = (x: number) => !near(x, Number(x.toFixed(2)));

/** The sizes a textbook writes as fractions, as numerator and denominator. */
const FRACTIONS = [
  { size: Math.SQRT1_2, denominator: "\\sqrt2" },
  { size: 0.5, denominator: "2" },
];

/** An amplitude that is purely real or purely imaginary, taken apart. */
function pure({ re, im }: Complex) {
  if (!near(im, 0) && !near(re, 0)) return null;
  const imaginary = near(re, 0);
  const value = imaginary ? im : re;
  return { minus: value < 0, size: Math.abs(value), unit: imaginary ? "i" : "" };
}

/** One term of the sum: its sign apart, and a coefficient of 1 left out. */
function term(amplitude: Complex) {
  const part = pure(amplitude);
  if (!part) {
    // A sum of a real and an imaginary part keeps its signs inside brackets.
    return {
      minus: false,
      coefficient: `(${formatAmplitudeLatex(amplitude)})`,
      approximate: rounded(amplitude.re) || rounded(amplitude.im),
    };
  }
  const { minus, size, unit } = part;
  if (near(size, 1)) return { minus, coefficient: unit, approximate: false };
  const fraction = FRACTIONS.find((f) => near(size, f.size));
  if (fraction) {
    return { minus, coefficient: `\\dfrac{${unit || 1}}{${fraction.denominator}}`, approximate: false };
  }
  return { minus, coefficient: `${size.toFixed(2)}${unit}`, approximate: rounded(size) };
}

const join = (terms: { minus: boolean; tex: string }[]) =>
  terms.map(({ minus, tex }, i) => `${i === 0 ? (minus ? "-" : "") : minus ? " - " : " + "}${tex}`).join("");

/** `= ...`, or `\approx ...` where a printed amplitude was rounded. */
function expansion(state: StateVector) {
  const terms = state.amplitudes
    .map((amplitude, index) => ({ amplitude, ket: `|${state.basisLabel(index)}\\rangle` }))
    .filter(({ amplitude }) => amplitude.magnitudeSquared() > PROBABILITY_EPSILON);
  if (terms.length === 0) return "= 0";

  // A size every amplitude shares is written once, in front.
  const shared =
    terms.length > 1 &&
    FRACTIONS.find((f) => terms.every(({ amplitude }) => near(pure(amplitude)?.size ?? 0, f.size)));
  if (shared) {
    const inside = join(
      terms.map(({ amplitude, ket }) => {
        const { minus, unit } = pure(amplitude)!;
        return { minus, tex: unit + ket };
      })
    );
    // Sized by hand, so the line can still break between terms.
    return `= \\dfrac{1}{${shared.denominator}}\\bigl(${inside}\\bigr)`;
  }

  const written = terms.map(({ amplitude, ket }) => ({ ...term(amplitude), ket }));
  const relation = written.some((t) => t.approximate) ? "\\approx" : "=";
  return `${relation} ${join(written.map(({ minus, coefficient, ket }) => ({ minus, tex: coefficient + ket })))}`;
}

/**
 * A state of the engine written out in the computational basis, with the
 * probability of each outcome. The numbers come from a real `StateVector`, so
 * the math cannot drift from what the engine computes. A Server Component: the
 * equation is typeset at build time and wraps like a line of text.
 */
export function QuantumStateDisplay({
  state,
  label,
  name = "$|\\psi\\rangle$",
  showProbabilities = true,
}: {
  state: StateVector;
  /** Text, with math between `$...$`. */
  label?: string;
  /** The left side of the equation, as `$...$`. */
  name?: string;
  showProbabilities?: boolean;
}) {
  return (
    // Lessons set some of these side by side in a grid, which has its own gap.
    <Figure className="[.grid>&]:my-0">
      <div className="not-prose">
        {label && (
          <p className="max-w-measure font-serif text-t2 leading-snug">
            <MathText text={label} />
          </p>
        )}
        <p
          className="mt-1.5 font-serif text-t3 leading-relaxed"
          dangerouslySetInnerHTML={{ __html: renderMath(`${name.slice(1, -1)} ${expansion(state)}`) }}
        />
        {showProbabilities && (
          // The bar is hidden from screen readers: the percentage says it.
          <ul aria-label="Measurement probability" className="mt-3 grid w-full max-w-sm grid-cols-[auto_1fr] gap-x-3">
            {state.probabilities().map((probability, index) =>
              probability > PROBABILITY_EPSILON ? (
                <li key={index} className="col-span-full grid grid-cols-subgrid items-center">
                  <span
                    className="font-serif text-t2"
                    dangerouslySetInnerHTML={{ __html: renderMath(`P(${state.basisLabel(index)})`) }}
                  />
                  {/* The percentage stands at the end of its bar, so the
                      longest bar stops short of the track by its width. */}
                  <span className="flex items-center self-stretch border-l border-ink">
                    <span
                      aria-hidden
                      className="h-3.5 border border-l-0 border-ink bg-(--fig-fill)"
                      style={{ width: `calc((100% - 3.5rem) * ${probability})` }}
                    />
                    <span className="pl-2 font-sans text-t1 tabular-nums">
                      {probability < 0.005 ? "<1" : Math.round(probability * 100)}%
                    </span>
                  </span>
                </li>
              ) : null
            )}
          </ul>
        )}
      </div>
    </Figure>
  );
}
