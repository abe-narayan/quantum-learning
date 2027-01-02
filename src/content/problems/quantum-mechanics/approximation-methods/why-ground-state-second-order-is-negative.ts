import type { ConceptualProblem } from "@/lib/problems/types";

export const whyGroundStateSecondOrderIsNegative: ConceptualProblem = {
  meta: {
    slug: "why-ground-state-second-order-is-negative",
    title: "Why the Ground State's Second-Order Correction Is Always ≤0",
    course: "approximation-methods",
    lesson: "quantum-mechanics/approximation-methods/time-independent-perturbation-theory",
    difficulty: "advanced",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["perturbation-theory", "conceptual"],
    prerequisites: ["quantum-mechanics/approximation-methods/time-independent-perturbation-theory"],
  },
  question: {
    type: "conceptual",
    prompt: "Assume a non-degenerate ground state. Using the formula $E_n^{(2)}=\\sum_{m\\neq n}|H'_{mn}|^2/(E_n^{(0)}-E_m^{(0)})$, explain why $E_0^{(2)}$ (the ground state's second-order correction specifically) can never be positive.",
    placeholder: "For the ground state, every other Eₘ⁽⁰⁾ is...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["greater", "higher", "above the ground", "excited", "lowest energy", "lowest level", "is the lowest", "is lowest", "is the smallest", "smallest energy", "smallest level", "nothing below", "below all", "none below", "e0 - em", "all above", "nothing is lower", "no states below", "no state below", "nothing lies below", "beneath", "E_0 < E_m", "E0 - Em < 0", "all other levels are higher", "levels are all higher", "other levels are all higher", "every other level is above", "E0 is minimum", "virtual level lies above", "at the bottom"],
        missingFeedback:
          "Look at the levels being summed over. For this particular state, say where each of the remaining unperturbed energies sits relative to it.",
      },
      {
        phrases: ["below zero", "less than zero", "non-positive", "nonpositive", "no term is positive", "no term of the sum is positive", "<= 0", "≤ 0", "negative or zero", "zero or negative", "negative in every", "negative denominator", "always negative", "strictly negative", "by a negative", "over a negative", "bottom is negative", "denominators are negative", "denominators are all negative", "denominators are all negitive", "term is negative", "terms are negative", "em is negative", "at most zero", "bottom is always negative", "denominator is always minus", "denominator is minus", "negative number on bottom", "negative on the bottom", "push the ground state down", "repelled downward", "one sign negative", "adding only negative", "only negative ones", "over negative numbers", "differences are negative", "each term is negative", "negative sum", "denominators cant be positive", "downward", "pushes down"],
        anchors: { "<= 0": "The inequality typed in symbols is the sign of the sum.", "≤ 0": "The inequality typed in symbols is the sign of the sum." },
        missingFeedback:
          "You have the ordering of the levels. Now push it into the formula: say what sign the top and the bottom of one summand carry, and therefore what sign the whole sum has.",
      },
    ],
    incorrectFeedback: "The numerator is a squared magnitude and carries no sign information, and small corrections can still be positive. The sign lives elsewhere: work out, for the ground state specifically, what sign $E_0^{(0)}$ minus $E_m^{(0)}$ carries for each $m$ in the sum.",
    partialFeedback: "You have the sign of the difference. Carry it through: say what sign that gives every summand, and what the total of a collection of quantities that all share one sign has to be.",
    modelAnswers: [
      "For the ground state every other unperturbed level is higher, so E_0 minus E_m is negative in every term of the sum. The numerator is a squared magnitude and so is never negative, so each term is negative or zero and the total cannot be positive.",
      "All m other than the ground state sit above the ground energy, which makes every denominator negative while the numerators are non-negative. Therefore the correction is at most zero.",
    ],
  },
  hints: [
    { text: "Look only at what sits underneath each fraction. It is $E_0^{(0)}$ minus the energy of some other level." },
    { text: "Which level is $E_0^{(0)}$? Use the definition to decide how it compares with every $E_m^{(0)}$ appearing in the sum." },
    { text: "The top of each fraction is a squared modulus. Combine the two signs and say what the whole sum can and cannot be." },
  ],
  solution: {
    steps: [
      { description: "Since 0 labels the ground state, $E_0^{(0)} < E_m^{(0)}$ for every other $m$, so the denominator $E_0^{(0)}-E_m^{(0)}$ is strictly negative in every term of the sum." },
      { description: "The numerator $|H'_{m0}|^2$ is a squared magnitude, always ≥0." },
      { description: "Each term is therefore a number $\\ge 0$ divided by a number $< 0$, so it is $\\le 0$, and so is the whole sum: $E_0^{(2)} \\leq 0$." },
    ],
    finalAnswer: "Every term in the sum has a negative denominator (since $E_0$ is the lowest energy) and a non-negative numerator, so $E_0^{(2)} \\leq 0$ always.",
  },
  explanation: {
    correctIdea: "Every other level is higher than the ground level, so each denominator is negative and no term of the sum is positive, whatever $H'$ is.",
    whyCorrect: "Every other level lies above the ground level, which makes each denominator $E_0^{(0)}-E_m^{(0)}$ negative, and each numerator $|H'_{m0}|^2$ is at least zero. A sum of terms that are all zero or negative can't be positive.",
    whyWrong: ["This sign argument does not generalize to excited states. For $n > 0$, some $E_m^{(0)}$ lie below $E_n^{(0)}$ and some above, so $E_n^{(2)}$ can have either sign."],
  },
};
