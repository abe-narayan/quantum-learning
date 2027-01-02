import { Complex } from "@/lib/quantum/complex";
import { StateVector } from "@/lib/quantum/state";
import { pureStateDensityMatrix, purity } from "@/lib/quantum/densityMatrix";
import { reducedDensityMatrixQubit0 } from "@/lib/quantum/partialTrace";
import type { NumericProblem } from "@/lib/problems/types";

const psiMinus = new StateVector([Complex.ZERO, new Complex(Math.SQRT1_2), new Complex(-Math.SQRT1_2), Complex.ZERO]);
const value = purity(reducedDensityMatrixQubit0(pureStateDensityMatrix(psiMinus)));

export const psiMinusPurityViaIdentity: NumericProblem = {
  meta: {
    slug: "psi-minus-purity-via-identity",
    title: "Reduced Purity of |Ψ−⟩ via the Boxed Identity",
    course: "entanglement-and-measurement",
    lesson: "quantum-computing/entanglement-and-measurement/why-entangled-subsystems-are-mixed",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "numeric",
    tags: ["purity", "entanglement", "bell-states"],
    prerequisites: ["quantum-computing/entanglement-and-measurement/why-entangled-subsystems-are-mixed"],
  },
  question: {
    type: "numeric",
    prompt:
      "Using $1-\\text{Tr}(\\rho_A^2)=2|ad-bc|^2$, find $\\text{Tr}(\\rho_A^2)$ for $|\\Psi^-\\rangle=\\frac{1}{\\sqrt2}(|01\\rangle-|10\\rangle)$ (here $a=d=0$, $b=\\frac{1}{\\sqrt2}$, $c=-\\frac{1}{\\sqrt2}$).",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0.01,
    incorrectFeedback: "Compute $ad-bc$ first (remember $a = d = 0$ here), then apply the identity.",
    nearMisses: [
      { value: 1, feedback: "Purity 1 would mean qubit A is left in a pure state, so the two qubits are unentangled. That needs $ad - bc = 0$, which happens only if the $bc$ term is dropped; here $b$ and $c$ are both nonzero." },
      { value: 0.25, feedback: "0.25 is $|ad-bc|^2$. The identity multiplies it by 2 to give the impurity, $1-\\text{Tr}(\\rho_A^2)$, and the purity is what remains after subtracting that from 1." },
    ],
  },
  hints: [
    { text: "The identity needs one number, $ad-bc$. Which of its two products survives when $a = d = 0$?" },
    { text: "$bc = (1/\\sqrt{2})(-1/\\sqrt{2}) = -0.5$." },
    { text: "Combine: $ad-bc = -bc$, which comes out positive and at its maximal possible size. Substitute into the identity and solve for $\\mathrm{Tr}(\\rho_A^2)$, remembering the identity gives the impurity, not the purity itself." },
  ],
  solution: {
    steps: [
      { description: "$ad-bc = 0 - \\left(\\tfrac{1}{\\sqrt2}\\right)\\left(-\\tfrac{1}{\\sqrt2}\\right) = 0.5$." },
      { description: "$1-\\text{Tr}(\\rho_A^2) = 2(0.5)^2 = 0.5$, so $\\text{Tr}(\\rho_A^2)=0.5$." },
    ],
    finalAnswer: "$\\mathrm{Tr}(\\rho_A^2) = 0.5$: $|\\Psi^{-}\\rangle$ is maximally entangled, just like the other three Bell states.",
  },
  explanation: {
    correctIdea: "$|\\Psi^{-}\\rangle$ has $|ad-bc| = 0.5$, the maximum possible, giving the same maximally mixed reduced state as any Bell state.",
    whyCorrect: "This matches the fact that all four Bell states are maximally entangled: each has $|ad-bc| = 0.5$.",
    whyWrong: ["Dropping the $bc$ term and computing only $ad$ would give $ad-bc = 0$, incorrectly suggesting a product state. The minus sign in $|\\Psi^{-}\\rangle$ changes the sign of $bc$ but not its size, so $|ad-bc|$ is 0.5 either way."],
  },
};
