import type { NumericProblem } from "@/lib/problems/types";

export const traceOfProjectorEqualsDegeneracy: NumericProblem = {
  meta: {
    slug: "trace-of-projector-equals-degeneracy",
    title: "The Trace of a Degenerate Projector",
    course: "operators-observables-measurement",
    lesson: "quantum-mechanics/operators-observables-measurement/spectral-decomposition-and-degeneracy",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["projectors", "degeneracy"],
    prerequisites: ["quantum-mechanics/operators-observables-measurement/spectral-decomposition-and-degeneracy"],
  },
  question: {
    type: "numeric",
    prompt: "For $N = \\operatorname{diag}(3, 3, 5)$ on $\\mathbb{C}^3$, let P be the projector onto the eigenspace for eigenvalue 3. Find Tr(P).",
    inputHint: "an integer",
  },
  answer: {
    type: "numeric",
    value: 2,
    tolerance: 0,
    incorrectFeedback: "Write P out as an explicit diagonal matrix: a one on each basis direction sharing the degenerate eigenvalue, zeros elsewhere. The trace then counts those ones, which is the eigenspace's dimension, not the eigenvalue itself.",
    nearMisses: [
      { value: 3, feedback: "3 is both the eigenvalue and the dimension of the whole space. The trace of P is the dimension of the eigenspace it projects onto, so count only the basis directions on which $N$ equals 3." },
      { value: 1, feedback: "1 is the trace of a projector onto a single direction. Eigenvalue 3 is degenerate here: it sits on more than one basis direction, and P keeps every one of them." },
    ],
  },
  hints: [
    { text: "In a basis that diagonalizes N, the projector is diagonal too, and its entries are only ever 1 or 0." },
    { text: "Write P out as a 3×3 diagonal matrix, putting a 1 wherever N's diagonal carries the eigenvalue in question and a 0 elsewhere." },
    { text: "The trace adds those entries up, so the total is counting something. Say what it counts before you check the arithmetic." },
  ],
  solution: {
    steps: [
      { description: "$P = \\mathrm{diag}(1,1,0)$: identity on the eigenvalue-3 eigenspace (the first two basis vectors), zero elsewhere." },
      { description: "$\\mathrm{Tr}(P) = 1+1+0 = 2$." },
    ],
    finalAnswer: "$\\mathrm{Tr}(P) = 2$",
  },
  explanation: {
    correctIdea: "A projector's trace always equals the dimension of the subspace it projects onto.",
    whyCorrect: "Direct computation from the explicit matrix, matching the eigenvalue's degeneracy exactly.",
    whyWrong: ["Reporting the eigenvalue itself (3) instead of the eigenspace's dimension (2) confuses what's being asked: the trace measures dimension, not the eigenvalue's numeric value."],
  },
};
