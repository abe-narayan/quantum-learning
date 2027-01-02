import type { ConceptualProblem } from "@/lib/problems/types";

export const purityNotStrictlyMonotonic: ConceptualProblem = {
  meta: {
    slug: "purity-not-strictly-monotonic",
    title: "Does Purity Always Strictly Decrease Gate by Gate?",
    course: "simulating-quantum-systems",
    lesson: "quantum-software/simulating-quantum-systems/noise-simulation",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["noise-simulation", "conceptual"],
    prerequisites: ["quantum-software/simulating-quantum-systems/noise-simulation"],
  },
  question: {
    type: "conceptual",
    prompt: "A qubit starts in $|0\\rangle$ and gets two H gates, each followed by dephasing with $\\lambda = 0.2$ (the off-diagonal entries of $\\rho$ are multiplied by 0.8). Compare the purity $\\mathrm{Tr}(\\rho^2)$ after one gate and after two. Why is 'purity strictly decreases after every noisy gate' not a safe assumption?",
    placeholder: "After one gate the purity is..., after two it is..., because...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: [
          "exactly equal", "are equal", "is equal", "equal after", "the same value", "the same number",
          "is the same", "are the same", "0.82", "identical value", "stayed the same", "stays at",
          "both times", "no change", "same as after one", "unchanged",
        ],
        missingFeedback:
          "Go back to the two purities. Say how the one-gate and two-gate values compare with each other.",
      },
      {
        phrases: [
          "gate-specific", "not strictly", "did not drop", "did not lower", "did not decrease",
          "did not decrese", "didnt drop", "didnt lower", "didnt decrease", "didnt decrese",
          "doesnt always", "does not always", "not always", "depends on", "interaction with the noise",
          "on the z axis", "onto the z axis", "z axis", "nothing to act on", "already diagonal",
          "diagonal", "no off diagonal", "no coherence", "does nothing", "along z", "can not touch",
          "does not affect", "not strict", "does not have to",
          "not go down", "can not affect",
        ],
        missingFeedback:
          "The counterexample is half of it. The other half is what it implies about what governs a single step's effect on purity.",
      },
    ],
    incorrectFeedback: "The claim is refuted by a number, so quote the number. Work out the purity after one noisy H and after two, put them side by side, and say what their relationship rules out about the general assumption.",
    partialFeedback: "The answer should also say why it happens: this is a fact about how H interacts with the dephasing channel in particular, and not a rule any noisy simulation must obey.",
    modelAnswers: [
      "The purity after one noisy H gate and after two are exactly equal, about 0.82 in both cases. So it did not drop at the second gate, which contradicts the strict claim. Whether purity falls at a given step is gate-specific and turns on that gate's interaction with the noise.",
      "After 1 gate and after 2 gates the value is the same number, so purity is not strictly less each time. The overall trend is downward, but a single step depends on the particular gate.",
    ],
  },
  hints: [
    { text: "Work out the purity after one noisy H gate, then after two." },
    { text: "Write the two figures next to each other. If purity had to drop at every step, could they look like that?" },
    { text: "The reason is specific to how H sits against the dephasing channel's structure, rather than a law of noisy simulation in general." },
  ],
  solution: {
    steps: [
      { description: "After the first noisy H the Bloch vector lies along $x$ with length 0.8, so the purity is $(1+0.8^2)/2 = 0.82$. The second H turns it onto $z$, which dephasing leaves alone, so the purity is still 0.82. It does not strictly decrease between these two steps." },
      { description: "That directly falsifies 'purity always strictly decreases with every additional gate' as a general rule." },
      { description: "The actual behavior depends on the particular gate sequence's relationship to the noise channel's structure, here H's interaction with dephasing. Purity trends downward overall, but it need not strictly fall at every step." },
    ],
    finalAnswer: "Purity after 1 and 2 noisy H gates is equal, about 0.82 in both cases, which shows purity does not strictly decrease every step. The trend is downward overall, but step-by-step behavior depends on the gate and noise specifics.",
  },
  explanation: {
    correctIdea: "The purity is 0.82 after one noisy H and still 0.82 after two. The trend is downward, but one gate need not lower it.",
    whyCorrect: "Purity is a property of the whole density matrix, and a gate can rotate weight into a basis the channel happens to leave alone. The second H does exactly that here, so the two purities coincide near 0.82: the overall trend still falls, but 'strictly decreasing' is not a law.",
    whyWrong: ["Assuming a strict decrease at every gate without working out the two values would miss this counterexample."],
  },
};
