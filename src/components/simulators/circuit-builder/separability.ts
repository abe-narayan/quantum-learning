import type { StateVector } from "@/lib/quantum/state";
import { pureStateDensityMatrix, purity } from "@/lib/quantum/densityMatrix";
import { partialTrace } from "@/lib/quantum/partialTrace";

const PURITY_TOLERANCE = 1e-6;

/**
 * The qubits that have no state of their own: those whose reduced density
 * matrix is mixed (Tr(ρ_i²) < 1). Partial trace and purity work for any number
 * of qubits, unlike `entanglementEntropy`, which takes exactly 2.
 */
export function entangledQubits(state: StateVector): number[] {
  if (state.numQubits <= 1) return [];
  const rho = pureStateDensityMatrix(state);
  const all = Array.from({ length: state.numQubits }, (_, qubit) => qubit);
  return all.filter((qubit) => {
    const others = all.filter((q) => q !== qubit);
    return purity(partialTrace(rho, state.numQubits, others)) < 1 - PURITY_TOLERANCE;
  });
}

/** Whether the state is one state for each qubit, all multiplied together. */
export const isFullyProductState = (state: StateVector) => entangledQubits(state).length === 0;
