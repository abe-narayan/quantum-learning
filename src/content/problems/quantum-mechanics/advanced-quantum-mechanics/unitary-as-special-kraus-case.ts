import type { ConceptualProblem } from "@/lib/problems/types";

export const unitaryAsSpecialKrausCase: ConceptualProblem = {
  meta: {
    slug: "unitary-as-special-kraus-case",
    title: "Why Unitary Evolution Is a Special Case of Kraus Channels",
    course: "advanced-quantum-mechanics",
    lesson: "quantum-mechanics/advanced-quantum-mechanics/open-quantum-systems-and-kraus-operators",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "conceptual",
    tags: ["open-systems", "conceptual"],
    prerequisites: ["quantum-mechanics/advanced-quantum-mechanics/open-quantum-systems-and-kraus-operators"],
  },
  question: {
    type: "conceptual",
    prompt: "Show that ordinary unitary evolution $\\rho\\to U\\rho U^{\\dagger}$ is the special case of the Kraus representation with exactly one Kraus operator, $K_0 = U$.",
    placeholder: "Write the channel and the trace-preservation condition with a single Kraus operator, then simplify each.",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["K_0 = U", "K0 = U", "K₀ = U", "single operator", "one kraus", "only one kraus operator", "single kraus", "K=U", "one term", "just one", "single term", "single k", "only one k", "one operator", "single element", "one element", "cardinality one", "rank one", "just plug in one", "a single Kraus", "length one", "only one Kraus"],
        missingFeedback:
          "Say how many Kraus operators the special case uses, and what you set that operator to.",
      },
      // Bare "unitary" is in the prompt itself, so every submission matched this
      // group and the problem graded on the first group alone. The phrases below
      // require the trace-preservation reduction the question actually asks for.
      {
        phrases: ["U†U=I", "U†U = I", "U dagger U = I", "unitarity", "trace preservation", "trace-preservation", "trace preserving", "definition of unitary", "defining property of U", "automatically satisfies", "automatically satisfied", "U†U=1", "U dagger U = 1", "K†K=I", "K†K=1", "U is unitary", "K is unitary", "trace is preserved", "preserves trace", "preserves the trace", "normalization condition", "normalisation condition", "definition of a unitary", "U is the identity", "U equals identity", "U equals the identity", "reduces to unitarity", "completeness says", "completeness relation", "unitaries satisfy", "unitaries do"],
        missingFeedback:
          "The condition every Kraus channel has to satisfy also needs checking: say what it turns into with one operator and why it costs nothing.",
      },
    ],
    incorrectFeedback: "Quoting the general Kraus form is not enough. The exercise is a substitution: put a one-element set into both of the channel's defining equations and simplify each until nothing about channels is left in it.",
    partialFeedback: "The substitution has to go into both equations. Putting the one-element set into the completeness sum leaves a familiar equation, and that one has to be named.",
    modelAnswers: [
      "Take a single Kraus operator K_0 = U. The Kraus sum then has just one term and reads U rho U-dagger, which is ordinary unitary evolution. The trace-preservation condition becomes U-dagger U = I, which is automatically satisfied by the definition of unitary.",
      "With only one Kraus operator, set K_0 = U. The channel is U rho U-dagger, and trace preservation reduces to U dagger U = I, which is U's own unitarity, so nothing extra is required.",
    ],
  },
  hints: [
    { text: "Write the general channel with the index running over exactly one value. How many terms does the sum have?" },
    { text: "Now write the completeness condition the same way. It also collapses to a single term." },
    { text: "Set that one element equal to U in both collapsed expressions. The first becomes the ordinary evolution law; the second becomes an equation you already know by another name." },
  ],
  solution: {
    steps: [
      { description: "With a single Kraus operator $K_{0} = U$, the general sum $\\sum_k K_k\\rho K_k^\\dagger$ collapses to just $K_0\\rho K_0^\\dagger=U\\rho U^\\dagger$, the ordinary unitary evolution rule." },
      { description: "The trace-preservation condition $\\sum_k K_k^\\dagger K_k=I$ collapses to $K_0^\\dagger K_0=U^\\dagger U$." },
      { description: "$U^{\\dagger} U = I$ is the defining property of a unitary matrix, so the trace-preservation condition is automatically satisfied whenever $U$ is unitary, with no extra constraint needed." },
    ],
    finalAnswer: "Setting $K_0 = U$ reduces the Kraus sum to $U\\rho U^{\\dagger}$ and the trace-preservation condition to $U^{\\dagger} U = I$, which is U's own unitarity. Unitary evolution is the one-operator special case.",
  },
  explanation: {
    correctIdea: "With a single Kraus operator $K_0 = U$ the channel is $U\\rho U^{\\dagger}$, and trace preservation becomes $U^{\\dagger} U = I$, which unitarity already gives.",
    whyCorrect: "With one Kraus operator the sum has a single term and the completeness condition has a single factor, so both reduce to statements about U alone. Nothing is added or lost: the general formalism collapses exactly onto the special case.",
    whyWrong: ["Claiming unitary evolution and Kraus evolution are unrelated frameworks misses that the former is a special case of the latter, not a separate rule."],
  },
};
