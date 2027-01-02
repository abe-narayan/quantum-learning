import type { NumericProblem } from "@/lib/problems/types";

const alpha = 2;
/** <N> = |a|^2 and <N^2> = |a|^4 + |a|^2, the second term coming from [a,a†]=1. */
const meanN = alpha * alpha;
const value = meanN * meanN + meanN;

export const coherentStateMeanPhotonNumber: NumericProblem = {
  meta: {
    slug: "coherent-state-mean-photon-number",
    title: "Second Moment of the Photon Number in a Coherent State",
    course: "symmetry-scattering-and-semiclassical-methods",
    lesson: "quantum-mastery/symmetry-scattering-and-semiclassical-methods/coherent-and-squeezed-states",
    difficulty: "master",
    estimatedMinutes: 7,
    problemType: "numeric",
    tags: ["coherent-states", "harmonic-oscillator", "ladder-operators"],
    prerequisites: ["quantum-mastery/symmetry-scattering-and-semiclassical-methods/coherent-and-squeezed-states"],
  },
  question: {
    type: "numeric",
    prompt:
      "A coherent state is defined by the eigenvalue equation $\\hat a|\\alpha\\rangle = \\alpha|\\alpha\\rangle$, with $\\langle\\alpha|\\alpha\\rangle = 1$. Working from that equation and the commutator $[\\hat a, \\hat a^\\dagger] = 1$ alone, without expanding in the Fock basis, evaluate $\\langle N^2\\rangle = \\langle\\alpha|(\\hat a^\\dagger\\hat a)^2|\\alpha\\rangle$ for $\\alpha = 2$ (real).",
    inputHint: "an integer",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0,
    incorrectFeedback:
      "The operators in $(\\hat a^\\dagger\\hat a)^2$ sit in the order $\\hat a^\\dagger\\hat a\\,\\hat a^\\dagger\\hat a$, and the middle pair is the wrong way round for the eigenvalue equation to be used. Reorder that pair with the commutator first, then let each $\\hat a$ act to the right and each $\\hat a^\\dagger$ to the left.",
    nearMisses: [
      {
        value: meanN * meanN,
        feedback:
          "That is $|\\alpha|^4$, which is what you get by moving $\\hat a$ past $\\hat a^\\dagger$ as though they commuted. They do not: exchanging them leaves an extra term behind, and that leftover term is what this calculation is about.",
      },
      {
        value: meanN,
        feedback:
          "That is $\\langle N\\rangle$, the first moment. The question asks for the expectation of $N^2$, which squares each photon number before averaging and is a larger number for this state.",
      },
      {
        value: alpha,
        feedback: "That is $\\alpha$ itself. Every expectation here comes out in powers of $|\\alpha|^2$, since $\\hat a^\\dagger$ acting leftwards contributes $\\alpha^*$ alongside each $\\alpha$.",
      },
    ],
  },
  hints: [
    {
      text: "The eigenvalue equation only helps when an $\\hat a$ stands immediately to the left of $|\\alpha\\rangle$, or an $\\hat a^\\dagger$ immediately to the right of $\\langle\\alpha|$. Write $(\\hat a^\\dagger\\hat a)^2$ out in full and check where the operators actually sit.",
    },
    {
      text: "One adjacent pair is in the wrong order. Use the commutator to swap it, which turns the product into a sum of two terms: one fully normal-ordered (every $\\hat a^\\dagger$ to the left of every $\\hat a$), and one shorter.",
    },
    {
      text: "Evaluate the two terms separately. Each surviving $\\hat a$ contributes $\\alpha$ and each $\\hat a^\\dagger$ contributes $\\alpha^*$, so both terms come out as powers of $|\\alpha|^2$; add them and substitute $\\alpha = 2$.",
    },
  ],
  solution: {
    steps: [
      {
        description: "Write the square out and reorder the middle pair with the commutator.",
        latex: "\\begin{aligned} (\\hat a^\\dagger \\hat a)^2 &= \\hat a^\\dagger (\\hat a \\hat a^\\dagger) \\hat a \\\\ &= \\hat a^\\dagger(\\hat a^\\dagger \\hat a + 1)\\hat a \\\\ &= \\hat a^{\\dagger 2}\\hat a^2 + \\hat a^\\dagger \\hat a \\end{aligned}",
      },
      {
        description: "Both terms are now normal-ordered, so every $\\hat a$ acts on $|\\alpha\\rangle$ and every $\\hat a^\\dagger$ on $\\langle\\alpha|$.",
        latex: "\\langle N^2\\rangle = |\\alpha|^4 + |\\alpha|^2",
      },
      {
        description: "With $\\alpha = 2$: $|\\alpha|^2 = 4$, so $\\langle N^2\\rangle = 16 + 4 = 20$. The variance follows as $\\langle N^2\\rangle  -\\langle N\\rangle^2 = |\\alpha|^2$, equal to the mean, which is the Poisson signature of a coherent state.",
      },
    ],
    finalAnswer: "20",
  },
  explanation: {
    correctIdea:
      "The whole calculation turns on one reordering. $\\hat a$ and $\\hat a^\\dagger$ do not commute, and the leftover 1 they generate is what makes $\\langle N^2\\rangle$ exceed $\\langle N\\rangle^2$, that is, what gives a coherent state any photon-number spread at all.",
    whyCorrect:
      "Normal-ordering $(\\hat a^\\dagger\\hat a)^2$ splits it into $\\hat a^{\\dagger 2}\\hat a^2$ plus $\\hat a^\\dagger\\hat a$. The eigenvalue equation evaluates the first at $|\\alpha|^4$ and the second at $|\\alpha|^2$, so $\\langle N^2\\rangle = |\\alpha|^4 + |\\alpha|^2 = 20$ at $\\alpha = 2$. Subtracting $\\langle N\\rangle^2 = 16$ leaves a variance of 4, equal to the mean: the Poisson statistics the Fock-basis expansion also gives, reached here without ever writing down a single $c_n$.",
    whyWrong: [
      "Treating $\\hat a$ and $\\hat a^\\dagger$ as commuting yields $|\\alpha|^4$ and a variance of zero, which would make a coherent state a photon-number eigenstate. It is not: only Fock states are.",
    ],
  },
};
