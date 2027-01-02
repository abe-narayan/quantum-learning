import type { ConceptualProblem } from "@/lib/problems/types";

export const whyNoiseConfoundsDebugging: ConceptualProblem = {
  meta: {
    slug: "why-noise-confounds-debugging",
    title: "Why Hardware Noise Makes Logic Bugs Harder to Find",
    course: "programming-quantum-computers",
    lesson: "quantum-software/programming-quantum-computers/simulators-vs-real-hardware",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "conceptual",
    tags: ["simulators", "conceptual"],
    prerequisites: ["quantum-software/programming-quantum-computers/simulators-vs-real-hardware"],
  },
  question: {
    type: "conceptual",
    prompt: "You are debugging the logic of a new 4-qubit circuit and its results look wrong. Explain why running it on real hardware, rather than on a noiseless simulator, would make it harder to isolate a logic bug.",
    placeholder: "If results look wrong on real hardware, this could be caused by...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: [
          "hardware noise", "noisy", "from noise", "the noise", "or noise", "noise or", "its noise",
          "noise can", "noise also", "noise too", "of noise", "errors", "the hardware", "the machine",
          "physical error", "hardware also", "hardware itself", "decoherence",
          "goes wrong by itself",
        ],
        missingFeedback:
          "Say what else, besides your own circuit, can make a run on a real chip come out wrong.",
      },
      {
        phrases: [
          "two possible causes", "two explanations", "two causes", "two possible reasons", "two reasons",
          "can not tell", "cannot tell", "cant tell", "do not know", "dont know", "would not know",
          "wouldnt know", "tell apart", "ambiguous", "can not separate", "cant separate", "mixed up",
          "hides", "confus", "could be", "either one", "can also", "also make", "also cause", "only shows",
          "might not be", "not be your bug", "disentangle", "can not disentangle", "two suspects",
          "difficult to separate", "hard to separate", "hide the bug", "no longer attributable",
          "single cause", "can not infer", "another possible cause", "another cause",
          "only your logic", "second explanation", "alternative explanation",
          "like a bug", "mixed with", "confound",
          "no longer uniquely", "instead of your",
          "another explanation for",
        ],
        missingFeedback:
          "Say what that does to your ability to work out where a wrong result came from.",
      },
    ],
    incorrectFeedback: "Two things. First, describe the position a debugger is in when a run on real hardware comes back wrong: how many candidate accounts are on the table, and can the result itself distinguish them? Second, describe what running the identical circuit somewhere with no physical faults does to that set of candidates.",
    partialFeedback: "One piece is still missing: what else can spoil a run on a real chip, and what that does to your reading of a wrong result.",
    modelAnswers: [
      "On hardware a wrong result has two possible causes: a logic bug in your circuit, or hardware noise. You cannot tell which one you are looking at, so the observation is ambiguous. A noiseless simulator has zero physical error, which eliminates one cause entirely and isolates the logic.",
      "If the counts look wrong you can't tell whether it is the code or noise. The simulator removes noise as an explanation, so anything still wrong there has to be a bug.",
    ],
  },
  hints: [
    { text: "On real hardware a wrong-looking result has more than one possible source, and the result on its own does not tell you which." },
    { text: "A noiseless run has no physical faults by construction." },
    { text: "So a wrong answer from that run leaves exactly one account standing. Ask what that buys a debugger." },
  ],
  solution: {
    steps: [
      { description: "On real hardware, a wrong-looking result has two possible explanations: a circuit-logic bug, or ordinary hardware noise (Noise, Decoherence & Scaling). There is no easy way to tell which from the result alone." },
      { description: "A noiseless simulator has zero physical error by construction, so if it gives a wrong result the explanation is a bug in the circuit (or, much less likely, in the simulator itself)." },
      { description: "That is why debugging circuit logic is strictly easier on a simulator. It eliminates one of the two possible causes entirely, isolating the question to what is being debugged." },
    ],
    finalAnswer: "Real hardware leaves two possible causes for a wrong result (logic bug or hardware noise); a noiseless simulator eliminates the hardware-noise possibility entirely, isolating logic bugs specifically.",
  },
  explanation: {
    correctIdea: "On hardware a wrong result can come from the logic or from noise. A noiseless simulator leaves only the logic.",
    whyCorrect: "Debugging is elimination, and hardware supplies two live explanations for every wrong result. A noiseless run removes one of them by construction, so a wrong answer there points at the code with no ambiguity left to resolve.",
    whyWrong: ["Saying hardware is 'just less reliable' without identifying the specific ambiguity, that a bug cannot be distinguished from noise, misses the debugging-methodology point."],
  },
};
