import type { MultipleChoiceProblem } from "@/lib/problems/types";

export const identifyingInvalidKrausSet: MultipleChoiceProblem = {
  meta: {
    slug: "identifying-invalid-kraus-set",
    title: "Which Kraus Set Is Not Trace-Preserving?",
    course: "advanced-quantum-mechanics",
    lesson: "quantum-mechanics/advanced-quantum-mechanics/open-quantum-systems-and-kraus-operators",
    difficulty: "intermediate",
    estimatedMinutes: 4,
    problemType: "multiple-choice",
    tags: ["open-systems", "kraus-operators"],
    prerequisites: ["quantum-mechanics/advanced-quantum-mechanics/open-quantum-systems-and-kraus-operators"],
  },
  question: {
    type: "multiple-choice",
    prompt: "Which of these single-operator Kraus sets {$K_{0}$} is not a valid (trace-preserving) quantum channel?",
    options: [
      { id: "a", text: "$K_{0} = 2\\cdot I$ (twice the identity)" },
      { id: "b", text: "$K_{0} = I$ (the 2×2 identity matrix)" },
      { id: "c", text: "$K_{0} = X$ (the Pauli-X bit-flip matrix)" },
      { id: "d", text: "$K_{0} = H$ (the Hadamard basis-change matrix)" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "$K_{0}^{\\dagger} K_{0} = I^{\\dagger} I = I$, so this is trace-preserving.",
      c: "$X$ is unitary $(X^{\\dagger} X = I)$, so this is trace-preserving.",
      d: "$H$ is unitary $(H^{\\dagger} H = I)$, so this is trace-preserving.",
    },
    defaultIncorrectFeedback: "Check $K_{0}^{\\dagger} K_{0}$ for each option. Any unitary single operator automatically satisfies $K_{0}^{\\dagger} K_{0} = I$, but a scaled, non-unitary operator generally does not.",
  },
  hints: [
    { text: "A single Kraus operator $K_{0}$ is trace-preserving exactly when $K_{0}^{\\dagger} K_{0} = I$, which is the definition of unitarity. So the question is which of the four fails to be unitary." },
    { text: "For a matrix you already know is unitary, $K_{0}^{\\dagger} K_{0} = I$ needs no computation. Compute the product for any option you cannot classify that way." },
    { text: "Putting a scalar $c$ in front of a unitary makes $K_{0}^{\\dagger} K_{0}$ come out as $|c|^{2}I$. Work out which values of $|c|$ leave the condition intact, then check the one option that carries a scalar." },
  ],
  solution: {
    steps: [{ description: "$(2I)^{\\dagger}(2I) = 4I \\ne I$, so $K_{0} = 2I$ fails the trace-preservation condition. I, X and H are unitary, so each satisfies $K_{0}^{\\dagger} K_{0} = I$ and passes." }],
    finalAnswer: "$K_{0} = 2\\cdot I$, since $(2I)^{\\dagger}(2I) = 4I$ rather than I.",
  },
  explanation: {
    correctIdea: "For a single-operator Kraus set, trace preservation reduces to $K_{0}^{\\dagger} K_{0} = I$, which is the definition of unitarity. Scaling any unitary by a factor other than a phase breaks it.",
    whyCorrect: "$4I \\ne I$ is a direct computation.",
    whyWrong: [
      { optionId: "b", text: "The identity satisfies $I^{\\dagger} I = I$, so it is the trivial do-nothing channel." },
      { optionId: "c", text: "$X$ is unitary, so $X^{\\dagger} X = I$ and the channel is a valid bit flip." },
      { optionId: "d", text: "$H$ is unitary, so $H^{\\dagger} H = I$ and the channel is a valid basis change." },
    ],
  },
};
