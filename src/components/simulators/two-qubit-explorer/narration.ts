import type { QubitMeasurementResult } from "@/lib/quantum/measurement";
import type { StateVector } from "@/lib/quantum/state";
import { chanceGivenRow, chanceOfOne, concurrence, isEntangled, percent } from "./model";

/* As in `percent`, so that a sentence says "always" only where the picture says 0% or 100%. */
const CERTAIN = 1 - 1e-9;
const IMPOSSIBLE = 1e-9;

/**
 * What measuring one qubit of the pair did. What it says about the other qubit
 * depends on the state before (independent or entangled) and after (certain or
 * still a matter of odds), and never that anything travelled between them.
 */
export function qubitMeasurementNarration(before: StateVector, result: QubitMeasurementResult): string {
  const { qubit, outcome, probability, collapsed } = result;
  const got = `Qubit ${qubit} read ${outcome}`;
  if (probability > CERTAIN) return `${got}. That was already certain, so the state is unchanged.`;

  const other = qubit === 0 ? 1 : 0;
  if (!isEntangled(before)) {
    return `${got}. Qubit ${other} was independent of it, so its chances are the same as before.`;
  }

  const one = chanceOfOne(collapsed, other);
  const now =
    one > CERTAIN || one < 1 - CERTAIN
      ? `Qubit ${other} is now certain to read ${Math.round(one)}`
      : `The chance that qubit ${other} reads 1 is now ${percent(one)}`;
  return `${got}. ${now}, for anyone who knows this result. No signal was sent to qubit ${other}, and whoever holds it without hearing the result has the same chances as before.`;
}

/** What the state on screen says about the two qubits. */
export function describeState(psi: StateVector): string {
  const [zero, one] = [chanceGivenRow(psi, 0), chanceGivenRow(psi, 1)];
  const chances = [chanceOfOne(psi, 0), chanceOfOne(psi, 1)];
  const overall = chances[1];

  if (!isEntangled(psi)) {
    const [certain0, certain1] = chances.map((p) => p < IMPOSSIBLE || p > CERTAIN);
    const [a, b] = chances.map(Math.round);
    if (certain0 && certain1) return `Both results are certain here. Qubit 0 reads ${a} and qubit 1 reads ${b}.`;
    if (certain0) return `Qubit 0 always reads ${a}. The chance that qubit 1 reads 1 is ${percent(overall)}.`;
    if (certain1) return `Qubit 1 always reads ${b}, whatever qubit 0 reads.`;
    return `This is a product state. The chance that qubit 1 reads 1 is ${percent(overall)} whichever way qubit 0 reads, so all three bars split at the same place.`;
  }

  // An entangled state has both rows, so neither chance is null.
  const [given0, given1] = [zero!, one!];
  if (given0 < IMPOSSIBLE && given1 > CERTAIN) {
    return "Only 00 and 11 ever happen, so the two qubits always read alike. The pair is entangled.";
  }
  if (given1 < IMPOSSIBLE && given0 > CERTAIN) {
    return "Only 01 and 10 ever happen, so the two qubits always read opposite. The pair is entangled.";
  }
  if (Math.abs(given0 - given1) < 5e-4 && concurrence(psi) > 0.05) {
    return `The pair is entangled, yet the chance that qubit 1 reads 1 is ${percent(overall)} whichever way qubit 0 reads. The phases are what set it apart from a product state.`;
  }
  return `The pair is entangled. When qubit 0 reads 0, the chance that qubit 1 reads 1 is ${percent(given0)}. When qubit 0 reads 1, it is ${percent(given1)}.`;
}
