/**
 * The words under each setup: one sentence on what the picture shows now, one
 * thing to try. Every number is rounded the way the picture prints it.
 */
import { classicalSumProbability, crossBasisProbability, interferenceProbability } from "@/lib/quantum/amplitude";
import { Complex } from "@/lib/quantum/complex";

export type Words = { sentence: string; tryThis: string };

/** Radians to whole degrees, with a real minus sign. */
export const degreesText = (radians: number) => `${Math.round((radians * 180) / Math.PI) + 0}°`.replace("-", "−");

const percent = (value: number) => Math.round(value * 100);

/** A probability as printed: 0% and 100% only for an outcome that is impossible or certain. */
export function chance(p: number) {
  if (p < 1e-6) return "0%";
  if (p > 1 - 1e-6) return "100%";
  // A half goes to the even number, so that 12.5% and 87.5% still add to 100%.
  const down = Math.floor(100 * p);
  const half = Math.abs(100 * p - down - 0.5) < 1e-9;
  const whole = half ? down + (down % 2) : percent(p);
  return whole === 0 ? "under 1%" : whole === 100 ? "over 99%" : `${whole}%`;
}

const EMPTY = 0.005;

export function oneAmplitudeWords(z: Complex): Words {
  const size = z.magnitude();
  if (size < EMPTY) {
    return {
      sentence: "The amplitude is zero, so this outcome never happens.",
      tryThis: "Drag the tip of the arrow out from the center.",
    };
  }
  return {
    sentence: `The arrow is ${size.toFixed(2)} long at ${degreesText(z.phase())}. The outcome it belongs to has probability ${chance(z.magnitudeSquared())}.`,
    tryThis: "Turn the phase slider all the way round and watch the bar.",
  };
}

/** What to try when one of the two arrows has no length, or null if both do. */
function lengthen(alpha: Complex, beta: Complex) {
  if (beta.magnitude() < EMPTY) return "β has length 0, so there is no arrow to turn. Lower |α| with the magnitude slider.";
  if (alpha.magnitude() < EMPTY) return "Raise |α| with the magnitude slider to give α some length.";
  return null;
}

/** α and β reaching the same outcome. */
export function sumWords(alpha: Complex, beta: Complex): Words {
  const quantum = percent(interferenceProbability(alpha, beta));
  const classical = percent(classicalSumProbability(alpha, beta));
  const compared = quantum > classical ? "more than" : quantum < classical ? "less than" : "the same as";
  return {
    sentence: `α and β are two ways to reach one outcome. Adding the arrows and then squaring gives ${(quantum / 100).toFixed(2)}, ${compared} the ${(classical / 100).toFixed(2)} you get by squaring each arrow and then adding. These are relative weights, not probabilities.`,
    tryThis: lengthen(alpha, beta) ?? "Drag the end of β round its circle.",
  };
}

/** α|0⟩ + β|1⟩ measured in the |+⟩, |−⟩ basis. */
export function basisWords(alpha: Complex, beta: Complex): Words {
  return {
    sentence: `This state gives + with probability ${chance(crossBasisProbability(alpha, beta))} in the |+⟩, |−⟩ basis, and 0 with probability ${chance(alpha.magnitudeSquared())} in the |0⟩, |1⟩ basis.`,
    tryThis: lengthen(alpha, beta) ?? "Turn β and watch which bars move.",
  };
}

/** α|0⟩ + β|1⟩, with α at phase γ and β a further δ round. Radians. */
export function phaseWords(alpha: Complex, beta: Complex, gamma: number, delta: number): Words {
  const empty = alpha.magnitude() < EMPTY ? "α" : beta.magnitude() < EMPTY ? "β" : null;
  if (empty) {
    return {
      sentence: `${empty} has length 0, so there is no relative phase to measure.`,
      tryThis: "Give both arrows some length with the magnitude slider.",
    };
  }
  const apart = Math.abs(Math.round((delta * 180) / Math.PI));
  const sentence =
    apart === 0
      ? `Both arrows point the same way, at ${degreesText(gamma)}.`
      : apart === 180
        ? `The arrows point in opposite directions, with α at ${degreesText(gamma)}.`
        : `α is at ${degreesText(gamma)}, and β is ${apart}° ${delta > 0 ? "ahead of" : "behind"} it.`;
  return {
    sentence,
    tryThis:
      "Turn α’s arrow, which takes β with it, then turn β’s alone, and watch α*β. Neither turn moves a bar. To see δ change a result, choose Two, where the arrows are added.",
  };
}
