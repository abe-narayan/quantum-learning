import type { MultipleChoiceProblem } from "@/lib/problems/types";

export const nameAPriorSimulationResult: MultipleChoiceProblem = {
  meta: {
    slug: "name-a-prior-simulation-result",
    title: "Which Calculation Is a State-Vector Simulation?",
    course: "simulating-quantum-systems",
    lesson: "quantum-software/simulating-quantum-systems/state-vector-simulation",
    difficulty: "beginner",
    estimatedMinutes: 3,
    problemType: "multiple-choice",
    tags: ["state-vector-simulation"],
    prerequisites: ["quantum-software/simulating-quantum-systems/state-vector-simulation"],
  },
  question: {
    type: "multiple-choice",
    prompt: "State-vector simulation means holding a vector of amplitudes and pushing it through gates. Which of these calculations is one?",
    options: [
      { id: "a", text: "Starting from the four amplitudes of $|00\\rangle$, apply H and then CNOT to the list, and square the results" },
      { id: "b", text: "Run Euclid's algorithm on 7 and 15, the coprimality check before Shor's quantum step" },
      { id: "c", text: "Put a frequency and a temperature into the Bose-Einstein formula to get a thermal photon number" },
      { id: "d", text: "Divide a trapped ion's coherence time by its gate time to count the gates that fit" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "Euclid's algorithm on two integers. It appears in a quantum algorithm's write-up, but the computation itself never touches an amplitude.",
      c: "Evaluating a closed-form expression, $\\bar n = 1/(\\exp(\\hbar\\omega/k_BT) - 1)$, at given $\\omega$ and $T$. One formula, one arithmetic result, no state at all.",
      d: "Dividing one duration by another. It describes a quantum device without simulating one.",
    },
    defaultIncorrectFeedback: "Ask which of these four tracks a vector of amplitudes through gates. The rest are arithmetic on numbers that happen to describe quantum systems.",
  },
  hints: [
    { text: "Look for a calculation that keeps a list of numbers, one for each basis state, and changes the list step by step." },
    { text: "For each option, write down what is stored at the start and what each step does to it." },
    { text: "Only one builds a state, changes it with a sequence of operators, and then reads probabilities from it." },
  ],
  solution: {
    steps: [{ description: "Applying H and then CNOT to the amplitudes of $|00\\rangle$ and squaring them is state-vector simulation: a state is stored, evolved by gates and read for probabilities. The other three evaluate a formula or run a classical algorithm on ordinary numbers." }],
    finalAnswer: "Applying H and CNOT to the list of four amplitudes and squaring the results.",
  },
  explanation: {
    correctIdea: "State-vector simulation is a specific procedure, evolving a vector of amplitudes under operators. Every outcome probability then follows from the final amplitudes.",
    whyCorrect: "The list of amplitudes is updated once per gate and then squared. For this circuit it gives 0.5 for $00$ and 0.5 for $11$.",
    whyWrong: [
      { optionId: "b", text: "Runs Euclid's algorithm on two integers. It sits inside a quantum algorithm without being a quantum computation." },
      { optionId: "c", text: "Evaluates one closed-form expression at given $\\omega$ and T." },
      { optionId: "d", text: "Divides two durations. It characterizes a quantum device rather than simulating one." },
    ],
  },
};
