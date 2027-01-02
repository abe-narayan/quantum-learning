import type { MultipleChoiceProblem } from "@/lib/problems/types";

export const durationVsAmplitudeControl: MultipleChoiceProblem = {
  meta: {
    slug: "duration-vs-amplitude-control",
    title: "Two Ways to Reach the Same Rotation",
    course: "control-and-readout",
    lesson: "quantum-hardware/control-and-readout/control-electronics",
    difficulty: "beginner",
    estimatedMinutes: 3,
    problemType: "multiple-choice",
    tags: ["control-electronics"],
    prerequisites: ["quantum-hardware/control-and-readout/control-electronics"],
  },
  question: {
    type: "multiple-choice",
    prompt: "Which statement about pulse-duration control vs. pulse-amplitude control is correct?",
    options: [
      { id: "a", text: "Both reach the same $\\Omega t = \\theta/2$ condition, because only the product $\\Omega t$ enters the rotation angle" },
      { id: "b", text: "Only duration control gives a rotation; changing $\\Omega$ tilts the axis rather than the angle" },
      { id: "c", text: "Amplitude control gets there sooner, because $\\Omega$ enters the condition squared while $t$ enters linearly" },
      { id: "d", text: "They reach different angles, because $\\theta$ tracks $\\Omega$ and $t$ separately rather than their product" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "$\\Omega$ sets the rotation rate about the axis the drive phase picks out, not the axis itself. Doubling $\\Omega$ at fixed drive phase doubles the angle swept; it does not tilt the axis.",
      c: "$\\Omega$ is not squared here: the angle is $\\theta = 2\\Omega t$, linear in each. A larger $\\Omega$ does shorten the pulse, but only in inverse proportion, since $t = \\theta/(2\\Omega)$.",
      d: "The angle depends on the single product $\\Omega t$, not on the two separately. Halving $\\Omega$ and doubling $t$ lands on the same rotation.",
    },
    defaultIncorrectFeedback: "The rotation angle depends on $\\Omega$ and $t$ only through their product $\\Omega t$. Either factor can be varied to hit $\\Omega t = \\theta/2$, so the two control strategies are equivalent rather than one being valid and the other not.",
  },
  hints: [
    { text: "The drive amplitude sets the Rabi frequency $\\Omega$, and the pulse duration is $t$. Start from the lesson's relation between these two and the rotation angle $\\theta$." },
    { text: "Write $\\theta$ in terms of $\\Omega$ and $t$. What happens to $\\theta$ when one of them doubles and the other stays fixed?" },
    { text: "Keep the axis and the angle apart: the drive phase picks the axis. Then check each statement against how $\\Omega$ and $t$ enter the angle." },
  ],
  solution: {
    steps: [
      { description: "On resonance the pulse turns the state by $\\theta = 2\\Omega t$, which depends only on the product $\\Omega t$." },
      { description: "Duration control (fixed $\\Omega$, vary $t$) and amplitude control (fixed reference $t$, vary $\\Omega$) both reach the same target $\\Omega t = \\theta/2$, so they are equivalent control strategies." },
    ],
    finalAnswer: "Both are equivalent routes to $\\Omega t = \\theta/2$; hardware picks whichever knob it can control more precisely.",
  },
  explanation: {
    correctIdea: "The rotation angle is set by the single product $\\Omega t$, so amplitude and duration are two knobs on one quantity rather than two competing physical mechanisms.",
    whyCorrect: "The pulse fixes $\\theta$ only through the product $\\Omega t$, so any pair of values with the same product produces the same rotation. Whether the hardware holds $\\Omega$ fixed and sweeps $t$, or the reverse, is a question of which knob it can set most precisely, not a question of physics.",
    whyWrong: [
      { optionId: "b", text: "Treats $\\Omega$ as an axis knob. The drive phase sets the axis; $\\Omega$ sets how fast the state rotates about it." },
      { optionId: "c", text: "Promotes $\\Omega$ to a squared dependence, perhaps from the generalized Rabi frequency. In the angle itself, $\\Omega$ and $t$ appear symmetrically in one product." },
      { optionId: "d", text: "Splits $\\Omega$ and $t$ into separate dependencies. Only their product enters the angle, which is why halving one and doubling the other changes nothing." },
    ],
  },
};
