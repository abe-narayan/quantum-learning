import type { ConceptualProblem } from "@/lib/problems/types";

export const whyGlobalPhaseToleranceCorrect: ConceptualProblem = {
  meta: {
    slug: "why-global-phase-tolerance-correct",
    title: "Why Checking 'Up to Global Phase' Is Correct, Not a Shortcut",
    course: "compilation-and-hybrid-algorithms",
    lesson: "quantum-software/compilation-and-hybrid-algorithms/gate-decomposition",
    difficulty: "advanced",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["gate-decomposition", "conceptual"],
    prerequisites: ["quantum-software/compilation-and-hybrid-algorithms/gate-decomposition"],
  },
  question: {
    type: "conceptual",
    prompt: "Explain why checking a gate decomposition up to a global phase is the physically correct test, rather than a looser approximation of 'true' equality.",
    placeholder: "Global phase is unobservable because...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: [
          "unobservable", "not observable", "not observabel", "not measurable", "can not be measured",
          "cannot be measured", "can not be observed", "cannot be observed", "cant be measured",
          "cant be observed", "cant be detected", "cant tell", "isnt observable", "no effect",
          "no measurement can detect", "no experiment", "can not tell", "can never detect", "cancels",
          "cancel out", "identical measurement", "same measurement", "same probabilit",
          "unmeasurable", "cannot observe", "can never tell", "never changes the chance",
          "not change any odds", "phase disappears", "drops out", "invisible", "can not ever see",
          "same results", "not depend on the global phase",
          "never shows up", "can not be detected",
        ],
        missingFeedback:
          "Say why an overall phase makes no difference to anything measurable. That is the physics the tool is built on.",
      },
      {
        phrases: [
          "same physical gate", "identical physical gate", "physically identical", "physically the same",
          "physically one gate", "identical gate", "same gate", "same operation", "same thing",
          "equivalent", "correct decomposition", "still correct", "one gate", "behave identically",
          "exactly the same thing", "too strict", "refuses good", "unphysical", "reject correct circuits",
          "reject correct answers", "right check", "wrong to say", "decomposition is correct",
          "identical channels", "physical operation", "not really different",
          "reject good", "would be wrong",
        ],
        missingFeedback:
          "Say what follows about two matrices that differ only by that factor, and therefore why the looser-looking check is actually the right one.",
      },
    ],
    incorrectFeedback: "Two claims, and the second is the one usually skipped. First, say why an overall factor of $e^{i\\phi}$ on a state can never show up in any experiment, and point at the step in the probability rule where it disappears. Second, draw the consequence for the checker: if two matrices differ only by that factor, they are the same object as far as the machine is concerned, so tolerating it is not a relaxation of the test but the right test.",
    partialFeedback: "Good. Now draw the consequence: a decomposition that agrees up to that factor is fully right, not an approximation, so a checker insisting on literal matrix agreement would be rejecting good answers.",
    modelAnswers: [
      "Global phase is unobservable: it cancels in probabilities, so no measurement can detect it. Two matrices differing only by an overall phase therefore implement the identical physical gate, so checking equality up to phase is the physically correct test rather than a loosened one.",
      "Since no measurement can detect an overall phase, a decomposition differing from the target by one is the same gate physically. Demanding exact matrix equality would reject a correct decomposition.",
    ],
  },
  hints: [
    { text: "Mathematical Foundations established that multiplying an entire state vector by $e^{i\\phi}$ changes nothing observable, since probabilities involve $|\\text{amplitude}|^2$, where the phase cancels." },
    { text: "Two gate matrices differing only by a global phase factor produce identical measurement statistics on every possible input state." },
    { text: "So requiring exact matrix equality, with no phase tolerance, would incorrectly reject decompositions that are physically correct." },
  ],
  solution: {
    steps: [
      { description: "A global phase $e^{i\\phi}$ multiplying an entire state vector is unobservable. Any measurement probability involves $|\\text{amplitude}|^2$, and the phase factor cancels out completely (Mathematical Foundations)." },
      { description: "Two gate matrices differing only by such a phase produce identical measurement outcomes for every possible input, so they implement the same physical gate." },
      { description: "Checking equality up to global phase is therefore the physically correct equivalence for verifying a decomposition, not a loosened or approximate check. Requiring exact matrix equality would incorrectly reject correct decompositions." },
      { description: "One caveat: this holds for a gate used as written. If the gate is later controlled, the phase multiplies only the control's $|1\\rangle$ branch, becomes a relative phase, and is observable, so a decomposition that will be controlled must keep its global phase." },
    ],
    finalAnswer: "Global phase is unobservable in any measurement, so two matrices differing only by phase implement the identical physical gate. Checking equality up to phase is the physically correct verification, not an approximation (as long as the gate is not later controlled, which turns its phase into a relative phase).",
  },
  explanation: {
    correctIdea: "An overall phase changes no measurement probability, so a check of a decomposition should ignore it.",
    whyCorrect: "Probabilities come from $|\\text{amplitude}|^2$, where an overall $e^{i\\phi}$ cancels against its own conjugate. Two matrices differing only by that factor therefore agree on every outcome of every experiment, so tolerating it is the exact equivalence and demanding literal equality would reject correct work.",
    whyWrong: ["Treating phase tolerance as a looser or less strict check misunderstands that it is the more precise physical equivalence, excluding only unobservable differences."],
  },
};
