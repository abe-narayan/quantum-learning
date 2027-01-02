import type { MultipleChoiceProblem } from "@/lib/problems/types";

export const ansatzExpressivityCheck: MultipleChoiceProblem = {
  meta: {
    slug: "ansatz-expressivity-check",
    title: "What a Two-Angle Qubit Ansatz Can Reach",
    course: "quantum-algorithms-ii",
    lesson: "quantum-computing/quantum-algorithms-ii/the-variational-principle-and-ansatz-circuits",
    difficulty: "intermediate",
    estimatedMinutes: 4,
    problemType: "multiple-choice",
    tags: ["vqe", "ansatz"],
    prerequisites: ["quantum-computing/quantum-algorithms-ii/the-variational-principle-and-ansatz-circuits"],
  },
  question: {
    type: "multiple-choice",
    prompt: "Why does the single-qubit ansatz (trial circuit) $R_{z}(\\varphi)R_{y}(\\theta)|0\\rangle$ suffice to reach the exact ground state of any single-qubit Hamiltonian?",
    options: [
      { id: "a", text: "$\\theta$ and $\\varphi$ sweep out every point on the Bloch sphere, and every pure qubit state is such a point" },
      { id: "b", text: "Ry and Rz commute, so the order they are applied in cannot restrict what the ansatz reaches" },
      { id: "c", text: "Every single-qubit Hamiltonian shares the same ground state, so one fixed target suffices" },
      { id: "d", text: "The ansatz is only approximately expressive, and the residual error is simply tolerated" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "Ry and Rz do not commute in general, so the order (Ry then Rz) still determines which state a given $(\\theta,\\varphi)$ produces.",
      c: "Different Hamiltonians generally have different ground states. The ansatz's job is to reach whichever one is needed.",
      d: "There is no residual error to tolerate. Work out which states $R_{z}(\\varphi)R_{y}(\\theta)|0\\rangle$ produces as the two angles vary, ignoring an overall phase.",
    },
    defaultIncorrectFeedback: "Compare the states that $R_{z}(\\varphi)R_{y}(\\theta)|0\\rangle$ can produce with the states a ground state could be.",
  },
  hints: [
    { text: "The ground state is some pure qubit state, and which one depends on the Hamiltonian. So ask which states the two angles can produce." },
    { text: "Apply $R_{y}(\\theta)$ to $|0\\rangle$ first and see which states you get as $\\theta$ varies. Then see what $R_{z}(\\varphi)$ adds." },
    { text: "Up to an overall phase you get $\\cos\\frac{\\theta}{2}|0\\rangle + e^{i\\varphi}\\sin\\frac{\\theta}{2}|1\\rangle$. Compare that with the most general normalized qubit state." },
  ],
  solution: {
    steps: [{ description: "Up to an overall phase, $R_{z}(\\varphi)R_{y}(\\theta)|0\\rangle = \\cos\\frac{\\theta}{2}|0\\rangle + e^{i\\varphi}\\sin\\frac{\\theta}{2}|1\\rangle$. So $\\theta$ and $\\varphi$ parameterize the Bloch sphere directly, and every pure single-qubit state is some point on it: the ansatz can reach any of them." }],
    finalAnswer: "$\\theta$ and $\\varphi$ parameterize the whole Bloch sphere, and every pure single-qubit state is a point on it.",
  },
  explanation: {
    correctIdea: "Expressivity of an ansatz asks whether it can reach the state you need. For one qubit, two real parameters are enough.",
    whyCorrect: "This is why a single-qubit VQE (variational quantum eigensolver) with this ansatz can in principle reach the true ground energy, not merely an approximation.",
    whyWrong: [
      { optionId: "b", text: "Ry and Rz do not commute in general, so the order still matters for which state a given $(\\theta,\\varphi)$ produces." },
      { optionId: "c", text: "Different Hamiltonians generally have different ground states. The ansatz's job is to reach whichever one is needed." },
      { optionId: "d", text: "The expressivity here is exact, not approximate: $\\theta$ and $\\varphi$ are the Bloch sphere's own polar and azimuthal angles." },
    ],
  },
};
