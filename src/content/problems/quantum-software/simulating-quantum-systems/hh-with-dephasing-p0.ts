import { Complex } from "@/lib/quantum/complex";
import { StateVector } from "@/lib/quantum/state";
import { HADAMARD } from "@/lib/quantum/gates";
import { pureStateDensityMatrix } from "@/lib/quantum/densityMatrix";
import { dephasingChannel } from "@/lib/quantum/openSystems";
import { runNoisyCircuit } from "@/lib/quantum/noisyCircuitSimulation";
import type { NumericProblem } from "@/lib/problems/types";

const zero = new StateVector([Complex.ONE, Complex.ZERO]);
const rho0 = pureStateDensityMatrix(zero);
const result = runNoisyCircuit(rho0, [HADAMARD, HADAMARD], dephasingChannel(0.2));
const value = result.get(0, 0).re;

export const hhWithDephasingP0: NumericProblem = {
  meta: {
    slug: "hh-with-dephasing-p0",
    title: "P(0) After a Noisy H,H Circuit",
    course: "simulating-quantum-systems",
    lesson: "quantum-software/simulating-quantum-systems/noise-simulation",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "numeric",
    tags: ["noise-simulation"],
    prerequisites: ["quantum-software/simulating-quantum-systems/noise-simulation"],
  },
  question: {
    type: "numeric",
    prompt: "Running H then H (ideally identity) on $|0\\rangle$, with a dephasing channel interleaved after each gate (it multiplies the off-diagonal coherence of the density matrix by $1-\\lambda$, with $\\lambda = 0.2$), what is the resulting $P(0)$?",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0.001,
    incorrectFeedback: "Follow the density matrix through H, dephasing, H, dephasing, then read off the top-left entry. This is the noise-simulation lesson's worked example.",
    nearMisses: [
      { value: 1, feedback: "1 is the noiseless result, since $H\\cdot H = I$. The interleaved dephasing damages the coherence that lives between the two Hadamards, so some weight leaks to $|1\\rangle$." },
      { value: 0.8, tolerance: 0.005, feedback: "0.8 is the surviving coherence factor $1 -\\lambda$. $P(0)$ is (1 + that factor)/2, since the second Hadamard turns the surviving X-coherence into a Z-population." },
      { value: 0.5, feedback: "0.5 is full decoherence, what $\\lambda = 1$ would give. At $\\lambda = 0.2$ most of the coherence survives." },
      { value: 0.82, tolerance: 0.005, feedback: "0.82 is the purity of the final state, $\\mathrm{Tr}(\\rho^2)$, not $P(0)$." },
    ],
  },
  hints: [
    { text: "Without noise, $HH = I$ exactly, giving $P(0) = 1$." },
    { text: "Noise makes the state mixed, so track a density matrix. Write $\\rho$ after the first $H$, then apply the dephasing to its off-diagonal entries." },
    { text: "Re-derive the lesson's worked example: only the coherence present between the two H gates gets damaged, and the surviving coherence fixes how far below one $P(0)$ lands." },
  ],
  solution: {
    steps: [
      { description: "After the first H, $\\rho=\\tfrac12\\begin{pmatrix}1&1\\\\1&1\\end{pmatrix}$. Dephasing multiplies the off-diagonal entries by 0.8, giving $\\tfrac12\\begin{pmatrix}1&0.8\\\\0.8&1\\end{pmatrix}$." },
      { description: "The second H turns this into $\\tfrac12\\begin{pmatrix}1.8&0\\\\0&0.2\\end{pmatrix}$. The last dephasing changes only off-diagonal entries, now zero, so $P(0)=0.9$." },
    ],
    finalAnswer: "≈0.9",
  },
  explanation: {
    correctIdea: "Dephasing between the two Hadamards removes part of the coherence the second one needs, so a circuit that should do nothing returns 0 only 90% of the time.",
    whyCorrect: "The two Hadamards would undo each other exactly, but they can only do so through the coherence that sits between them. Dephasing at $\\lambda = 0.2$ shrinks that off-diagonal weight to 0.8 of its value, and $P(0) = (1 + 0.8)/2 = 0.9$ follows.",
    whyWrong: ["Answering exactly 1.0 would ignore the noise entirely: that's the no-noise (identity channel) case, not this dephasing scenario."],
  },
};
