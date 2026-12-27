import type { NumericProblem } from "@/lib/problems/types";

const value = 0;

export const zeroVectorIsExact: NumericProblem = {
  meta: {
    slug: "zero-vector-is-exact",
    title: "The Norm of the Antisymmetrized State",
    course: "identical-particles",
    lesson: "quantum-mechanics/identical-particles/the-pauli-exclusion-principle",
    difficulty: "beginner",
    estimatedMinutes: 3,
    problemType: "numeric",
    tags: ["pauli-exclusion"],
    prerequisites: ["quantum-mechanics/identical-particles/the-pauli-exclusion-principle"],
  },
  question: {
    type: "numeric",
    prompt: "Compute ‖$|a\\rangle\\otimes|a\\rangle  -|a\\rangle\\otimes|a\\rangle$‖ for any normalized single-particle state $|a\\rangle$ (this is what antisymmetrizing a state with itself gives before normalizing).",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0.0001,
    nearMisses: [
      { value: 1, tolerance: 0.01, feedback: "1 is the norm of $|a\\rangle\\otimes|a\\rangle$ itself. The expression subtracts that vector from an identical copy before any norm is taken." },
      { value: 1.4142135623730951, tolerance: 0.01, feedback: "$\\sqrt{2}$ adds the two norms in quadrature, as though the terms were orthogonal. They are the same vector, so they cancel component by component instead." },
      { value: 2, tolerance: 0.01, feedback: "2 is what the two copies would give if they were added. The expression subtracts, which is what makes antisymmetrizing a state with itself return nothing." },
    ],
    incorrectFeedback: "Subtracting any vector from itself gives the zero vector, term by term, and the zero vector's norm carries no floating-point ambiguity. If you got something tiny but nonzero, you computed a difference of two different vectors.",
  },
  hints: [
    { text: "$|a\\rangle\\otimes|a\\rangle$ minus itself is the zero vector, term by term." },
    { text: "The norm of the zero vector is exact, with no floating-point ambiguity." },
    { text: "This is why antisymmetrizing a state with itself cannot be normalized: the norm is exactly zero, not approximately zero." },
  ],
  solution: {
    steps: [{ description: "$|a\\rangle\\otimes|a\\rangle  -|a\\rangle\\otimes|a\\rangle = 0$ exactly (subtracting a vector from itself), so its norm is exactly 0." }],
    finalAnswer: "0",
  },
  explanation: {
    correctIdea: "The vanishing behind Pauli exclusion is an exact algebraic identity that holds for any choice of $|a\\rangle$, with no numerical fragility.",
    whyCorrect: "Subtracting any vector from itself is always exactly the zero vector, term by term, with no rounding involved.",
    whyWrong: ["A nonzero answer would only occur from floating-point error in a different (non-exact) subtraction, which is not the case here, since it's the same vector both times."],
  },
};
