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
      "Recall the lesson's distinction. What changes between the two algorithms is circuit structure (ancilla width, coherence requirements), not the asymptotic $O(1/\\epsilon)$ scaling itself.",
  },
  hints: [
    { text: "Both algorithms are measured against the same classical baseline: Monte Carlo's $O(1/\\epsilon^2)$ sample scaling." },
    { text: "The QPE-free version's defining feature is what it removes: the controlled-iterate superposition and the QFT, not the asymptotic exponent." },
    { text: "Suzuki et al. (2020) and Grinko et al. (2021) both keep the quadratic speedup. The finest print is a doubly logarithmic factor in Grinko et al.'s proven bound, not a worse scaling law." },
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
      "QPE-free amplitude estimation is not a consolation prize: it keeps the asymptotic query scaling and buys a simpler circuit structure.",
    whyCorrect:
      "This is the distinction the lesson draws. QPE-free does not mean worse scaling; it means the same $O(1/\\epsilon)$ scaling with no ancilla register, no controlled iterate and no QFT.",
    whyWrong: [
      { optionId: "b", text: "Misdescribes the mechanism. The QPE-free schedule never queries the Grover iterate in superposition over iteration counts; each round fixes $m_k$ classically and measures immediately." },
      { optionId: "c", text: "Understates the scaling. The query count stays $O(1/\\epsilon)$, the same Heisenberg-limited exponent as QPE-based amplitude estimation, not classical Monte Carlo's $O(1/\\epsilon^2)$." },
      { optionId: "d", text: "Misdescribes the difference. The circuit changes: the controlled-iterate superposition, the ancilla register and the QFT are gone, and rounds end in independent measurements. The deepest round is still $O(1/\\epsilon)$ iterates, so the classical post-processing is not the only change." },
    ],
  },
};
