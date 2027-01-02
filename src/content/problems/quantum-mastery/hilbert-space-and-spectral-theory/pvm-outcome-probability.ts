import { Complex } from "@/lib/quantum/complex";
import { projectorOntoSubspace } from "@/lib/quantum/projectors";
import type { NumericProblem } from "@/lib/problems/types";

// N = diag(1,1,2): P1 projects onto span{|0>,|1>} (eigenvalue 1), P2 onto |2> (eigenvalue 2).
const e0 = [new Complex(1), new Complex(0), new Complex(0)];
const e1 = [new Complex(0), new Complex(1), new Complex(0)];
const p1 = projectorOntoSubspace([e0, e1]);

const norm = 1 / Math.sqrt(3);
const psi = [new Complex(norm), new Complex(norm), new Complex(norm)];
const p1psi = p1.apply(psi);
const probability = p1psi.reduce((sum, c) => sum + c.magnitudeSquared(), 0);

export const pvmOutcomeProbability: NumericProblem = {
  meta: {
    slug: "pvm-outcome-probability",
    title: "P(outcome ≤ 1.5) from the Staircase PVM",
    course: "hilbert-space-and-spectral-theory",
    lesson: "quantum-mastery/hilbert-space-and-spectral-theory/the-spectral-theorem-for-unbounded-operators",
    difficulty: "master",
    estimatedMinutes: 6,
    problemType: "numeric",
    tags: ["spectral-theorem", "pvm", "born-rule"],
    prerequisites: ["quantum-mastery/hilbert-space-and-spectral-theory/the-spectral-theorem-for-unbounded-operators"],
  },
  question: {
    type: "numeric",
    prompt:
      "For $N = \\operatorname{diag}(1,1,2)$ and the equal-superposition state $|\\psi\\rangle = (1/\\sqrt{3})(|0\\rangle +|1\\rangle +|2\\rangle)$, compute $P$(outcome ≤ 1.5) = $\\langle\\psi|E(1.5)|\\psi\\rangle$, where $E(\\lambda)$ is the sum of the projectors onto all eigenspaces with eigenvalue at most $\\lambda$.",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value: probability,
    tolerance: 0.01,
    incorrectFeedback: "$E(1.5) = P_1$ projects onto span{$|0\\rangle$,$|1\\rangle$} only. Sum the squared amplitudes on just those two basis states.",
    nearMisses: [
      { value: 1, feedback: "1 includes the $\\lambda = 2$ eigenspace. $E(1.5)$ collects only eigenvalues at or below 1.5, and 2 is above it." },
      { value: 1 / 3, tolerance: 0.005, feedback: "1/3 counts one basis state. The $\\lambda = 1$ eigenspace is two-dimensional here, spanning $|0\\rangle$ and $|1\\rangle$." },
    ],
  },
  hints: [
    { text: "$E(1.5)$ includes every eigenvalue ≤ 1.5, which for this operator is only $\\lambda = 1$ ($\\lambda = 2$ is excluded)." },
    { text: "So $E(1.5) = P_1$, the projector onto span{$|0\\rangle$,$|1\\rangle$}." },
    { text: "$\\langle\\psi|P_1|\\psi\\rangle = |c_0|^2 +|c_1|^2$, the squared amplitudes on $|0\\rangle$ and $|1\\rangle$ only." },
  ],
  solution: {
    steps: [
      { description: "Identify which eigenvalues satisfy $\\lambda_i \\le 1.5$. Call $P_1$ and $P_2$ the projectors onto the eigenspaces of eigenvalue 1 and 2.", latex: "\\begin{gathered} \\lambda=1 \\text{ qualifies}, \\;\\lambda=2 \\text{ does not} \\\\ \\Rightarrow E(1.5)=P_1 \\end{gathered}" },
      {
        description: "Apply $P_1$ to $|\\psi\\rangle$ and take the squared norm.",
        latex: "\\begin{gathered} P_1|\\psi\\rangle = \\tfrac{1}{\\sqrt3}(|0\\rangle+|1\\rangle), \\\\ \\|P_1\\psi\\|^2 = \\tfrac13+\\tfrac13=\\tfrac23 \\end{gathered}",
      },
    ],
    finalAnswer: "P(outcome ≤ 1.5) = 2/3 ≈ 0.667",
  },
  explanation: {
    correctIdea:
      "$E(1.5)$ is the staircase PVM (projection-valued measure) evaluated past the first eigenvalue and before the second, so it equals the projector $P_1$ onto the eigenvalue-1 eigenspace exactly. The general $P(\\text{outcome}\\in\\Delta) = \\langle\\psi|E(\\Delta)|\\psi\\rangle$ formula then reduces to summing the squared amplitudes on the eigenspaces with eigenvalue ≤ 1.5.",
    whyCorrect: "Applying $P_1$ to the state vector and taking the squared norm gives the same value.",
    whyWrong: [
      "Including the $\\lambda = 2$ eigenspace would give $P(\\text{outcome} \\le 1.5) = 1$, which is wrong: $\\lambda = 2$ is strictly greater than 1.5, so $E(1.5)$ must exclude $P_2$.",
    ],
  },
};
