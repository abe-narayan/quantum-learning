import type { ConceptualProblem } from "@/lib/problems/types";

export const statingTheMeasurementOverclaim: ConceptualProblem = {
  meta: {
    slug: "stating-the-measurement-overclaim",
    title: "Stating the Decoherence Overclaim Precisely",
    course: "advanced-quantum-mechanics",
    lesson: "quantum-mechanics/advanced-quantum-mechanics/capstone-operators-and-paths",
    difficulty: "advanced",
    estimatedMinutes: 5,
    problemType: "conceptual",
    tags: ["capstone", "conceptual"],
    prerequisites: ["quantum-mechanics/advanced-quantum-mechanics/capstone-operators-and-paths"],
  },
  question: {
    type: "conceptual",
    prompt: "State, in one sentence each, the claim about decoherence and measurement that is often made but goes too far, and the narrower claim the physics supports.",
    placeholder: "The overclaim is... The accurate claim is instead...",
  },
  answer: {
    type: "conceptual",
    asWritten: ["removes", "vanishes", "off diagonal"],
    requiredConceptGroups: [
      // "explains outcome" stem-matches the second group's "does not explain
      // outcome", so an answer that only stated the narrow claim satisfied the
      // overclaim group as well.
      {
        phrases: ["solves", "measurement problem", "explains definite outcome", "explains why one outcome", "explains why a definite", "explains collapse", "explains the collapse", "explains why we get", "causes collapse", "causes a definite", "solves measurement", "makes one outcome", "makes the wavefunction collapse", "is collapse", "picks the result", "explains why you get", "accounts for the occurrence", "producing definite outcomes", "one result happens", "explains the outcome", "give one outcome", "picks an outcome", "dephasing with collapse", "with collapse", "measurement problem is done", "collapses the wavefunction", "collapses the wave function"],
        missingFeedback:
          "The question asks for two statements. State the one that goes too far, in the form somebody would say it.",
      },
      {
        phrases: ["coherence loss", "loss of coherence", "loses coherence", "lose coherence", "explains why superpositions", "does not explain outcome", "becomes a mixture", "into a mixture", "only coherence", "why coherence is lost", "interference disappear", "removes interference", "kills interference", "off diagonal", "offdiagonal", "off-diagonal", "look like mixture", "not see superposition", "dont see superposition", "interference goes away", "wipes out the interference", "suppresses interference", "suppression of interference", "destroys coherence", "stop interfering", "interference is lost", "loss of interference", "disappearance of coherence", "ordinary odds", "ordinary probabilities", "normal probabilities", "interference disappears", "interference vanishes", "hides the interference", "interference is unobservable", "disappearance of interference", "diagonal elements", "cross terms", "superposition to mixture", "dont see superpositions", "never see superpositions", "no longer see superpositions", "interference between the branches"],
        missingFeedback:
          "The narrower claim is the one that is actually earned: what decoherence does account for, and what it turns the state into.",
      },
    ],
    incorrectFeedback: "A caveat is not a pair of claims. Write two sentences that could each be true or false on their own: the strong one people reach for, and the weaker one the physics supports.",
    partialFeedback: "The answer needs both claims, set side by side so the gap between them is visible.",
    modelAnswers: [
      "The overclaim is that decoherence solves the measurement problem, that it explains why one definite outcome happens. The accurate claim is narrower: decoherence explains the loss of coherence, the way the state becomes a mixture in a basis fixed by the coupling, and leaves the selection of a single outcome untouched.",
      "Overclaim: decoherence explains definite outcomes. Accurate: it explains why superpositions stop showing interference and turn into a mixture, and it does not explain why one outcome occurs.",
    ],
  },
  hints: [
    { text: "Two claims are in play, and they are often run together. One of them is about what a system's description becomes when it touches an environment." },
    { text: "The other is about which single thing you find when you look. Write that one down as a separate sentence." },
    { text: "Now check whether the first sentence, on its own, entails the second. If it does not, you have located the gap: name the claim that overshoots it." },
  ],
  solution: {
    steps: [
      { description: "Overclaim: 'decoherence explains why measurements have definite outcomes' / 'decoherence solves the measurement problem.'" },
      { description: "Accurate claim: decoherence explains why quantum superpositions lose their coherence (become statistical mixtures) upon interacting with an environment, which is a real, important, and narrower result." },
      { description: "The gap between these: the mixture gives probabilities for several possibilities, not a record of one thing having actually happened, and reading it as ignorance about which one happened already assumes an outcome the formalism has not supplied." },
    ],
    finalAnswer: "Overclaim: decoherence explains definite measurement outcomes. Accurate claim: decoherence explains the loss of coherence into a probabilistic mixture, including how fast it happens and in which basis, and leaves outcome selection open.",
  },
  explanation: {
    correctIdea: "Decoherence explains the loss of coherence: the state becomes a mixture. The claim that it solves the measurement problem goes too far, because nothing in it picks one outcome.",
    whyCorrect: "Tracing out the environment removes the off-diagonal terms in the basis the coupling picks, which accounts for the lost interference. The mixture that's left still gives a probability to every outcome, and nothing in the calculation selects one.",
    whyWrong: ["Stating only the accurate claim without naming the specific overclaim it's meant to correct doesn't demonstrate the contrast this course emphasizes."],
  },
};
