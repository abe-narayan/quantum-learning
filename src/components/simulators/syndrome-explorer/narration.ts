/**
 * What happened, for the errored qubits on screen. Past one error the decoder
 * is wrong, and in both codes the end result swaps the two codewords: a logical
 * bit flip even when the physical errors were Z.
 */
export function syndromeNarration({
  mode,
  errors,
  correctedQubit,
}: {
  mode: "bit-flip" | "phase-flip";
  errors: readonly number[];
  correctedQubit: number | null;
}): string {
  const gate = mode === "bit-flip" ? "X" : "Z";

  if (errors.length === 0) return "Both checks read 0, so the decoder leaves the qubits alone.";
  if (errors.length === 1) {
    return `The checks point to qubit ${correctedQubit}. The decoder applies ${gate} there, and the stored qubit is back as it started.`;
  }
  if (errors.length === 2) {
    return `One error on qubit ${correctedQubit} would give these same readings, and the decoder applies ${gate} to it. Now all three have had ${gate === "X" ? "an X" : "a Z"}, and the stored 0 and 1 have traded places, a logical bit flip.`;
  }
  return "Each pair of neighbors still agrees, so both checks read 0 and the decoder does nothing. The stored 0 and 1 have traded places all the same, a logical bit flip.";
}
