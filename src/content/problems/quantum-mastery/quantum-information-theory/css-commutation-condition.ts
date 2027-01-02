import type { ConceptualProblem } from "@/lib/problems/types";

export const cssCommutationCondition: ConceptualProblem = {
  meta: {
    slug: "css-commutation-condition",
    title: "Why CSS Stabilizer Generators Require C₂ Contained in C₁",
    course: "quantum-information-theory",
    lesson: "quantum-mastery/quantum-information-theory/css-codes-and-the-general-stabilizer-formalism",
    difficulty: "master",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["css-codes", "stabilizer-formalism"],
    prerequisites: ["quantum-mastery/quantum-information-theory/css-codes-and-the-general-stabilizer-formalism"],
  },
  question: {
    type: "conceptual",
    prompt:
      "In the CSS(C₁,C₂) construction, X-type stabilizers come from codewords g of C₂ and Z-type stabilizers come from parity checks h of C₁ (h in C₁'s dual). Explain, using the binary dot product g·h mod 2, why C₂ being contained in C₁ is exactly what's needed for every X-type and Z-type generator to commute.",
    placeholder: "What does h being in C₁'s dual mean about h dotted with any codeword of C₁?",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["dot product", "g dot h", "g.h = 0", "g·h = 0", "orthogonal", "even", "0 mod 2", "over F2", "overlap","h1 g = 0", "passes every", "passes the big", "product is zero", "h dot g", "h·g = 0", "h.g = 0"],
        missingFeedback:
          "Commutation of two Pauli strings is a counting statement about the positions where both act non-trivially. Say what that count has to be, and write it as a binary condition on g and h.",
      },
      {
        // Each name twice: "C₁" and "C_1" are read as "c 1", a typed "C1" as "c1".
        phrases: ["c1 perp", "c_1 perp", "c2 subset", "c_2 subset", "nested", "sits inside c1", "sits inside c_1", "also a c1 codeword", "also a c_1 codeword", "every g is in c1", "every g is in c_1", "g is also in c1", "g is also in c_1", "g belongs to c1", "g belongs to c_1", "g is a c1 codeword", "g is a c_1 codeword", "every c2 word is a c1 word", "every c_2 word is a c_1 word", "membership in c1", "membership in c_1", "inside c1", "inside c_1", "also a codeword of c1", "also a codeword of c_1", "words are in c1", "words are in c_1", "c2 is in c1", "c_2 is in c_1", "every word of c2", "every word of c_2", "passes all", "all of c1", "all of c_1", "everything in c1", "everything in c_1", "word of the big code", "subcode", "annihilator of c1", "sits in the big", "part of c1", "in ker"],
        missingFeedback:
          "The criterion is right. Now use what the construction gives you. Ask what relation $h$ has to $C_1$ by virtue of being one of its parity-check rows, and what relation every $g$ has to $C_1$ by virtue of coming from $C_2$. Those two relations are what make the criterion hold with no work at all.",
      },
    ],
    incorrectFeedback:
      "State the commutation criterion for $X^g$ and $Z^h$ as a condition on $g$ and $h$, in plain arithmetic. Then bring in what the code construction guarantees: $h$ is a row of $C_1$'s parity-check matrix, and every $g$ comes from $C_2$. Say what those two facts together force the criterion to evaluate to, and why no case-by-case check is ever needed.",
    modelAnswers: [
      "Two Pauli strings commute exactly when the number of positions where both act non-trivially is even, which in binary means g.h = 0 mod 2. Because C2 sits inside C1, every X-generator's codeword g is also a C1 codeword, and h lies in C1's dual, so the dot product is automatically 0 mod 2 and the generators commute.",
      "The commutation condition is a dot product over F2: the overlap has to be even. C2 being nested inside C1 makes every g a C1 word, and every h is orthogonal to all of C1 by definition of the dual, so g dot h vanishes mod 2.",
    ],
  },
  hints: [
    { text: "$X^g$ and $Z^h$ anticommute at each qubit where both $g$ and $h$ carry a 1. Ask what makes the two strings commute overall." },
    { text: "$h$ is a row of $C_1$'s parity-check matrix. Say what that forces about $h$ paired against anything in $C_1$." },
    { text: "Every $g$ used for an X-stabilizer comes from $C_2$. Where does $C_2$ sit relative to $C_1$?" },
  ],
  solution: {
    steps: [
      { description: "$X^g$ and $Z^h$ commute iff $g\\cdot h \\equiv 0 \\pmod 2$ (an even number of anticommuting single-qubit pairs)." },
      { description: "$h\\in C_1^\\perp$ means $h\\cdot c=0$ for every $c\\in C_1$." },
      { description: "If $C_2\\subseteq C_1$, then $g\\in C_2$ is also in $C_1$, so $g\\cdot h=0$ automatically for every such pair." },
    ],
    finalAnswer: "$C_2$ contained in $C_1$ guarantees every X-generator's codeword is also a $C_1$ codeword, which is what makes it orthogonal (dot product 0 mod 2) to every $C_1$-dual vector used for a Z-generator. That orthogonality is the algebraic content of 'commute'.",
  },
  explanation: {
    correctIdea: "Commutation of Pauli strings reduces to a binary orthogonality condition, and the CSS nesting condition is built to guarantee that orthogonality.",
    whyCorrect: "The Steane code's choice of $C_2$ as the Hamming code's own dual, checked by $HH^T=0$, is one concrete way of satisfying $C_2 \\subset C_1$. Its stabilizers therefore commute by construction, with no case-by-case verification needed.",
  },
};
