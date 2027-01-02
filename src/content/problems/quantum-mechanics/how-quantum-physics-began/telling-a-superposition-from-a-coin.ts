import type { MultipleChoiceProblem } from "@/lib/problems/types";

export const tellingASuperpositionFromACoin: MultipleChoiceProblem = {
  meta: {
    slug: "telling-a-superposition-from-a-coin",
    title: "Telling a Superposition from a Coin",
    course: "how-quantum-physics-began",
    lesson: "quantum-mechanics/how-quantum-physics-began/schrodingers-cat-and-measurement",
    difficulty: "intermediate",
    estimatedMinutes: 4,
    problemType: "multiple-choice",
    tags: ["superposition", "phase-interference", "measurement"],
    prerequisites: ["quantum-mechanics/how-quantum-physics-began/schrodingers-cat-and-measurement"],
  },
  question: {
    type: "multiple-choice",
    prompt:
      "Two sources send electrons one at a time toward two slits, A and B. Source 1 sends each electron to one slit or the other, chosen by a coin toss nobody sees. Source 2 sends each electron in an equal superposition of both slits. Which experiment tells the sources apart?",
    options: [
      { id: "a", text: "Put a detector at each slit and count how many electrons pass A and how many pass B." },
      { id: "b", text: "Put a detector at each slit, and do not read the detectors. Then look at the pattern on a screen behind the slits." },
      { id: "c", text: "No experiment can do it, because both sources give each slit the chance 1/2." },
      { id: "d", text: "Take the detectors away and look at the pattern that many electrons make on a screen behind the slits." },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "d",
    optionFeedback: {
      a: "Work out the counts for both sources. Source 1 gives half and half. What does source 2 give when each electron is checked at the slits?",
      b: "The detectors hold a record of the slit, whether or not anybody reads it. What does such a record do to the pattern of source 2?",
      c: "Equal chances at the slits do not mean equal results everywhere. Think of a place on the screen that can be reached from both slits.",
    },
    defaultIncorrectFeedback: "Look for an experiment in which the two possibilities, slit A and slit B, can act together on the same result.",
  },
  hints: [
    { text: "For each experiment, work out what source 1 gives and what source 2 gives. Only a difference between them helps." },
    { text: "A superposition differs from an unknown fixed answer in one thing: its two parts can interfere." },
    { text: "Interference is lost if anything keeps a record of the slit, read or unread." },
  ],
  solution: {
    steps: [
      { description: "With detectors at the slits, both sources give A in half of the cases and B in the other half. The counts are the same." },
      { description: "An unread detector still holds a record of the slit, so the electrons of source 2 show no interference either. Both sources give the same smooth pattern." },
      { description: "With nothing at the slits, source 1 gives the two single-slit patterns added together. Source 2 gives bands, with places that no electron reaches. Now the sources differ." },
    ],
    finalAnswer: "The pattern on the screen with no detectors at the slits: smooth for source 1, bands for source 2.",
  },
  explanation: {
    correctIdea: "Interference tells a superposition from an unknown but fixed answer. Counting the answers does not.",
    whyCorrect:
      "In source 1 each electron has its slit, and only our knowledge is missing, as with a coin under a cup. In source 2 both slits contribute to the chance at each place on the screen, so the contributions can cancel.",
    whyWrong: [
      { optionId: "a", text: "Counts the answers, and the chances are 1/2 and 1/2 for both sources." },
      { optionId: "b", text: "Assumes that only a person who reads the result disturbs the interference. The record itself is enough." },
      { optionId: "c", text: "Overlooks that equal chances at the slits can lead to different patterns further on." },
    ],
  },
};
