import type { MultipleChoiceProblem } from "@/lib/problems/types";

export const cliffordTSolovayKitaevVersusOptimalMc: MultipleChoiceProblem = {
  meta: {
    slug: "clifford-t-solovay-kitaev-versus-optimal-mc",
    title: "Does Solovay-Kitaev Already Give You the Best T-Count?",
    course: "simulation-and-compilation-frontiers",
    lesson: "apex/simulation-and-compilation-frontiers/clifford-t-synthesis-and-resource-counting",
    difficulty: "master",
    estimatedMinutes: 5,
    problemType: "multiple-choice",
    tags: ["clifford-t", "solovay-kitaev", "ross-selinger", "t-count"],
    prerequisites: ["apex/simulation-and-compilation-frontiers/clifford-t-synthesis-and-resource-counting"],
  },
  question: {
    type: "multiple-choice",
    prompt:
      "A colleague says: 'The Solovay-Kitaev theorem already proves that any single-qubit unitary can be synthesized efficiently to precision $\\epsilon$ from Clifford+T. So for compiling an $R_{z}(\\theta)$ rotation, any correct Solovay-Kitaev-based compiler should already get close to the minimum possible T-count, and there is no real reason to reach for a specialized algorithm like Ross-Selinger instead.' What is wrong with this reasoning?",
    options: [
      {
        id: "a",
        text: "Solovay-Kitaev's polylogarithmic bound is generic and target-agnostic, while for the structured $R_{z}(\\theta)$ family a number-theoretic method reaches a near-optimal T-count",
      },
      {
        id: "b",
        text: "Solovay-Kitaev's exponent c is not known in closed form, so its T-count cannot be compared against Ross-Selinger's at any fixed precision without measuring both compilers",
      },
      {
        id: "c",
        text: "Solovay-Kitaev's guarantee holds only in the limit as $\\epsilon$ goes to zero, so it says nothing at the precisions a compiler actually targets in practice",
      },
      {
        id: "d",
        text: "Ross-Selinger's advantage lies in classical compile time rather than in T-count, so the two produce circuits that cost the same to run on hardware",
      },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "The exponent is not what decides this. Even the best known exponent for the generic construction, about 1.44 (Kuperberg 2023), is above 1, so its count grows faster than Ross-Selinger's linear-in-$\\log(1/\\epsilon)$ count as $\\epsilon$ shrinks. The lesson's much larger numbers at $\\epsilon = 10^{-10}$ use the basic recursion's $c \\approx 3.97$.",
      c: "The bound is asymptotic but it is not vacuous at usable precisions; real compilers do reach polylogarithmic counts. What it does not promise is that the count is anywhere near the minimum for one particular gate family.",
      d: "The advantage shows up in the circuit, not in the compiler. At $\\epsilon = 10^{-10}$ the lesson's comparison puts the two methods orders of magnitude apart in T gates for the identical target.",
    },
    defaultIncorrectFeedback:
      "Separate two claims that sound alike: 'an efficient synthesis exists and can be found' and 'the synthesis found is close to the smallest possible'. Solovay-Kitaev delivers the first for every target, and the second for none in particular.",
  },
  hints: [
    { text: "Ask what the $O(\\log^c(1/\\epsilon))$ bound promises: existence-and-efficiency, or optimality for a specific gate?" },
    { text: "Compare what each method uses about the target. One of them works the same way for any single-qubit unitary at all." },
    { text: "Then compare how the two T-counts grow with $L = \\log_2(1/\\epsilon)$: the basic Solovay-Kitaev recursion pays about $L^{3.97}$, while Ross-Selinger pays about $3L$. Put in $\\epsilon = 10^{-10}$." },
  ],
  solution: {
    steps: [
      { description: "Solovay-Kitaev's guarantee is that some $O(\\log^c(1/\\epsilon))$-length sequence exists and can be found efficiently, for any single-qubit target. That is a generic, worst-case-style bound, not a claim about matching the shortest possible sequence for a specific target." },
      { description: "Ross-Selinger instead exploits the specific number-theoretic structure of the ring $\\mathbb{Z}[1/\\sqrt{2}, i]$ that $R_{z}(\\theta)$-compiled Clifford+T circuits live in, to search directly for a near-optimal, $\\Theta(\\log_2(1/\\epsilon))$-length sequence for that family." },
      { description: "These are different claims (efficiency vs. optimality), and the lesson's comparison at $\\epsilon = 10^{-10}$ shows the practical gap between them can span several orders of magnitude in T-count." },
    ],
    finalAnswer: "Solovay-Kitaev gives a generic, target-agnostic efficiency bound, not target-specific T-count optimality; Ross-Selinger specializes for $R_{z}(\\theta)$ and gets far closer to optimal.",
  },
  explanation: {
    correctIdea:
      "Solovay-Kitaev works for any target by refining recursively, and its length grows as a power of $\\log(1/\\epsilon)$ above 1, while Ross-Selinger uses the arithmetic of Clifford+T matrices to find a nearly shortest sequence for a $z$ rotation.",
    whyCorrect:
      "Solovay-Kitaev establishes that an efficient synthesis always exists, with a polylogarithmic gate count. That is an existence result about the problem, not a promise that whatever routine you happen to run reaches near-optimal T-count on the circuits you actually compile.",
    whyWrong: [
      { optionId: "b", text: "Rests on the exponent being unknown, when the comparison does not depend on pinning it down: the two methods differ in the power of $\\log(1/\\epsilon)$ they pay, and the lesson's worked numbers make the gap concrete for the basic recursion." },
      { optionId: "c", text: "Dismisses an asymptotic bound as empty. Polylogarithmic synthesis really is achieved at working precisions; the gap is about optimality, not about whether the theorem bites." },
      { optionId: "d", text: "Relocates the difference to compile time. The lesson's comparison is a count of T gates in the output circuit, which is a run-time cost paid on every execution." },
    ],
  },
};
