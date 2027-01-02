import type { NumericProblem } from "@/lib/problems/types";

export const synthesisRepeatedMeasurementCertainty: NumericProblem = {
  meta: {
    slug: "synthesis-repeated-measurement-certainty",
    title: "Repeating the Same Measurement",
    course: "operators-observables-measurement",
    lesson: "quantum-mechanics/operators-observables-measurement/operators-observables-measurement-challenge",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "numeric",
    tags: ["synthesis", "measurement", "idempotence"],
    prerequisites: ["quantum-mechanics/operators-observables-measurement/operators-observables-measurement-challenge"],
  },
  question: {
    type: "numeric",
    prompt: "$N = \\mathrm{diag}(1,1,2)$ is measured on $|\\psi\\rangle = (1/\\sqrt{3})(|0\\rangle + |1\\rangle + |2\\rangle)$ and gives outcome 1. $N$ is then measured again immediately, with no time evolution in between. What is the probability of getting outcome 1 again?",
    inputHint: "a decimal between 0 and 1",
  },
  answer: {
    type: "numeric",
    value: 1,
    tolerance: 0.001,
    incorrectFeedback: "The post-measurement state already lies entirely within the eigenvalue-1 eigenspace. Its projector $P_1$ obeys $P_1^2=P_1$; use that to see what a second measurement must give.",
    nearMisses: [
      { value: 2 / 3, tolerance: 0.005, feedback: "2/3 is the chance of outcome 1 on the state you started with. After the first result the state is $(|0\\rangle+|1\\rangle)/\\sqrt2$, which lies entirely in the eigenvalue-1 subspace." },
      { value: 0.5, feedback: "A half is the chance of finding one particular vector, $|0\\rangle$ or $|1\\rangle$, in the post-measurement state. Outcome 1 covers both of them, so add the two chances." },
    ],
  },
  hints: [
    { text: "The question is about the state the first measurement left behind, not the state that went into it." },
    { text: "Write down that post-measurement state and ask where it sits relative to the eigenspace of the observed outcome." },
  ],
  solution: {
    steps: [
      { description: "Outcome 1 keeps the $|0\\rangle$ and $|1\\rangle$ components, which after normalizing gives $|\\psi'\\rangle=(|0\\rangle+|1\\rangle)/\\sqrt2$. This state satisfies $P_1|\\psi'\\rangle=|\\psi'\\rangle$, where $P_1$ projects onto the eigenvalue-1 eigenspace." },
      { description: "$P(1\\text{ again}) = \\langle\\psi'|P_1|\\psi'\\rangle = \\langle\\psi'|\\psi'\\rangle = 1$." },
    ],
    finalAnswer: "$1$ (certainty)",
  },
  explanation: {
    correctIdea: "Repeated immediate measurement of the same observable never disturbs its own outcome, degenerate or not.",
    whyCorrect: "A direct consequence of projector idempotence, established in Spectral Decomposition and Degeneracy.",
    whyWrong: ["Assuming degeneracy somehow makes the second measurement's outcome uncertain confuses degeneracy (multiple states sharing an eigenvalue) with incompatibility (a different observable disturbing this one). Repeating the same measurement is always certain."],
  },
};
