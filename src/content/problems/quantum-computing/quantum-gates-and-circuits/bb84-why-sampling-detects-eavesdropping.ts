import type { ConceptualProblem } from "@/lib/problems/types";

export const bb84WhySamplingDetectsEavesdropping: ConceptualProblem = {
  meta: {
    slug: "bb84-why-sampling-detects-eavesdropping",
    title: "Detecting Eve With a Public Sample",
    course: "quantum-gates-and-circuits",
    lesson: "quantum-computing/quantum-gates-and-circuits/bb84-quantum-key-distribution",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["bb84", "quantum-key-distribution", "eavesdropping"],
    prerequisites: ["quantum-computing/quantum-gates-and-circuits/bb84-quantum-key-distribution"],
  },
  question: {
    type: "conceptual",
    prompt:
      "Why does comparing a random public sample of the sifted key (and then discarding that sample) work to detect eavesdropping, rather than Alice and Bob needing to inspect their entire sifted key?",
    placeholder: "Think about who decides which positions get compared, what Eve could know about that choice, and what happens to those positions afterwards...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["random sample", "random subset", "random positions", "chosen at random", "picked at random", "selected at random", "randomly chosen", "randomly picked", "randomly selected", "random choice", "unpredictab", "cannot predict", "cannot know which", "cannot know in advance", "can not predict", "does not know which", "could not know", "no way to know which", "after transmission", "after the qubits"],
        missingFeedback:
          "Eve may attack some qubits and leave others alone. Say how Alice and Bob pick the positions they compare, and why she cannot steer her errors around them.",
      },
      {
        phrases: ["representative sample", "representative", "statistically reflect", "statistic", "estimate the error rate", "estimate the error", "estimate", "with high confidence", "confidence", "a large enough sample", "law of large numbers"],
        missingFeedback:
          "You have said how the positions are chosen. Now say what the sample buys them: what can they work out about the bits they never checked, and how sure can they be of it?",
      },
      {
        phrases: [
          "discard the sample",
          "discard",
          "sacrificed bits",
          "sacrific",
          "thrown away",
          "throw away",
          "never used",
          "not used as key",
          "remaining key stays secret",
          "rest of the key",
          "remaining bits",
          "unused portion stays private",
          "never revealed",
        ],
        missingFeedback:
          "You have explained why a sample tracks the true error rate. The other half is why it costs nothing: say what happens to the positions Alice and Bob read out over the public channel, and whether any of them survives into the final key.",
      },
    ],
    incorrectFeedback:
      "'Checking some bits is faster' is a cost argument rather than a correctness one. Three things have to hold: an eavesdropper cannot know beforehand which positions will be checked, so the checked ones tell you about the rest, and the bits compared in public are harmless afterwards.",
    partialFeedback:
      "Some of it is there. Check all three: how the compared positions are picked, what they therefore tell you about the rest, and what becomes of the positions you compared in public.",
    modelAnswers: [
      "The positions to compare are chosen at random after the qubits have arrived, so Eve cannot arrange for her disturbance to fall outside them. The error rate in the sample is then a reliable estimate of the error rate in the rest of the key, and the sampled bits are discarded, so revealing them costs no secrecy.",
      "Eve cannot know which positions will be compared, so a large enough random sample statistically reflects the whole key even if she attacked only some of the qubits, and since those bits are thrown away afterwards the rest of the key stays secret.",
    ],
  },
  hints: [
    { text: "Eve decides which qubits to attack. Alice and Bob decide which positions to compare, and only after the qubits have arrived. Ask what Eve could do if she knew that choice beforehand." },
    { text: "Suppose Eve had no way to steer her errors around the checked positions. What does the error rate among them say about the positions nobody looked at, and how does that change as the sample grows?" },
    { text: "Now account for the cost. The compared positions were read out over a public channel. Say what Alice and Bob do with them next, and what that means for the secrecy of what is left." },
  ],
  solution: {
    steps: [
      { description: "Eve chooses which qubits to attack, so a sample she could predict would be worthless: she would leave exactly those positions alone. Alice and Bob therefore pick the positions at random, after the qubits have arrived." },
      { description: "With high probability a large random subset has nearly the same fraction of errors as the positions left over, however Eve placed them, so comparing it publicly estimates their error rate without exposing them. Under a full intercept-resend attack, at $25\\%$ errors, $m$ compared bits all agree with probability only $(3/4)^m$." },
      { description: "The sampled positions are discarded afterward and never used as key material, so publicly revealing their bit values leaks nothing about the remaining, retained key." },
    ],
    finalAnswer:
      "A random sample works because Eve cannot know in advance which positions will be checked, so the error rate there is a reliable estimate of the error rate in the rest, and because the sampled bits are discarded, not kept as key material.",
  },
  explanation: {
    correctIdea:
      "Sampling trades a small, deliberately sacrificed piece of the key for a statistically reliable estimate of the whole key's error rate.",
    whyCorrect:
      "Both pieces are necessary: choosing the positions at random is what lets the sample speak for the rest of the key, wherever Eve put her errors, and discarding the sample is what keeps the estimate from costing Alice and Bob any of their actual secret key.",
    whyWrong: [
      "Inspecting the entire key would also detect eavesdropping, but it would consume the entire key as the cost of verification, leaving nothing left over to use as a secret.",
    ],
  },
};
