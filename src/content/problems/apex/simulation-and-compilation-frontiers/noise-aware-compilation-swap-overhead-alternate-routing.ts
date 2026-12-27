import type { NumericProblem } from "@/lib/problems/types";

const swapOverheadForDistance = (d: number) => 2 * (d - 1);

const distances = [1, 1, 1, 3, 2];
const totalSwaps = distances.reduce((sum, d) => sum + swapOverheadForDistance(d), 0);
const totalCnotEquivalent = 5 + totalSwaps * 3;

export const noiseAwareCompilationSwapOverheadAlternateRouting: NumericProblem = {
  meta: {
    slug: "noise-aware-compilation-swap-overhead-alternate-routing",
    title: "SWAP Overhead for a Different Set of Interactions",
    course: "simulation-and-compilation-frontiers",
    lesson: "apex/simulation-and-compilation-frontiers/noise-aware-compilation-and-resource-estimation",
    difficulty: "intermediate",
    estimatedMinutes: 7,
    problemType: "numeric",
    tags: ["compilation", "routing", "swap-overhead", "transpilation"],
    prerequisites: ["apex/simulation-and-compilation-frontiers/noise-aware-compilation-and-resource-estimation"],
  },
  question: {
    type: "numeric",
    prompt:
      "A 4-qubit linear-chain device ($P_0-P_1-P_2-P_3$, adjacent-only couplers) runs a circuit with the identity mapping $q_i \\to P_i$ and five required interactions: $(q_0,q_1)$, $(q_1,q_2)$, $(q_2,q_3)$, $(q_0,q_3)$, $(q_1,q_3)$. Each non-adjacent pair at chain distance $d$ is bridged by walking one qubit next to its partner, applying the gate, and walking it back, which costs $2(d-1)$ SWAPs. How many total SWAP gates must be inserted?",
    inputHint: "an integer",
  },
  answer: {
    type: "numeric",
    value: totalSwaps,
    tolerance: 0,
    incorrectFeedback:
      "First find each pair's chain distance under the identity mapping ($|i-j|$ in physical index), then apply $2(d-1)$ only to the pairs that aren't already adjacent ($d = 1$ needs zero SWAPs), and sum.",
    nearMisses: [
      {
        value: distances.reduce((sum, d) => sum + (d - 1), 0),
        feedback:
          "$d-1$ SWAPs per pair misses the return trip. The factor of two is the return trip: after the gate, the qubits have to be swapped back so the rest of the circuit still sees the original mapping.",
      },
      {
        value: distances.reduce((sum, d) => sum + 2 * d, 0),
        feedback: "Using 2d instead of $2(d-1)$ charges a SWAP for the final adjacency too, and it wrongly bills the three already-adjacent pairs.",
      },
      {
        value: distances.filter((d) => d > 1).reduce((sum, d) => sum + 2 * d, 0),
        feedback: "Skipping the adjacent pairs is right, but 2d overcounts relative to $2(d-1)$. Bridging a distance-d gap takes $d-1$ hops, not $d$.",
      },
    ],
  },
  hints: [
    { text: "Three of the five pairs are already adjacent under the identity mapping: $(q_0,q_1)$, $(q_1,q_2)$, $(q_2,q_3)$ all have distance 1, so they contribute 0 SWAPs each." },
    { text: "$(q_0,q_3)$ spans the entire chain: distance 3. $(q_1,q_3)$ spans distance 2." },
    { text: "Apply $2(d-1)$ to each of those two: $2(3-1) = 4$ for $(q_0,q_3)$, and $2(2-1) = 2$ for $(q_1,q_3)$, then add." },
  ],
  solution: {
    steps: [
      { description: "Distances under the identity mapping: $d(0,1) = 1$, $d(1,2) = 1$, $d(2,3) = 1$, $d(0,3) = 3$, $d(1,3) = 2$." },
      { description: "The three distance-1 pairs are already adjacent and need $2(1-1) = 0$ SWAPs each." },
      { description: "$(q_0,q_3)$ at $d = 3$ needs $2(3-1) = 4$ SWAPs; $(q_1,q_3)$ at $d = 2$ needs $2(2-1) = 2$ SWAPs." },
      { description: `Total: $0+0+0+4+2 = ${totalSwaps}$ SWAP gates (equivalent to $5 + ${totalSwaps}\\times3 = ${totalCnotEquivalent}$ CNOT-equivalent two-qubit operations once the 5 logical gates are included).` },
    ],
    finalAnswer: `${totalSwaps} SWAP gates`,
  },
  explanation: {
    correctIdea:
      "Only the pairs that are not already physically adjacent under the chosen mapping contribute SWAP overhead, and the amount each contributes depends only on how far apart they sit on the chain, via the same $2(d-1)$ formula the lesson's own five-interaction example used.",
    whyCorrect:
      "This is the method the lesson applied, run on a different set of required interactions. $(q_0,q_3)$ is the chain's worst-case pair, the two endpoints, so it dominates the total even though it is only one of five interactions.",
    whyWrong: [
      "Counting $d-1$ SWAPs per pair instead of $2(d-1)$ halves the total to 3. The formula is doubled because each qubit walked toward its partner has to be walked back afterwards under the routing rule the question states. (A router that tracked the new layout instead could skip the return.)",
      "Using $d$ instead of $d-1$ in the formula (that is, 2d) overstates the cost. Bridging a gap of distance $d$ requires walking $d-1$ intermediate steps each way, not $d$.",
    ],
  },
};
