import type { MultipleChoiceProblem } from "@/lib/problems/types";

export const amplitudeEstimationQpeFreeScalingMc: MultipleChoiceProblem = {
  meta: {
    slug: "amplitude-estimation-qpe-free-scaling-mc",
    title: "What QPE-Free Amplitude Estimation Actually Achieves",
    course: "algorithmic-frontiers",
    lesson: "apex/algorithmic-frontiers/amplitude-estimation-without-phase-estimation",
    difficulty: "master",
    estimatedMinutes: 5,
    problemType: "multiple-choice",
    tags: ["amplitude-estimation", "qpe-free", "nisq", "maximum-likelihood"],
    prerequisites: ["apex/algorithmic-frontiers/amplitude-estimation-without-phase-estimation"],
  },
  question: {
    type: "multiple-choice",
    prompt:
      "Which statement correctly characterizes what 'amplitude estimation without phase estimation' (maximum-likelihood / iterative amplitude estimation) achieves relative to the original QPE-based algorithm?",
    options: [
      {
        id: "a",
        text: "It keeps the same $O(1/\\epsilon)$ query scaling using measured Grover runs at classically chosen depths and classical post-processing, so it needs no QFT and no wide ancilla",
      },
      {
        id: "b",
        text: "It reaches the same $O(1/\\epsilon)$ scaling by running the Grover iterate in superposition over all iteration counts, exactly like QPE, just replacing the final QFT with classical post-processing",
      },
      {
        id: "c",
        text: "It trades away the quantum scaling: it matches classical Monte Carlo's $O(1/\\epsilon^2)$ sample scaling with a much simpler circuit, a fair engineering trade for near-term hardware",
      },
      {
        id: "d",
        text: "It runs exactly the same circuit as QPE-based amplitude estimation; the only difference is which classical software processes the measurement results afterward",
      },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "This is backwards. The QPE-free approach never queries the Grover iterate in superposition: each round runs a fixed, classically chosen iteration count $m_k$ and is measured immediately, just like an ordinary Grover run.",
      c: "This understates the result. The scaling is still $O(1/\\epsilon)$, the same Heisenberg-limited exponent as the QPE-based algorithm, not the classical $O(1/\\epsilon^2)$. Reading QPE-free amplitude estimation as a consolation prize that gives up quantum scaling is the misconception the lesson warns against.",
      d: "The circuit itself differs. Each round needs only state prep plus $m_k$ (uncontrolled) Grover iterates before an immediate measurement, with no ancilla register, no controlled iterate and no QFT. The deepest round is still $O(1/\\epsilon)$ iterates, so the saving is in structure and in how long the state must stay coherent between measurements, not in asymptotic depth.",
    },
    defaultIncorrectFeedback:
      "Compare the two algorithms separately on circuit structure (ancilla width, coherence requirements) and on how the query count scales with $\\epsilon$.",
  },
  hints: [
    { text: "Compare the two methods on two separate points: which circuit each one runs, and how the number of Grover-iterate queries grows as the target error $\\epsilon$ shrinks." },
    { text: "Picture one round without phase estimation: prepare the state, apply the Grover iterate a number of times that a classical program chose in advance, then measure. Ask which parts of the phase-estimation circuit never appear in such a round." },
    { text: "For the scaling: repeating the shallowest circuit alone is plain sampling. A circuit with more Grover iterates can turn the same small change in the amplitude into a larger change in the measured probability. Consider what that does to the number of queries needed." },
  ],
  solution: {
    steps: [
      { description: "Classical Monte Carlo needs $O(1/\\epsilon^2)$ samples; QPE-based amplitude estimation needs $O(1/\\epsilon)$ Grover-iterate queries by running QPE on the iterate." },
      { description: "QPE-free (maximum-likelihood / iterative) amplitude estimation reuses the same Grover iterate and closed-form probability, but queries classically chosen, increasing iteration counts, each measured directly." },
      { description: "Combined classically (by maximum likelihood, or by narrowing a confidence interval round by round), this still achieves $O(1/\\epsilon)$ total queries, the same scaling as QPE-based amplitude estimation, while needing no QFT and no wide coherent ancilla register. The iterative version's proven bound carries an extra doubly logarithmic factor." },
    ],
    finalAnswer: "The same $O(1/\\epsilon)$ query scaling as QPE-based amplitude estimation (up to a doubly logarithmic factor in the iterative version's proof), with no QFT and no wide coherent ancilla.",
  },
  explanation: {
    correctIdea:
      "Applying the Grover iterate $m$ times multiplies the rotation angle by $2m+1$, so deep circuits measured directly pin down the amplitude with $O(1/\\epsilon)$ queries, and no ancilla register, controlled iterate or QFT is needed.",
    whyCorrect:
      "This is the distinction the lesson draws. QPE-free does not mean worse scaling; it means the same $O(1/\\epsilon)$ scaling with no ancilla register, no controlled iterate and no QFT.",
    whyWrong: [
      { optionId: "b", text: "Misdescribes the mechanism. The QPE-free schedule never queries the Grover iterate in superposition over iteration counts; each round fixes $m_k$ classically and measures immediately." },
      { optionId: "c", text: "Understates the scaling. The query count stays $O(1/\\epsilon)$, the same Heisenberg-limited exponent as QPE-based amplitude estimation, not classical Monte Carlo's $O(1/\\epsilon^2)$." },
      { optionId: "d", text: "Misdescribes the difference. The circuit changes: the controlled-iterate superposition, the ancilla register and the QFT are gone, and rounds end in independent measurements. The deepest round is still $O(1/\\epsilon)$ iterates, so the classical post-processing is not the only change." },
    ],
  },
};
