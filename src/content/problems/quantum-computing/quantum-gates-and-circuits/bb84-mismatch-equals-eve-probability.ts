import type { ConceptualProblem } from "@/lib/problems/types";

export const bb84MismatchEqualsEveProbability: ConceptualProblem = {
  meta: {
    slug: "bb84-mismatch-equals-eve-probability",
    title: "Bob's Mismatch Probability and Eve's",
    course: "quantum-gates-and-circuits",
    lesson: "quantum-computing/quantum-gates-and-circuits/bb84-quantum-key-distribution",
    difficulty: "advanced",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["bb84", "quantum-key-distribution", "measurement"],
    prerequisites: ["quantum-computing/quantum-gates-and-circuits/bb84-quantum-key-distribution"],
  },
  question: {
    type: "conceptual",
    prompt:
      "The lesson's bar chart shows exactly $50/50$ probabilities for both mismatch cases (Alice Z/Bob X and Alice X/Bob Z). Explain why this is exactly the same probability Eve gets when she guesses the wrong interception basis, and why that's not a coincidence.",
    placeholder: "Think about what mathematical operation Bob's mismatched measurement and Eve's wrong-basis measurement both actually perform on the qubit...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["same mismatch case", "identical mismatch scenario", "exact same operation", "same operation", "same computation", "same calculation", "same measurement", "same scenario", "same situation", "same physical setup", "literally the same", "identical operation", "identical measurement", "identical calculation", "identical computation", "maths is identical", "math is identical", "same physical", "both measure", "in both cases", "different name", "not whether its", "no matter who", "regardless of who", "not about who", "not on who", "doesnt care who", "does not care who", "doesnt know who", "does not know who", "for anyone", "same process", "same experiment", "same quantum experiment", "same action", "same setup", "indistinguishable", "no difference", "whoever", "which person", "irrespective of who", "doesnt depend who", "does not depend who", "whose hand", "experimenter", "doesnt know names", "scenarios are identical", "both just", "both are just", "both looking", "another name", "depend only on"],
        missingFeedback:
          "You have said the probabilities agree. Now say why the two cases are not merely similar: compare what physically happens to the qubit in each of them.",
      },
      {
        phrases: ["conjugate basis", "wrong basis measurement", "wrong basis", "other basis", "different basis", "mismatched basis", "non-commuting", "noncommuting", "incompatible bas", "measuring in the other basis", "x basis", "z basis", "measured in x", "read in x", "state and the basis", "state and basis", "only on the state", "depends on the state", "same state and", "property of the qubit itself", "wrong way", "wrong direction", "basis alice didnt use", "than alice", "mutually unbiased", "mutual unbiasedness", "in one basis and measured in", "prepared state and", "state and the measurement", "basis of measurement", "wrong setting"],
        missingFeedback:
          "You have said the two cases are one and the same operation. Now name that operation precisely: which basis is the qubit encoded in, and which one is it read out in?",
      },
    ],
    incorrectFeedback:
      "Explaining where 0.5 comes from in one case is not yet a comparison of the two. Write the two out side by side, step for step, and then ask what, if anything, the Born-rule calculation is allowed to depend on.",
    partialFeedback:
      "Now say why it is not a coincidence: name what the Born rule's inputs actually are, and check whether any of them records the identity of the person operating the device.",
    modelAnswers: [
      "Bob measuring in the wrong basis and Eve intercepting in the wrong basis are literally the same operation: measuring a conjugate-basis-encoded qubit in the other basis. The probability depends only on the state and the basis, not on who is holding the detector, so both come out 50/50.",
      "It is the exact same operation physically. In both cases someone measures a qubit prepared in the X basis using a Z basis measurement, or the other way round. Quantum probabilities do not care who is measuring, so the same calculation gives the same number.",
    ],
  },
  hints: [
    { text: "Write out, using one notation for both, what Bob does when his basis fails to match, and what Eve does after an incorrect guess." },
    { text: "Put the two expressions beside each other. Do they differ in any symbol other than the name attached to the person?" },
    { text: "The probability that comes out is fixed by the state and by which measurement is performed. Ask whether either of those two carries any record of who is operating the apparatus." },
  ],
  solution: {
    steps: [
      { description: "Bob's mismatch case (e.g. Alice Z-encodes, Bob measures X) and Eve's wrong-guess case (Alice Z-encodes, Eve guesses X) are the exact same physical setup: an X-basis measurement of a Z-basis-encoded qubit." },
      { description: "The Born-rule probabilities of that measurement depend only on the qubit's own state and the chosen measurement basis, never on a label attached to who performs it." },
      { description: "So Bob-mismatched and Eve-wrong-guess necessarily give identical $50/50$ statistics: they are the same calculation, $H$ then read off probabilities, applied to the same kind of input state." },
    ],
    finalAnswer:
      "It's not a coincidence: Bob's mismatch case and Eve's wrong-guess case are the identical operation (measuring a conjugate-basis-encoded qubit), and quantum probabilities depend only on the state and the measurement, not on who is measuring.",
  },
  explanation: {
    correctIdea:
      "Measurement probabilities are a property of the quantum state and the chosen basis, not of any label attached to the observer.",
    whyCorrect:
      "Both Bob's mismatch case and Eve's wrong-basis guess reduce to the same calculation once the names are stripped away, which is why the probabilities match.",
    whyWrong: [
      "Treating this as a numerical coincidence misses that the two scenarios are the same underlying computation, not two calculations that happen to agree.",
    ],
  },
};
