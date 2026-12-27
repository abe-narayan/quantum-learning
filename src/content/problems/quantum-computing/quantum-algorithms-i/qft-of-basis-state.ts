import { StateVector } from "@/lib/quantum/state";
import { quantumFourierTransform } from "@/lib/quantum/qft";
import type { NumericProblem } from "@/lib/problems/types";

const result = quantumFourierTransform(StateVector.basis(2, 2)); // j=2, n=2
const value = result.amplitudes[3].im;

export const qftOfBasisState: NumericProblem = {
  meta: {
    slug: "qft-of-basis-state",
    title: "The Imaginary Part of QFT|10⟩'s Last Amplitude",
    course: "quantum-algorithms-i",
    lesson: "quantum-computing/quantum-algorithms-i/the-quantum-fourier-transform",
    difficulty: "advanced",
    estimatedMinutes: 6,
    problemType: "numeric",
    tags: ["qft"],
    prerequisites: ["quantum-computing/quantum-algorithms-i/the-quantum-fourier-transform"],
  },
  question: {
    type: "numeric",
    prompt: "For $n=2$, compute $\\mathrm{QFT}|10\\rangle$ ($j=2$) using the direct DFT formula, and give the imaginary part of the amplitude on $|11\\rangle$ ($k=3$).",
    inputHint: "as a decimal",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0.01,
    incorrectFeedback: "Use $\\mathrm{QFT}|j\\rangle=(1/\\sqrt{N})\\sum_k e^{2\\pi ijk/N}|k\\rangle$ with $j=2$, $N=4$, $k=3$.",
    nearMisses: [
      { value: -0.5, feedback: "−0.5 is the amplitude itself. The question asks for its imaginary part, and this amplitude is purely real." },
      { value: 0.5, feedback: "Check the phase: $e^{3\\pi i}$ reduces to $e^{i\\pi} = -1$, so the amplitude is −0.5. Either way, the question asks for the imaginary part." },
    ],
  },
  hints: [
    { text: "The $k=3$ term's phase is $e^{2\\pi i(2)(3)/4} = e^{3\\pi i}$." },
    { text: "$e^{3\\pi i} = e^{i\\pi} = -1$ (since $3\\pi$ and $\\pi$ differ by $2\\pi$)." },
    { text: "The amplitude is $(1/2)(-1) = -0.5$, which is purely real." },
  ],
  solution: {
    steps: [
      { description: "Phase: $e^{2\\pi i(2)(3)/4}=e^{3\\pi i}=e^{i\\pi}=-1$ (angles are mod $2\\pi$)." },
      { description: "Amplitude: $(1/2)(-1) = -0.5 + 0i$." },
    ],
    finalAnswer: "Imaginary part = 0",
  },
  explanation: {
    correctIdea: "This particular amplitude comes out purely real (−0.5), so its imaginary part is exactly 0.",
    whyCorrect: "$e^{3\\pi i}$ reduces to $e^{i\\pi}=-1$ exactly, since phases are only defined mod $2\\pi$.",
    whyWrong: ["Forgetting that $3\\pi$ and $\\pi$ give the same complex exponential (differing by a full $2\\pi$ turn) leads to an incorrect nonzero imaginary part."],
  },
};
