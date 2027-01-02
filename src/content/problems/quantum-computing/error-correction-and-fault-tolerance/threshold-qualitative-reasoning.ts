import type { ConceptualProblem } from "@/lib/problems/types";

export const thresholdQualitativeReasoning: ConceptualProblem = {
  meta: {
    slug: "threshold-qualitative-reasoning",
    title: "Above the Threshold Error Rate",
    course: "error-correction-and-fault-tolerance",
    lesson: "quantum-computing/error-correction-and-fault-tolerance/capstone-fault-tolerant-thresholds-and-resource-overhead",
    difficulty: "advanced",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["fault-tolerance", "capstone"],
    prerequisites: ["quantum-computing/error-correction-and-fault-tolerance/capstone-fault-tolerant-thresholds-and-resource-overhead"],
  },
  question: {
    type: "conceptual",
    prompt: "Explain, without citing a specific numeric threshold, why running error correction above the threshold error rate makes the logical error rate worse rather than better.",
    placeholder: "Think about what error correction circuitry itself consists of...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["extra gates", "more gates", "additional gates", "extra qubits", "more qubits", "additional qubits", "syndrome extraction", "ancilla", "circuitry itself", "circuit itself", "own gates", "gates can fail", "gates themselves", "correction circuit", "extra circuitry", "additional circuitry", "machinery", "measurement circuit", "extra operations", "more operations", "more places for errors", "more opportunities for errors", "more chances for errors", "correction itself", "more components", "more hardware", "extra hardware", "lots of operations", "can break", "fault locations", "more parts", "syndrome measurement", "faulty gadgets", "every added part", "added part", "more stuff to fail", "every helper", "checking itself", "repair machine", "hardware", "noisy operations", "things that break", "same bad parts", "gadgets"],
        missingFeedback:
          "You have asserted the net effect. Say what error correction physically is on the device, because that is where the extra failures come from.",
      },
      {
        phrases: ["outpace", "outpaces", "faster than", "net increase", "more errors than it removes", "more errors than it fixes", "more errors than it corrects", "more errors than they fix", "adds more errors than", "quicker than", "new errors win", "than it can handle", "introduces more", "adds more", "creates more", "makes it worse", "makes things worse", "worse than", "outweigh", "exceed what", "exceed the ones", "exceed those", "exceed the number", "added errors exceed","more new errors", "logical error rate increases", "logical error rate goes up", "logical error rate rises", "logical error rate grows", "higher logical error", "wins over", "cannot follow", "rises with code size", "larger codes perform worse", "more than it mends", "more than you can fix", "total error becomes bigger", "breaks things more", "added faults outweigh", "more trouble than", "failure probability therefore grows"],
        missingFeedback:
          "You have said what the machinery is made of. Now do the accounting: weigh what it removes against what it introduces, and say which side wins above the threshold.",
      },
    ],
    incorrectFeedback: "'The code cannot keep up' is the conclusion, not the reason. Say what the code is trying to keep up with, and where the second source of errors comes from: the machinery that reads a syndrome is built from the same imperfect hardware as everything else.",
    partialFeedback: "You have the source of the extra errors. Now compare two rates: the one at which the machinery introduces errors and the one at which the code removes them. Say which wins above threshold, and what that does to the logical rate.",
    modelAnswers: [
      "Error correction is itself a circuit: extra gates, extra qubits, syndrome extraction, and every one of those can fail. Above threshold, each added qubit and gate introduces more new errors than the code can correct, so the logical error rate grows with code size.",
      "The correction machinery is not free. It adds more gates and ancilla qubits that are just as noisy as everything else, and above the threshold that adds more errors than it fixes, which makes the logical error rate worse.",
    ],
  },
  hints: [
    { text: "A code does not correct errors for free. Ask what physical hardware has to be added to read out a syndrome at all." },
    { text: "That hardware obeys the same physical error rate as the data. So there are now two processes running at once, and they push in opposite directions." },
    { text: "Two things grow together as the code gets bigger: the number of faults it can absorb, and the number of spots where a fault can start. Ask which one pulls ahead when the physical error rate is high." },
  ],
  solution: {
    steps: [
      { description: "Error correction's own circuitry (ancilla qubits, syndrome-extraction CNOTs) is built from physical gates that can themselves fail." },
      { description: "At a high physical error rate, each added qubit and gate adds more new error opportunities than the code can correct, so the logical error rate grows with code size." },
      { description: "The net effect is that a larger code has a higher logical error rate than a smaller one." },
    ],
    finalAnswer: "Above threshold, the added qubits and gates of the error-correction circuitry introduce more new errors than the code can correct, so the logical error rate rises instead of falling as the code grows.",
  },
  explanation: {
    correctIdea: "The correction machinery is itself imperfect, so above threshold it adds more errors than it removes.",
    whyCorrect: "Strictly, the threshold is where a larger code stops being better than a smaller one. Where one code stops beating a bare qubit, its pseudo-threshold, is in general a different number.",
    whyWrong: ["Saying 'the code isn't good enough' does not identify the mechanism: the extra circuitry, not the code's design, is the source of the added errors."],
  },
};
