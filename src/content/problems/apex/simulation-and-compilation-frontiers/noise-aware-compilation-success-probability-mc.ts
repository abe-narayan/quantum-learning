import type { MultipleChoiceProblem } from "@/lib/problems/types";

export const noiseAwareCompilationSuccessProbabilityMc: MultipleChoiceProblem = {
  meta: {
    slug: "noise-aware-compilation-success-probability-mc",
    title: "Why the Two Compilations Differ",
    course: "simulation-and-compilation-frontiers",
    lesson: "apex/simulation-and-compilation-frontiers/noise-aware-compilation-and-resource-estimation",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "multiple-choice",
    tags: ["compilation", "noise-aware-routing", "calibration", "resource-estimation"],
    prerequisites: ["apex/simulation-and-compilation-frontiers/noise-aware-compilation-and-resource-estimation"],
  },
  question: {
    type: "multiple-choice",
    prompt:
      "A 4-qubit linear-chain device has couplers with error rates 3% $(P_0-P_1)$, 1% $(P_1-P_2)$ and 0.5% $(P_2-P_3)$. A naive (identity) mapping and a noise-aware (mirrored) mapping both compile the same circuit into exactly 17 CNOT-equivalent two-qubit operations, yet the naive mapping's estimated success probability (about 73.8%) is meaningfully lower than the noise-aware mapping's (about 83.8%). What best explains this gap?",
    options: [
      { id: "fewer-gates", text: "The noise-aware compiler canceled redundant SWAPs, so its 17 operations are individually cheaper." },
      { id: "recalibrated", text: "The noise-aware compiler recalibrated the device's worst coupler before running the circuit on it." },
      { id: "remapped-load", text: "The noise-aware compiler routed fewer of the 17 operations through the device's worst coupler." },
      { id: "better-gate-set", text: "The noise-aware compiler targeted a native two-qubit gate whose error rate is lower than CNOT's." },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "remapped-load",
    optionFeedback: {
      "fewer-gates": "Both mappings compile to 17 CNOT-equivalent operations, and the lesson holds that count fixed on purpose so that mapping choice is the only variable left. Canceling SWAPs would have changed the count.",
      "recalibrated": "Recalibration is a different fix, for coherent errors (Noise, Decoherence & Scaling's coherent/incoherent classification). Noise-aware compilation doesn't change the hardware's error rates at all; both mappings run on the identical, unmodified device.",
      "better-gate-set": "Nothing in the lesson's example changes which native gates are available. Both mappings use the same CNOTs and SWAPs; what differs is which physical coupler each one runs on.",
    },
    defaultIncorrectFeedback:
      "Compare the two mappings' operation tallies per coupler: naive puts 7 of 17 operations on the flagged worst coupler, while noise-aware puts only 2 of 17 there, with the same 8 on the middle coupler in both cases. Nothing about the gate count or the hardware itself changed.",
  },
  hints: [
    { text: "Write the estimated success probability as a product with one factor, 1 minus an error rate, for each two-qubit operation." },
    { text: "Both products have 17 factors. Ask what sets the size of each factor, and what a compiler can change about that without touching the hardware." },
    { text: "The three couplers have different error rates. One operation contributes 0.97 on the 3% coupler and 0.995 on the 0.5% coupler. Compare the four explanations with that in mind." },
  ],
  solution: {
    steps: [
      { description: "Both compilations have identical gate count: 17 CNOT-equivalent operations, so gate count cannot explain the gap." },
      { description: "The device itself is unchanged between the two compilations: no recalibration, no different native gate set." },
      { description: "The only thing that differs is the logical-to-physical qubit mapping, which changes which physical coupler each operation uses, and the device's couplers have different, non-uniform error rates." },
      { description: "The naive mapping happens to route 7 of 17 operations through the flagged 3%-error coupler; the noise-aware mapping routes only 2 of 17 through it, moving the heavy load onto the well-calibrated 0.5%-error coupler instead." },
      { description: "The 1% coupler carries 8 operations in both. So the naive estimate is $0.97^7 \\times 0.99^8 \\times 0.995^2 \\approx 0.738$ and the noise-aware one is $0.97^2 \\times 0.99^8 \\times 0.995^7 \\approx 0.838$." },
    ],
    finalAnswer: "The noise-aware mapping routes fewer operations through the device's known worst coupler, at the same total gate count.",
  },
  explanation: {
    correctIdea:
      "Noise-aware compilation improves success probability by using calibration data. Here, between two mappings with equal gate count, it picks the one that puts heavily used operations on better-calibrated couplers.",
    whyCorrect:
      "The two mappings differ in one respect only: the naive one puts 7 of its 17 operations on the 3%-error coupler, the noise-aware one puts 2 there. Everything else, gate count and hardware alike, is held fixed.",
    whyWrong: [
      { optionId: "fewer-gates", text: "Changes the gate count, which the lesson holds fixed at 17 so that mapping is the only variable." },
      { optionId: "recalibrated", text: "Changes the hardware. Recalibration is a separate fix, aimed at coherent errors, and both mappings run on the same unmodified device." },
      { optionId: "better-gate-set", text: "Changes the gate set. Both mappings use the same CNOTs and SWAPs." },
    ],
  },
};
