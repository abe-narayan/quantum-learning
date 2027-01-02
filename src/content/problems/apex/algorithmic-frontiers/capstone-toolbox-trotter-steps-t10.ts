import type { NumericProblem } from "@/lib/problems/types";

const commNorm = 4 * Math.sqrt(2);
const t = 10;
const epsilon = 0.001;
const value = Math.ceil((t * t * commNorm) / (2 * epsilon));

export const capstoneToolboxTrotterStepsT10: NumericProblem = {
  meta: {
    slug: "capstone-toolbox-trotter-steps-t10",
    title: "First-Order Trotter Steps at t=10",
    course: "algorithmic-frontiers",
    lesson: "apex/algorithmic-frontiers/capstone-the-toolbox-that-ate-quantum-algorithms",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "numeric",
    tags: ["capstone", "synthesis", "hamiltonian-simulation", "trotterization"],
    prerequisites: [
      "apex/algorithmic-frontiers/capstone-the-toolbox-that-ate-quantum-algorithms",
    ],
  },
  question: {
    type: "numeric",
    prompt:
      "A first-order Trotter step count for $H = A + B$ is $n = \\operatorname{ceil}(t^2\\Vert [A,B]\\Vert/(2\\epsilon))$. Take the 2-qubit Hamiltonian $H = Z\\otimes Z + X\\otimes I + I\\otimes X$ with $A = Z\\otimes Z$ and $B = X\\otimes I + I\\otimes X$, and use the Frobenius norm, $\\Vert [A,B]\\Vert = 4\\sqrt{2} \\approx 5.656854$ (never smaller than the spectral norm), as the capstone does. For $t = 10$ and target error $\\epsilon = 0.001$, what number of Trotter steps $n$ does this formula give?",
    inputHint: "an integer",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0,
    incorrectFeedback: "Plug $t = 10$, $\\Vert [A,B]\\Vert = 4\\sqrt{2}$, $\\epsilon = 0.001$ directly into $n = \\operatorname{ceil}(t^2\\Vert [A,B]\\Vert/(2\\epsilon))$. If your answer is off by a factor of a hundred, the $t^2$ got dropped; if off by a factor of two, check the $2\\epsilon$ in the denominator.",
    nearMisses: [
      {
        value: Math.ceil(commNorm / (2 * epsilon)),
        feedback:
          "You dropped the $t^2$ and used the commutator norm alone. The quadratic dependence on evolution time is what this comparison shows: at $t = 10$ it costs a factor of 100.",
      },
      {
        value: Math.ceil((t * commNorm) / (2 * epsilon)),
        feedback: "You used $t$ rather than $t^2$. First-order Trotter error grows with $t^2$, so the step count does too.",
      },
      {
        value: Math.ceil((t * t * commNorm) / epsilon),
        feedback: "The denominator is $2\\epsilon$, not $\\epsilon$. Halving it doubles the step count, so your answer is twice the bound's requirement.",
      },
    ],
  },
  hints: [
    { text: "The formula is $n \\ge t^2\\Vert [A,B]\\Vert/(2\\epsilon)$, then round up to the nearest integer." },
    { text: "Work out the two pieces that depend on your inputs first: $t^2 = 100$ and $2\\epsilon = 0.002$." },
    { text: "Multiply out the numerator, divide by 0.002, and round up. Expect something large: quadratic-in-t scaling is expensive at $t = 10$." },
  ],
  solution: {
    steps: [
      { description: "The capstone's formula is $n = \\operatorname{ceil}(t^2\\Vert [A,B]\\Vert/(2\\epsilon))$, the first-order Trotter bound derived in the Hamiltonian Simulation and Trotterization lesson, applied here at $t = 10$." },
      { description: "Substituting: $n \\ge (10)^2(4\\sqrt{2})/(2\\times 0.001) = 100 \\times 5.656854 / 0.002 \\approx 282{,}842.71$." },
      { description: "Rounding up to the nearest integer (the bound must be met, not undershot) gives n = 282,843." },
    ],
    finalAnswer: `n = ${value.toLocaleString("en-US")}`,
  },
  explanation: {
    correctIdea: "The first-order Trotter step bound grows as $t^2$, while the query count of QSVT-based simulation grows linearly in $t$. The difference is one of asymptotic scaling, and it widens as the evolution time gets longer.",
    whyCorrect: "Direct substitution into the first-order Trotter step formula, using the commutator norm of the A and B named in the prompt.",
    whyWrong: ["Forgetting to square t, or rounding down instead of up, gives a step count too small to satisfy the error bound. Forgetting the factor of 2 in the denominator doubles the count: that satisfies the bound but is not the smallest integer that does."],
  },
};
