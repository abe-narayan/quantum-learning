import type { ConceptualProblem } from "@/lib/problems/types";

export const globalPhaseBugDiagnosis: ConceptualProblem = {
  meta: {
    slug: "global-phase-bug-diagnosis",
    title: "Diagnosing the Global-Phase Diffusion Bug",
    course: "quantum-algorithms-i",
    lesson: "quantum-computing/quantum-algorithms-i/grovers-algorithm-oracle-and-diffusion",
    difficulty: "advanced",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["grovers-algorithm", "testing"],
    prerequisites: ["quantum-computing/quantum-algorithms-i/grovers-algorithm-oracle-and-diffusion"],
  },
  question: {
    type: "conceptual",
    prompt: "A diffusion step built by flipping $|0\\rangle$'s sign (instead of every other state's) passes every success-probability test. Explain precisely why a global phase difference is invisible to any test that only checks measurement probabilities.",
    placeholder: "Think about how a measurement probability is computed from an amplitude...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["born rule", "|amplitude|", "magnitude squared", "squared magnitude", "amplitude squared", "squared amplitude", "square of the amplitude", "modulus", "absolute value", "mod squared", "probability depends on", "probabilities depend on", "you square", "squaring the", "|amp|^2", "=|a|^2", "sees magnitude", "size of amplitude", "size of the amplitude", "size of each", "quadratic", "conjugate phase",],
        missingFeedback:
          "Now say why the probabilities come out the same, in terms of the rule that turns an amplitude into a number a test can check.",
      },
      {
        phrases: ["same magnitude", "-1 squared", "minus one squared", "sign squares", "squares away", "squares to 1", "squares to one", "identical probabilities", "equal probabilities", "same probabilities", "unchanged", "unaffected", "doesn't change", "does not change", "no change", "cancels", "drops out", "disappears", "vanishes", "same size", "doesnt change", "probabilities are the same", "identical numbers", "removes the sign", "size 1", "nothing changes", "gets rid of", "never shows", "same results", "same for a and -a", "distribution is identical", "(-a)^2=a^2", "same for every outcome", "not sign", "not the sign", "invariant", "kills the", "insensitive", "same as plus squared", "probabilities identical", "no effect", "changes no probability", "has magnitude 1"],
        missingFeedback:
          "Now finish the arithmetic: say what the rule does to an overall minus sign, and what that means for every number the test compares.",
      },
    ],
    // The identity that makes the sign vanish is the whole reason.
    symbolicProofs: [
      ["|-z|^2=|z|^2"],
      ["|-a|^2=|a|^2"],
    ],
    incorrectFeedback: "'Phases don't matter' is the thing to be explained, not the explanation. Two ingredients are wanted: the exact operation that converts a complex coefficient into a likelihood, and the effect that operation has on an overall factor of −1.",
    partialFeedback: "Now say explicitly what happens to each measurement probability when every coefficient in the state picks up the same overall sign.",
    modelAnswers: [
      "Every probability comes from the Born rule as |amplitude|^2, and squaring throws away the sign. Since |-z|^2 = |z|^2, an overall minus sign gives identical probabilities, so a test that only checks success probability cannot see it.",
      "The probability depends on the modulus squared of the amplitude. A global phase multiplies every amplitude by the same factor, and that factor squares away, so all the probabilities are unchanged and the bug is invisible.",
    ],
  },
  hints: [
    { text: "Start from how a measurement probability is computed from a complex coefficient. What operation is applied to it?" },
    { text: "Take any complex number z and negate it. What happens to the quantity that operation produces?" },
    { text: "The buggy circuit's output differs from the correct one by an overall factor of −1 on every term. Combine that with your answers to the two earlier hints." },
  ],
  solution: {
    steps: [
      { description: "Measurement probabilities are $|\\text{amplitude}|^2$ for each outcome." },
      { description: "$|-z|^2 = |z|^2$ for any complex $z$, so multiplying an entire state by −1 changes no probability at all." },
      { description: "A test that only reads the output probabilities of this circuit can never detect a global sign (or any global phase $e^{i\\theta}$). Running the step under a control would turn the sign into a relative, measurable phase." },
    ],
    finalAnswer: "Because probability depends only on $|\\text{amplitude}|^2$, and $|-z|^2 = |z|^2$, a global −1 (or any global phase) leaves every probability exactly unchanged.",
  },
  explanation: {
    correctIdea: "Global phase is unobservable. That is a fact about quantum mechanics, not a testing quirk, and it applies to any overall $e^{i\\theta}$, not just −1.",
    whyCorrect: "This is why the diffusion operator has to be tested directly, checking $D|s\\rangle = |s\\rangle$ exactly, an intermediate check insensitive to being 'washed out' by later measurement.",
    whyWrong: ["Saying 'the test just wasn't thorough enough' misses the specific reason: no probability test of the step run on its own, however thorough, can catch this class of bug. It takes a controlled version of the step, where the sign becomes relative, for probabilities to see it."],
  },
};
