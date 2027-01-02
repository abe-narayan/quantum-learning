import type { NumericProblem } from "@/lib/problems/types";

const n = 20;
const value = 2 ** n;

export const amplitudesFor20Qubits: NumericProblem = {
  meta: {
    slug: "amplitudes-for-20-qubits",
    title: "How Many Amplitudes for 20-Qubit Exact Simulation?",
    course: "programming-quantum-computers",
    lesson: "quantum-software/programming-quantum-computers/simulators-vs-real-hardware",
    difficulty: "beginner",
    estimatedMinutes: 3,
    problemType: "numeric",
    tags: ["simulators"],
    prerequisites: ["quantum-software/programming-quantum-computers/simulators-vs-real-hardware"],
  },
  question: {
    type: "numeric",
    prompt: "How many complex amplitudes does exact state-vector simulation of a 20-qubit circuit require? Give the exact whole number, not a rounding such as one million.",
    inputHint: "as a number",
  },
  answer: {
    type: "numeric",
    value,
    tolerance: 0,
    incorrectFeedback: "Compute $2^{20}$.",
    nearMisses: [
      { value: 40, tolerance: 0.5, feedback: "40 is 2n. The state vector's length is $2^n$, which grows exponentially rather than linearly in the qubit count." },
      { value: 400, tolerance: 0.5, feedback: "400 is $n^{2}$. State-vector length is $2^n$." },
    ],
  },
  hints: [
    { text: "State-vector simulation needs $2^n$ amplitudes for $n$ qubits." },
    { text: "$2^{20} = 2^{10} \\times 2^{10}$, and $2^{10} = 1024$." },
    { text: "Multiply 1024 by itself. Sanity check the scale: it should come out near a million, which is why 20 qubits is still comfortable for a laptop." },
  ],
  solution: {
    steps: [{ description: "$2^{20}$ = 1,048,576 amplitudes, about a million, still very manageable classically." }],
    finalAnswer: "1,048,576 $( \\approx 10^{6})$",
  },
  explanation: {
    correctIdea: "About a million complex numbers is small for a modern computer. The exponential wall becomes serious only later, around 30 to 50 qubits.",
    whyCorrect: "A general state needs one amplitude for each basis state, and each added qubit doubles the number of basis states, so 20 qubits have $2^{20}$.",
    whyWrong: ["Confusing $2^n$ growth with linear growth would badly underestimate how fast this quantity grows for larger $n$, even though 20 qubits alone is still tractable."],
  },
};
