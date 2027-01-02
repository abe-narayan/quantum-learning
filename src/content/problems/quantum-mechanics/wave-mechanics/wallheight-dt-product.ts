import type { NumericProblem } from "@/lib/problems/types";

export const wallheightDtProduct: NumericProblem = {
  meta: {
    slug: "wallheight-dt-product",
    title: "Checking a Numerical Wall Height Against the Time Step",
    course: "wave-mechanics",
    lesson: "quantum-mechanics/wave-mechanics/numerically-evolving-quantum-states",
    difficulty: "beginner",
    estimatedMinutes: 3,
    problemType: "numeric",
    tags: ["split-operator", "numerical-methods", "infinite-square-well"],
    prerequisites: ["quantum-mechanics/wave-mechanics/numerically-evolving-quantum-states"],
  },
  question: {
    type: "numeric",
    prompt: "A time-stepping simulation of the infinite well replaces each infinite wall with a finite potential of height $V_0 = 200$ and uses a time step $dt = 0.0002$ (natural units). Compute the product $V_0\\,dt$, which should be kept much less than 1 for accurate energy calculations.",
    inputHint: "a decimal",
  },
  answer: {
    type: "numeric",
    value: 0.04,
    tolerance: 0.0005,
    incorrectFeedback: "The two values have to be combined into the single dimensionless number the prompt names. Check whether you combined them with the wrong operation, or lost track of a decimal place on the way through.",
    nearMisses: [
      { value: 0.4, tolerance: 0.005, feedback: "A decimal place slipped. $0.0002$ is two ten-thousandths, not two thousandths." },
      { value: 0.004, tolerance: 0.00005, feedback: "A decimal place slipped the other way. $0.0002$ is two ten-thousandths, not two hundred-thousandths." },
      { value: 200.0002, tolerance: 0.0001, feedback: "That is the sum of the two values. The quantity that governs accuracy is their product: a potential and a step length multiply to give a phase." },
      { value: 200, tolerance: 0.0001, feedback: "That is the wall height alone. Multiply it by $dt$." },
    ],
  },
  hints: [
    { text: "What makes a split-step evolver inaccurate is the phase the potential imparts within a single step, which is why the lesson quotes the wall height and the time step together rather than either alone." },
    { text: "Take the two values as given and form the single product the prompt names. No unit conversion and no additional factor enters." },
    { text: "$0.0002$ carries four decimal places. Track them through the multiplication rather than estimating the magnitude by eye." },
  ],
  solution: {
    steps: [{ description: "$200 \\times 0.0002 = 0.04$, comfortably less than 1." }],
    finalAnswer: "$0.04$",
  },
  explanation: {
    correctIdea: "Keeping $V\\,dt$ small (here, 0.04) is what avoids the energy-blowup numerical artifact documented in the lesson.",
    whyCorrect: "$V_0\\,dt$ is the angle, in radians, by which one step turns the phase inside the wall. 0.04 is a gentle turn. A wall of height $10^6$ at the same step turns it by 200 radians, about 32 full turns, and the computed energy goes badly wrong.",
    whyWrong: ["A product that is too large is the case the lesson describes: the energy comes out badly wrong even though the state's shape and norm still look fine."],
  },
};
