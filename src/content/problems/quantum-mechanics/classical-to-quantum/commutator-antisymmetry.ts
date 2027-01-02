import type { NumericProblem } from "@/lib/problems/types";

export const commutatorAntisymmetry: NumericProblem = {
  meta: {
    slug: "commutator-antisymmetry",
    title: "[p,x] From [x,p]",
    course: "classical-to-quantum",
    lesson: "quantum-mechanics/classical-to-quantum/position-and-momentum",
    difficulty: "beginner",
    estimatedMinutes: 3,
    problemType: "numeric",
    tags: ["commutators", "position-momentum"],
    prerequisites: ["quantum-mechanics/classical-to-quantum/position-and-momentum"],
  },
  question: {
    type: "numeric",
    prompt: "Given the commutator $[\\hat x,\\hat p]=i\\hbar$, express $[\\hat p,\\hat x]$ as a multiple of $i\\hbar$ (for example, enter 3 for $3i\\hbar$).",
    inputHint: "a number",
  },
  answer: {
    type: "numeric",
    value: -1,
    tolerance: 0.001,
    incorrectFeedback: "A commutator is not symmetric in its entries, so the given value cannot simply carry across. Rebuild both brackets from the definition and compare which product each one subtracts.",
    nearMisses: [
      { value: 1, feedback: "The prompt's own value for $[\\hat x,\\hat p]$ would apply only if the bracket were symmetric. Expand both from $AB-BA$ and the two orderings do not agree." },
      { value: 0, feedback: "Zero says the two operators commute. $[\\hat x,\\hat p]=i\\hbar$ says they do not, and writing them in the other order does not change that." },
    ],
  },
  hints: [
    { text: "Nothing specific to position or momentum is needed here. The question is what happens to any commutator when its two entries trade places." },
    { text: "Write out $[\\hat p,\\hat x]$ and $[\\hat x,\\hat p]$ from the definition $[A,B]=AB-BA$. Both are built from the same two products." },
    { text: "The two expressions differ only in which product carries the minus sign, so one is a fixed numerical multiple of the other. Apply that multiple to the given $i\\hbar$." },
  ],
  solution: {
    steps: [
      { description: "By definition, $[p,x]=px-xp=-(xp-px)=-[x,p]$.", latex: "[p,x] = -i\\hbar" },
    ],
    finalAnswer: "$-1$ (i.e. $[p,x]=-i\\hbar$)",
  },
  explanation: {
    correctIdea: "Every commutator is antisymmetric under swapping its two operators, by definition.",
    whyCorrect: "This is a general algebraic fact, true for any pair of operators, not specific to x and p.",
    whyWrong: ["Assuming [p,x]=[x,p] (the same value) ignores that a commutator, by its very definition, flips sign when the two operators are swapped."],
  },
};
