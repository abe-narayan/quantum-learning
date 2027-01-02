import type { ConceptualProblem } from "@/lib/problems/types";

export const whyNisqFavorsVqeQaoa: ConceptualProblem = {
  meta: {
    slug: "why-nisq-favors-vqe-qaoa",
    title: "Why VQE and QAOA Fit the NISQ Era",
    course: "noise-decoherence-and-scaling",
    lesson: "quantum-hardware/noise-decoherence-and-scaling/roadmaps-to-fault-tolerance",
    difficulty: "advanced",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["fault-tolerance", "conceptual"],
    prerequisites: ["quantum-hardware/noise-decoherence-and-scaling/roadmaps-to-fault-tolerance"],
  },
  question: {
    type: "conceptual",
    prompt: "Connecting to Scaling Challenges' compounding-error problem, explain why VQE and QAOA (Quantum Algorithms II) are specifically well-suited to NISQ-era hardware.",
    placeholder: "VQE and QAOA use shallow circuits, which means...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["shallow", "few gates", "short circuit", "low depth", "need a few", "want few", "keep n small", "circuits not deep", "not too deep", "not very deep","small number of gates", "small depth", "modest depth", "depth small", "few layers", "few steps", "quick and small", "n is small", "circuit short"],
        missingFeedback:
          "Say what is distinctive about the circuits VQE and QAOA actually run, as circuits.",
      },
      {
        phrases: ["compounding error", "compounding", "stays tolerable", "decays exponentially", "exponential in the depth", "exponentially with depth", "multiplies", "p^n", "errors multiply", "pile up", "dont pile up", "don't pile up", "build up", "errors grow", "grow with every gate", "errors to add up", "errors add up", "not accumulate", "accumulate", "accumulated error", "little error", "errors compound", "compounds", "product of gate fidelities", "p to the n", "success probability", "chances stack", "error grows", "grows exponentially", "noise doesnt get time", "on every step", "total fidelity", "overall fidelity", "fidelity stays", "noise has not destroyed"],
        missingFeedback:
          "You have named the circuit property. Now connect it to the Scaling Challenges lesson: say how total fidelity behaves as gates are added, and why that makes the property matter.",
      },
    ],
    incorrectFeedback: "Two things have to connect. Name the structural property of VQE and QAOA circuits that sets them apart from Shor's algorithm, then connect it to the $p^N$ result from Scaling Challenges: say what $N$ counts in that expression and what happens to the success probability as it grows. An answer that names only the property, or only the formula, has not made the link.",
    partialFeedback: "Good. Now finish the link to $p^N$: say what $N$ counts, and why keeping it small is what leaves any signal at all on hardware with imperfect gates.",
    modelAnswers: [
      "Both use shallow circuits with only a few gates, so the compounding error stays tolerable. A deep circuit multiplies its per-gate fidelity over and over, so the success probability decays exponentially with depth and you need fault tolerance before it is useful.",
      "The compounding error problem is that fidelity multiplies with every gate. VQE and QAOA keep the circuit shallow, so the exponent is small and the total error stays manageable on noisy hardware.",
    ],
  },
  hints: [
    { text: "VQE and QAOA circuits are shallower than a Shor circuit of comparable size, with far fewer sequential gates." },
    { text: "Scaling Challenges showed how success shrinks with every added gate. Ask what a small gate count buys when each gate is slightly imperfect." },
    { text: "So VQE and QAOA can run on current hardware without full fault tolerance, unlike deep-circuit algorithms. Whether their results are useful is a separate question." },
  ],
  solution: {
    steps: [
      { description: "VQE and QAOA use comparatively shallow circuits, with far fewer sequential gates than a Shor circuit of comparable size." },
      { description: "Scaling Challenges showed success probability compounds as $p^N$, decaying exponentially with the number of gates $N$. Shallow circuits keep $N$ small enough that even NISQ-era, imperfect per-gate fidelities produce usably high success probability." },
      { description: "This means VQE and QAOA can run on current, non-fault-tolerant hardware, unlike algorithms requiring circuit depths well beyond what compounding error allows without error correction." },
    ],
    finalAnswer: "VQE and QAOA use shallow circuits (small $N$), keeping $p^N$ compounding error tolerable even on NISQ-era imperfect hardware, unlike deep-circuit algorithms that need fault tolerance to be practical.",
  },
  explanation: {
    correctIdea: "VQE and QAOA run shallow circuits. With a small gate count $N$, $p^N$ can stay large enough to give a usable signal on imperfect hardware.",
    whyCorrect: "Success falls as $p^N$, so the fidelity a device needs is fixed by gate count. On instances small enough for NISQ hardware, VQE and QAOA can keep $N$ in the hundreds or thousands rather than the billions, which puts $p^N$ within reach of today's gates, while deep algorithms sit far past that point and need correction first.",
    whyWrong: ["Saying VQE and QAOA are 'simpler algorithms' without connecting to circuit depth specifically and the $p^N$ compounding-error mechanism misses the quantitative reason."],
  },
};
