import { createGrid } from "@/lib/quantum/wavefunction";
import { infiniteSquareWellEigenstate } from "@/lib/quantum/potentials";
import type { NumericProblem } from "@/lib/problems/types";

const grid = createGrid(1024, 8 / 1024);
const halfWidth = 1;
const psi2 = infiniteSquareWellEigenstate(grid, 2, halfWidth);
const psi4 = infiniteSquareWellEigenstate(grid, 4, halfWidth);
const overlap = psi2.innerProduct(psi4).re;

export const infiniteWellOrthogonalityCheck: NumericProblem = {
  meta: {
    slug: "infinite-well-orthogonality-check",
    title: "Predict the Overlap of Two Different Eigenstates",
    course: "hilbert-space-and-spectral-theory",
    lesson: "quantum-mastery/hilbert-space-and-spectral-theory/sturm-liouville-theory",
    difficulty: "master",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["sturm-liouville", "orthogonality"],
    prerequisites: ["quantum-mastery/hilbert-space-and-spectral-theory/sturm-liouville-theory"],
  },
  question: {
    type: "numeric",
    prompt:
      "The infinite well's $n = 2$ and $n = 4$ eigenstates (both eigenfunctions of the same Sturm-Liouville problem, different eigenvalues) are overlapped on a 1024-point grid. What value does the Sturm-Liouville orthogonality theorem predict this should be, to within numerical precision?",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value: 0,
    tolerance: 1e-6,
    incorrectFeedback:
      "Read off the theorem's orthogonality prediction. $\\psi_2$ and $\\psi_4$ belong to different eigenvalues of the same Sturm-Liouville problem $(w = 1)$, so ∫$w\\psi_2\\psi_4dx$ must be zero.",
    // 1 is the answer to the adjacent question, and answering the adjacent
    // question is the failure mode here rather than an arithmetic slip.
    nearMisses: [
      {
        value: 1,
        feedback:
          "1 is $\\langle\\psi_n|\\psi_n\\rangle$, the normalization condition, which is what you get overlapping an eigenstate with itself. This overlap is between two different eigenstates, and orthogonality is the separate claim the theorem makes about that case.",
      },
    ],
  },
  hints: [
    { text: "$\\psi_2$ and $\\psi_4$ are eigenfunctions of the same operator with different eigenvalues $(E_2 \\ne E_4)$." },
    { text: "The Sturm-Liouville orthogonality theorem applies to any two eigenfunctions with different eigenvalues, not just adjacent n values." },
    { text: "The predicted overlap is exactly zero (up to floating-point roundoff)." },
  ],
  solution: {
    steps: [
      {
        description: "$n = 2$ and $n = 4$ have different eigenvalues $E_2 \\ne E_4$ of the same Sturm-Liouville problem ($p = w = 1$, $q = 0$, Dirichlet BCs).",
      },
      {
        description: "The orthogonality theorem derived in the lesson applies regardless of which two distinct eigenvalues are chosen.",
        latex: "\\int_{-a}^{a} w(x)\\,\\psi_2(x)\\psi_4(x)\\,dx = 0",
      },
    ],
    finalAnswer: "0, and the 1024-point grid overlap agrees to floating-point roundoff.",
  },
  explanation: {
    correctIdea:
      "Orthogonality is not special to adjacent quantum numbers or to any particular pair. It holds for every pair of distinct eigenvalues of the same self-adjoint Sturm-Liouville problem.",
    whyCorrect: `Checked on a 1024-point grid, the overlap of the normalized n=2 and n=4 states is $${overlap.toExponential(3).replace(/e(.+)/, "\\times 10^{$1}")}$ (half-width 1), which is 0 up to floating-point roundoff.`,
    whyWrong: [
      "Expecting a nonzero overlap because $n = 2$ and $n = 4$ are 'far apart' misunderstands the theorem. Orthogonality is exact for any two distinct eigenvalues, not a matter of degree that fades with the gap between quantum numbers.",
    ],
  },
};
