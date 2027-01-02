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
    incorrectFeedback: "Look at the two terms being subtracted: do they differ at all? Work out the difference first, then take its norm.",
  },
  hints: [
    { text: "Compare the two terms being subtracted. Do they differ in any component?" },
    { text: "A norm is the square root of the sum of the squared sizes of the components. Apply that to the vector you are left with." },
    { text: "Do not assume the result has length 1 just because $|a\\rangle$ does. Apply the norm to the components of the difference, not to the two terms separately." },
  ],
  solution: {
    steps: [{ description: "$|a\\rangle\\otimes|a\\rangle  -|a\\rangle\\otimes|a\\rangle = 0$ exactly (subtracting a vector from itself), so its norm is exactly 0." }],
    finalAnswer: "0",
  },
  explanation: {
    correctIdea: "Antisymmetrizing a state with itself gives the zero vector. It cannot be normalized, so no two identical fermions can both be in $|a\\rangle$: the Pauli principle.",
    whyCorrect: "Subtracting any vector from itself gives exactly the zero vector, term by term, whatever $|a\\rangle$ is.",
    whyWrong: ["A nonzero answer treats the two terms as different vectors. They are the same vector both times."],
  },
};
