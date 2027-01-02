import type { NumericProblem } from "@/lib/problems/types";

export const bellStateZ0MeasurementProbability: NumericProblem = {
  meta: {
    slug: "bell-state-z0-measurement-probability",
    title: "Measuring Z₀ on a Bell State",
    course: "operators-observables-measurement",
    lesson: "quantum-mechanics/operators-observables-measurement/degeneracy-in-practice",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "numeric",
    tags: ["csco", "bell-states", "measurement"],
    prerequisites: ["quantum-mechanics/operators-observables-measurement/degeneracy-in-practice"],
  },
  question: {
    type: "numeric",
    prompt: "For the Bell state $|\\Phi^+\\rangle = (|00\\rangle + |11\\rangle)/\\sqrt{2}$ and $Z_0 = Z \\otimes I$, find $P(Z_0 = +1)$.",
    inputHint: "a decimal",
  },
  answer: {
    type: "numeric",
    value: 0.5,
    tolerance: 0.001,
    incorrectFeedback: "$Z_0$'s +1 eigenspace is spanned by $|00\\rangle$ and $|01\\rangle$. Sum $|c|^2$ over the Bell state's components in that subspace.",
    nearMisses: [
      { value: 1, feedback: "Certainty would require the state to be $|00\\rangle$ alone. The $|11\\rangle$ component carries equal weight and lies in the −1 eigenspace of $Z_{0}$." },
      { value: 0.25, feedback: "0.25 is $|1/2|^2$, or one basis state out of four. In $|\\Phi^{+}\\rangle$ the amplitude on $|00\\rangle$ is $1/\\sqrt{2}$, so that component alone has probability 1/2." },
    ],
  },
  hints: [
    { text: "$Z_0$ acts on the first qubit only, so its +1 eigenspace is not a single basis state. It contains every two-qubit basis state whose first label is 0." },
    { text: "List the basis states in that eigenspace, then read off the Bell state's amplitude on each of them." },
    { text: "Add the squared moduli of those amplitudes. One of the two contributions vanishes, so only the other survives into the answer." },
  ],
  solution: {
    steps: [
      { description: "The $+1$ eigenspace of $Z_0$ is spanned by $|00\\rangle$ and $|01\\rangle$, so $P(Z_0{=}{+}1)$ $=|\\langle00|\\Phi^+\\rangle|^2 + |\\langle01|\\Phi^+\\rangle|^2$ $= \\left|\\frac1{\\sqrt2}\\right|^2 + 0 = 0.5$." },
    ],
    finalAnswer: "$P(Z_0{=}{+}1) = 0.5$",
  },
  explanation: {
    correctIdea: "Measuring just one qubit of a Bell state gives a completely random (50/50) outcome, even though the two qubits are perfectly correlated with each other.",
    whyCorrect: "Direct application of the generalized Born rule to the degenerate $Z_0$ projector.",
    whyWrong: ["Assuming $P(Z_0=+1)=1$ (as if the state were already $|00\\rangle$) ignores the $|11\\rangle$ component contributing equally to the total superposition."],
  },
};
