import type { ConceptualProblem } from "@/lib/problems/types";

export const whyHalfIntegerLExcluded: ConceptualProblem = {
  meta: {
    slug: "why-half-integer-l-excluded",
    title: "Why m = 1/2 Fails for Orbital Angular Momentum",
    course: "angular-momentum-and-spin",
    lesson: "quantum-mechanics/angular-momentum-and-spin/orbital-angular-momentum-and-spherical-harmonics",
    difficulty: "advanced",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["spherical-harmonics", "conceptual"],
    prerequisites: ["quantum-mechanics/angular-momentum-and-spin/orbital-angular-momentum-and-spherical-harmonics"],
  },
  question: {
    type: "conceptual",
    prompt: "Explain, using single-valuedness of the wavefunction under $\\varphi\\to\\varphi +2\\pi$, why $m = 1/2$ is excluded for orbital angular momentum, showing the specific numeric check that fails.",
    placeholder: "Explain in a few sentences...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["e^{i pi} = -1", "e^{ipi}", "e^ipi", "eipi", "minus one", "equals -1", "equals minus 1", "is -1", "negative one", "minus 1", "negative sign", "minus sign", "opposite sign", "flips sign", "flips its sign", "flips the sign", "changes sign", "sign flip", "picks up a sign", "get -1", "=-", "negative of", "flips the function", "flips", "with minus", "-Phi(0)", "-psi(phi)", "-1 = 1", "minus 1 not 1", "not equal to 1", "does not equal 1", "doesn't equal 1", "is not 1", "isn't 1", "not 1 but", "acquires -1", "-1 after", "minus what you started", "with the opposite", "sign changes"],
        anchors: { "=-": "A typed equals sign followed by a minus is the sign flip written in symbols." },
        missingFeedback:
          "Do the substitution and evaluate. Say what number the phase comes out to after a full turn when m is a half, and how that compares with what it has to be.",
      },
      {
        phrases: ["multi-valued", "multivalued", "multi valued", "double-valued", "double valued", "two values", "two different values", "different value", "not single-valued", "not single valued", "fails single", "disagree", "inconsistent", "ill-defined", "not well-defined", "not well defined", "ambiguous", "not unique", "contradict", "does not return", "does not come back", "not return to", "two values at", "same point must", "must give the same", "not allowed", "not equal to itself", "antiperiodic", "not a legit", "not a valid", "not a legitimate", "inadmissible", "need +1", "needs +1", "has to be 1", "must be 1", "must come back", "forbidden", "periodicity requires", "contradicting", "not a well-defined"],
        missingFeedback:
          "The number is only half the argument. Now say what having that value after a full turn in $\\varphi$ does to the wavefunction at one and the same physical point.",
      },
    ],
    incorrectFeedback: "Citing 'orbital angular momentum comes in whole numbers' as a rule assumes the thing being derived. Do the substitution instead: put $m = 1/2$ into the condition a full turn imposes, evaluate the number that comes out, and say what having that number instead of the required one does to the wavefunction at one point in space.",
    partialFeedback: "Now state what this means for the wavefunction's validity at a single physical point.",
    modelAnswers: [
      "Put m=1/2 into the phase you pick up after a full turn and you get e^{ipi}, which is -1, not 1. So going once round in phi returns the wavefunction with the opposite sign: it would be double valued and disagree with itself at the same physical point.",
      "The half integer case gives minus one rather than one after a 2pi turn. Since that does not equal 1, the wavefunction is not single-valued; it takes two different values at the same place, which is inconsistent.",
    ],
  },
  hints: [
    { text: "Single-valuedness requires that the azimuthal factor come back to itself after a full turn. Write that requirement as an equation in m." },
    { text: "Substitute $m = 1/2$. What does the exponent reduce to?" },
    { text: "Evaluate that exponential with Euler's formula and compare the result with the 1 that single-valuedness demands." },
  ],
  solution: {
    steps: [
      { description: "For $m = 1/2$, single-valuedness requires $e^{i(1/2)(2\\pi)}=e^{i\\pi}=1$." },
      { description: "But $e^{i\\pi}=-1$, not 1, so the condition fails." },
      { description: "This means $\\Phi_{1/2}(\\varphi+2\\pi)=-\\Phi_{1/2}(\\varphi)\\neq\\Phi_{1/2}(\\varphi)$: the function takes two different values at the same physical point, so it isn't a valid wavefunction." },
    ],
    finalAnswer: "$e^{i\\pi}$ equals minus one, not 1, so $m = 1/2$ fails single-valuedness. The wavefunction would disagree with itself at the same physical point.",
  },
  explanation: {
    correctIdea: "A full turn multiplies $e^{i\\varphi/2}$ by $e^{i\\pi}=-1$, so the function would have two different values at one point.",
    whyCorrect: "A whole number $m$ gives $e^{2\\pi i m}=1$, and every half-integer $m$ gives $-1$, so only whole numbers survive for orbital motion.",
    whyWrong: ["Simply stating 'half-integers are excluded' without doing the $e^{i\\pi}=-1$ computation doesn't demonstrate the actual mechanism."],
  },
};
