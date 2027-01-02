import type { NumericProblem } from "@/lib/problems/types";

const value = Math.sqrt(2 / 3);

export const cgCoefficientValue: NumericProblem = {
  meta: {
    slug: "cg-coefficient-value",
    title: "Reading a Clebsch-Gordan Coefficient Off the l=1⊗s=1/2 Table",
    course: "symmetry-scattering-and-semiclassical-methods",
    lesson: "quantum-mastery/symmetry-scattering-and-semiclassical-methods/clebsch-gordan-coefficients-and-the-wigner-eckart-theorem",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["clebsch-gordan", "angular-momentum"],
    prerequisites: [
      "quantum-mastery/symmetry-scattering-and-semiclassical-methods/clebsch-gordan-coefficients-and-the-wigner-eckart-theorem",
    ],
  },
  question: {
    type: "numeric",
    prompt:
      "With the Condon-Shortley phase convention, $|3/2,-1/2\\rangle$ is built from $|1,0\\rangle|1/2,-1/2\\rangle$ and $|1,-1\\rangle|1/2,1/2\\rangle$. What is the Clebsch-Gordan coefficient $\\langle 1,0;1/2,-1/2|3/2,-1/2\\rangle$?",
    inputHint: "as a decimal, to 3 decimal places",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0.001,
    incorrectFeedback: "Lower twice from $|3/2,3/2\\rangle = |1,1\\rangle|1/2,1/2\\rangle$, keeping each result normalized, and read off the number in front of $|1,0\\rangle|1/2,-1/2\\rangle$. Its square and the other coefficient's square add to 1.",
    nearMisses: [
      { value: Math.sqrt(1 / 3), tolerance: 0.002, feedback: "That is the other term's coefficient, multiplying $|1,-1\\rangle|1/2,1/2\\rangle$. The question asks for the $|1,0\\rangle|1/2,-1/2\\rangle$ one." },
      { value: 2 / 3, tolerance: 0.002, feedback: "2/3 is the squared coefficient, the probability weight. The Clebsch-Gordan coefficient itself is its square root." },
    ],
  },
  hints: [
    { text: "A Clebsch-Gordan coefficient is the number multiplying one uncoupled product state inside the expansion of a coupled state. Start from the top state $|3/2,3/2\\rangle = |1,1\\rangle|1/2,1/2\\rangle$ and apply $J_{-} = L_{-} + S_{-}$ twice." },
    { text: "Each lowering step gives a normalized combination of the product states with the right $m$. After two steps the state has $m = -1/2$, and only $|1,0\\rangle|1/2,-1/2\\rangle$ and $|1,-1\\rangle|1/2,1/2\\rangle$ can appear." },
    { text: "The squares of the two coefficients must add to one. Convert the one attached to $|1,0\\rangle|1/2,-1/2\\rangle$ to a decimal." },
  ],
  solution: {
    steps: [
      { description: "Lower $|3/2,3/2\\rangle = |1,1\\rangle|1/2,1/2\\rangle$ once with $J_{-} = L_{-} + S_{-}$: $\\sqrt{3}\\,|3/2,1/2\\rangle = \\sqrt{2}\\,|1,0\\rangle|1/2,1/2\\rangle + |1,1\\rangle|1/2,-1/2\\rangle$." },
      { description: "Lower again: $2\\sqrt{3}\\,|3/2,-1/2\\rangle = 2\\,|1,-1\\rangle|1/2,1/2\\rangle + 2\\sqrt{2}\\,|1,0\\rangle|1/2,-1/2\\rangle$, so $|3/2,-1/2\\rangle = \\sqrt{2/3}\\,|1,0\\rangle|1/2,-1/2\\rangle + \\sqrt{1/3}\\,|1,-1\\rangle|1/2,1/2\\rangle$ and the coefficient is $\\sqrt{2/3} \\approx 0.8165$." },
    ],
    finalAnswer: "≈0.8165",
  },
  explanation: {
    correctIdea: "The ladder-operator recursion gives this coefficient, and the resulting state is an eigenstate of both $J^2$ and $J_z$.",
  },
};
