import type { NumericProblem } from "@/lib/problems/types";

export const realDimensionOfComplexSpace: NumericProblem = {
  meta: {
    slug: "real-dimension-of-complex-space",
    title: "Real Dimension of a Complex Vector Space",
    course: "mathematical-foundations",
    lesson: "quantum-mechanics/mathematical-foundations/vector-spaces",
    difficulty: "beginner",
    estimatedMinutes: 3,
    problemType: "numeric",
    tags: ["vector-spaces", "dimension"],
    prerequisites: ["quantum-mechanics/mathematical-foundations/vector-spaces"],
  },
  question: {
    type: "numeric",
    prompt: "What is $\\dim_{\\mathbb{R}}(\\mathbb{C}^3)$, the dimension of $\\mathbb{C}^3$ viewed as a vector space over $\\mathbb{R}$?",
    inputHint: "an integer",
  },
  answer: {
    type: "numeric",
    value: 6,
    tolerance: 0,
    incorrectFeedback: "Each complex coordinate needs two independent real numbers (real and imaginary parts), so the real dimension is not the number of complex coordinates.",
    nearMisses: [
      { value: 3, feedback: "3 is the complex dimension. Over the reals, each coordinate splits into a real and an imaginary part, doubling the count." },
      { value: 9, feedback: "9 squares the complex dimension. The relationship between the two dimensions is a factor of 2, not a power." },
    ],
  },
  hints: [
    { text: "Over $\\mathbb{R}$ only real multiples are allowed, so count how many independent real numbers it takes to specify one vector of $\\mathbb{C}^3$." },
    { text: "Start with a single coordinate. Write it as $z=a+bi$ and count the real numbers that can be chosen independently." },
    { text: "Do the same for every coordinate of $(z_1,z_2,z_3)$, and add up the counts." },
  ],
  solution: {
    steps: [
      { description: "Each complex coordinate $z=a+bi$ needs two independent real numbers, $a$ and $b$." },
      { description: "$\\mathbb{C}^3$ has 3 complex coordinates, so $3\\times2=6$ real numbers are needed to specify a point." },
    ],
    finalAnswer: "$\\dim_{\\mathbb{R}}(\\mathbb{C}^3) = 6$",
  },
  explanation: {
    correctIdea: "Complex dimension and real dimension of the same space differ by a factor of 2.",
    whyCorrect: "$\\dim_{\\mathbb{C}}(\\mathbb{C}^3)=3$ counts complex coordinates; $\\dim_{\\mathbb{R}}(\\mathbb{C}^3)=6$ counts the real numbers needed, since each complex coordinate is really a pair of real numbers.",
    whyWrong: ["Answering 3 confuses the complex dimension with the real dimension; they are different numbers for the same space."],
  },
};
