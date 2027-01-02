import type { MultipleChoiceProblem } from "@/lib/problems/types";

export const notEveryGateNeedsThreeRotations: MultipleChoiceProblem = {
  meta: {
    slug: "not-every-gate-needs-three-rotations",
    title: "How Many Native Rotations Does Z Actually Need?",
    course: "compilation-and-hybrid-algorithms",
    lesson: "quantum-software/compilation-and-hybrid-algorithms/gate-decomposition",
    difficulty: "beginner",
    estimatedMinutes: 3,
    problemType: "multiple-choice",
    tags: ["gate-decomposition"],
    prerequisites: ["quantum-software/compilation-and-hybrid-algorithms/gate-decomposition"],
  },
  question: {
    type: "multiple-choice",
    prompt: "A device's native single-qubit rotations, the ones it can apply directly, are $R_{y}(\\theta)$ and $R_{z}(\\theta)$. How many of these rotations does the Z gate need?",
    options: [
      { id: "a", text: "One: Z is $R_{z}(\\pi)$ up to a global phase" },
      { id: "b", text: "Two, as H needs, since Z also has to move the axis before rotating about it" },
      { id: "c", text: "Three, the general Euler upper bound, which every single-qubit gate has to pay" },
      { id: "d", text: "Zero: Z only relabels basis states, so a compiler absorbs it into later gates for free" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "H does need two, because its axis is halfway between Z and X and no single Rz or Ry reaches it. Z's axis is already the rotation axis of Rz, so no repositioning is needed.",
      c: "Three is the upper bound for an arbitrary unitary, not a toll every gate pays. A gate whose axis is already native costs less.",
      d: "Z does not relabel basis states (X does); it flips the sign of the $|1\\rangle$ amplitude, which can change what comes out of later gates, so it cannot simply be dropped. A compiler can often move a Z through later gates, but that is an optimization that depends on what follows, not a decomposition of Z itself. On many devices a rotation about $z$ needs no pulse, because it is done by shifting the phase of later pulses. This question counts rotations, not pulses.",
    },
    defaultIncorrectFeedback: "Count the native rotations needed, and check whether Z's rotation axis is already one of the native axes.",
  },
  hints: [
    { text: "$R_{z}(\\theta)$ rotates about the $z$-axis. Ask which axis Z itself rotates about." },
    { text: "A gate needs more than one native rotation only when its axis differs from every native axis, as H's does." },
    { text: "Compare against H, which the lesson decomposes as $R_{y}(\\pi/2)R_{z}(\\pi)$, and ask whether Z needs the same repositioning." },
  ],
  solution: {
    steps: [{ description: "$Z$ rotates about the $z$-axis by $\\pi$, and Rz is the native $z$-axis rotation, so $Z = R_{z}(\\pi)$ up to global phase. One native rotation, no composition." }],
    finalAnswer: "One: Z is $R_{z}(\\pi)$ up to a global phase, since its rotation axis is already a native axis.",
  },
  explanation: {
    correctIdea: "The three-rotation Euler form is a worst case for an arbitrary unitary. A gate whose axis is already native, such as Z, S or T, costs a single rotation.",
    whyCorrect: "Three rotations is an upper bound for an arbitrary single-qubit unitary, not a toll every gate pays. Z already turns about a native axis, so it needs one $R_{z}(\\pi)$ and nothing else; the Euler count only bites when the target axis is not one the hardware offers.",
    whyWrong: [
      { optionId: "b", text: "Borrows H's cost. H pays for a rotation axis that no native rotation reaches; Z does not." },
      { optionId: "c", text: "Reads a worst-case bound as a fixed price. It is an upper bound over all unitaries." },
      { optionId: "d", text: "Confuses an optimization with a decomposition. Commuting a Z away is a circuit-level trick, not the cost of emitting Z." },
    ],
  },
};
