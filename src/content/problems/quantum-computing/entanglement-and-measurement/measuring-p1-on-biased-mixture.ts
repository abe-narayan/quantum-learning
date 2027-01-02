import { Complex } from "@/lib/quantum/complex";
import { Matrix } from "@/lib/quantum/matrix";
import { computationalBasisDensityMatrix, densityMatrixMeasurementProbability } from "@/lib/quantum/densityMatrix";
import type { NumericProblem } from "@/lib/problems/types";

const rho = new Matrix([
  [new Complex(0.75), Complex.ZERO],
  [Complex.ZERO, new Complex(0.25)],
]);
const p1 = computationalBasisDensityMatrix(1, 1);
const value = densityMatrixMeasurementProbability(rho, p1);

export const measuringP1OnBiasedMixture: NumericProblem = {
  meta: {
    slug: "measuring-p1-on-biased-mixture",
    title: "Measuring P₁ on a Biased Mixture",
    course: "entanglement-and-measurement",
    lesson: "quantum-computing/entanglement-and-measurement/evolution-and-measurement-of-density-matrices",
    difficulty: "intermediate",
    estimatedMinutes: 4,
    problemType: "numeric",
    tags: ["measurement", "born-rule"],
    prerequisites: ["quantum-computing/entanglement-and-measurement/evolution-and-measurement-of-density-matrices"],
  },
  question: {
    type: "numeric",
    prompt: "For $\\rho=\\begin{pmatrix}0.75&0\\\\0&0.25\\end{pmatrix}$, find $p_1=\\text{Tr}(\\rho P_1)$ where $P_1=|1\\rangle\\langle1|$.",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0.005,
    incorrectFeedback: "Write $P_1 = |1\\rangle\\langle1|$ as a 2×2 matrix, form the product $\\rho P_1$, and add the two diagonal entries of that product.",
    nearMisses: [
      { value: 0.75, feedback: "0.75 is $p_0 = \\operatorname{Tr}(\\rho P_0)$, the weight on $|0\\rangle$. The question asks about $P_1$, which projects onto $|1\\rangle$: build its matrix and redo the product." },
    ],
  },
  hints: [
    { text: "$P_1$ projects onto $|1\\rangle$, so it is diag(0,1)." },
    { text: "Multiply the two matrices, $\\rho P_1$, row by column." },
    { text: "The trace adds the two diagonal entries of that product. Work out both, then add them." },
  ],
  solution: {
    steps: [{ description: "For diagonal $\\rho$ and $P_1 = \\operatorname{diag}(0,1)$, $\\operatorname{Tr}(\\rho P_1)$ is exactly $\\rho$'s bottom-right entry, 0.25." }],
    finalAnswer: "$p_1 = 0.25$",
  },
  explanation: {
    correctIdea: "Measuring a diagonal density matrix in the same basis it's diagonal in just reads off the corresponding diagonal entry.",
    whyCorrect: "This matches the intuitive reading of $\\rho = \\operatorname{diag}(0.75,0.25)$ as '75% chance of 0, 25% chance of 1.'",
    whyWrong: ["Answering 0.75 confuses $P_0$'s probability with $P_1$'s."],
  },
};
