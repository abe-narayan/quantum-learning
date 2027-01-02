import type { ConceptualProblem } from "@/lib/problems/types";

export const simulatingVsBeingQuantum: ConceptualProblem = {
  meta: {
    slug: "simulating-vs-being-quantum",
    title: "Is a Classical Simulation 'Really' Doing Quantum Mechanics?",
    course: "simulating-quantum-systems",
    lesson: "quantum-software/simulating-quantum-systems/state-vector-simulation",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "conceptual",
    tags: ["state-vector-simulation", "conceptual"],
    prerequisites: ["quantum-software/simulating-quantum-systems/state-vector-simulation"],
  },
  question: {
    type: "conceptual",
    prompt: "Is running a state-vector simulation of a noiseless circuit on classical hardware 'really' doing quantum mechanics, or is it just an approximation? Explain precisely what is and isn't exact here.",
    placeholder: "The linear algebra computed is..., while what differs from an actual quantum computer is...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: [
          "exact", "linear algebra", "not an approximation", "isnt an approximation", "answers are correct",
          "numbers are correct", "numbers are precise",
          "right quantum answers",
          "true amplitudes", "apart from rounding", "up to rounding", "computer rounding", "ideal device would",
          "result is correct",
          "perfectly correct", "real quantum ones",
        ],
        missingFeedback:
          "Deal with the mathematics first. Say what the simulation actually computes, and how faithful those numbers are.",
      },
      {
        phrases: [
          "classical", "substrate", "not physically a quantum device", "not real qubits", "real qubits",
          "not a real quantum", "no actual quantum", "nothing is physically", "physical device",
          "physically a quantum computer", "ordinary computer", "ordinary transistors", "normal computer",
          "regular computer", "the hardware", "normal one", "ordinary chip", "normal chip",
          "ordinary bits", "instead of qubits", "no actual qubits", "no real qubits", "not actual qubits",
          "two states at once",
          "nothing in the computer is", "no qubit",
        ],
        missingFeedback:
          "The numbers being right is half of it. The other half is what differs from a real quantum computer, given that the arithmetic does not.",
      },
    ],
    incorrectFeedback: "Two halves, and they pull in opposite directions. One half concedes something to the claim: say what the simulator computes and how faithful those numbers are to the theory. The other half is where the claim breaks: say what is physically doing the computing, and why that is a different kind of object from a machine built out of qubits.",
    partialFeedback: "The answer should also be explicit that the difference is about what hardware is running the arithmetic, not about whether the numbers are right.",
    modelAnswers: [
      "The linear algebra it computes is exact quantum mechanics: the amplitudes are the numbers an ideal, noiseless device would have, not an approximation. What differs is only the physical substrate, classical hardware rather than actual qubits, so it is not physically a quantum device even though the math is right.",
      "The computed result is exact, not an approximation at all. It is only the hardware that is classical; the mathematics being carried out is quantum mechanics.",
    ],
  },
  hints: [
    { text: "The amplitudes a state-vector simulator produces are the same ones the theory prescribes, to floating-point precision." },
    { text: "What differs is where the arithmetic happens: on ordinary transistors, not on qubits." },
    { text: "So the numbers are right, and yet nothing in the machine was ever in superposition." },
  ],
  solution: {
    steps: [
      { description: "The linear algebra computed by state-vector simulation is exact. It is the identical mathematics, matrix multiplication on complex amplitude vectors, that describes any quantum system." },
      { description: "What differs from an actual quantum computer is the physical substrate: the computation runs on ordinary classical transistors, not on qubits that are physically in superposition and entangled." },
      { description: "So the computed numbers are exactly correct, and it is the physical process producing them that differs from a real quantum device. That is not an approximation, but a different means of computing the same exact answer." },
    ],
    finalAnswer: "The computed math is exact quantum mechanics; only the physical substrate (classical hardware, not real qubits) differs from an actual quantum computer.",
  },
  explanation: {
    correctIdea: "The mathematics is that of quantum mechanics and is computed exactly, apart from floating-point rounding. The machine doing it is an ordinary classical one, with nothing in superposition.",
    whyCorrect: "Nothing here is approximated: the amplitudes are those an ideal, noiseless device would have, to floating-point precision. What differs is the machinery producing them, which is why the simulator's answers are trustworthy while its cost curve is nothing like a device's.",
    whyWrong: ["Claiming simulation is 'not really' quantum mechanics because it is classical misses that the math is exact. Only the execution substrate differs, not the correctness of the result."],
  },
};
