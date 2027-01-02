import type { ConceptualProblem } from "@/lib/problems/types";

export const singleAmplitudePhaseArgument: ConceptualProblem = {
  meta: {
    slug: "single-amplitude-phase-argument",
    title: "Phase on a Single Amplitude",
    course: "qubits-and-quantum-states",
    lesson: "quantum-computing/qubits-and-quantum-states/global-and-relative-phase",
    difficulty: "intermediate",
    estimatedMinutes: 5,
    problemType: "conceptual",
    tags: ["global-phase", "relative-phase"],
    prerequisites: ["quantum-computing/qubits-and-quantum-states/global-and-relative-phase"],
  },
  question: {
    type: "conceptual",
    prompt:
      "Two engineers each prepare a qubit proportional to $|1\\rangle$ (so $\\alpha=0$), then each applies a different single-qubit phase gate to it. Can any measurement, in any basis, ever tell their two results apart? Explain in terms of global vs. relative phase.",
    placeholder: "Write your explanation here.",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      // "α=0" stripped to the bare token "0", which matched any answer that
      // mentioned |0⟩ at all. The spelled-out forms below carry the claim.
      // First the verdict, then the reason. "Only one amplitude" and "the phase
      // is global" are two ways of giving the same reason, so either counts.
      {
        phrases: ["no measurement", "no its", "no it is", "no because", "no only", "no there", "no with", "no both", "no the", "its all", "its only", "no way", "nope", "same state", "cannot tell", "cant tell", "can not tell", "nothing can", "no difference", "indistinguishable", "impossible to", "same ray", "look exactly the same", "unobservable", "unmeasurable", "invisible", "never see", "drops out", "cancels in", "never changes any"],
        missingFeedback:
          "Give the verdict: say what any measurement, in any basis, can or cannot see here.",
      },
      {
        phrases: ["always global", "all global", "global phase", "global phases", "only global", "is global", "must be global", "has to be global", "overall factor", "overall phase", "factor out front", "in front of the state", "on the whole thing", "because the phase multiplies", "only one amplitude", "one amplitude", "single amplitude", "only one nonzero", "one nonzero", "one non-zero", "no second amplitude", "only the |1⟩ term", "one term", "single term", "one component", "single component", "one coefficient", "single coefficient", "nothing in the |0⟩ slot", "no 0 part", "only a one", "just a one", "alpha is zero", "alpha is 0", "amplitude on the zero state is zero", "nothing to be relative to", "cannot be relative", "can not be relative", "no relative phase", "cant be a relative phase", "not relative to", "nothing to compare", "needs two terms", "two parts", "two nonzero", "two amplitudes", "no second one", "density matrix"],
        missingFeedback:
          "You have the count. Now say what kind of phase is the only kind such a state can carry, and why no experiment can see it.",
      },
    ],
    incorrectFeedback: "'Different phase gates, so different states' is the assumption to be tested. Count the nonzero coefficients first, then say what 'relative phase' needs in order to exist at all.",
    partialFeedback: "Now say why any phase applied here must be global rather than relative.",
    modelAnswers: [
      "No measurement can tell them apart. A state proportional to |1> has only one nonzero amplitude, so any phase either engineer adds is an overall factor with nothing to be relative to. Global phase is unobservable, so it drops out of every probability in every basis.",
      "Since alpha is zero there is just one term, and a relative phase needs two amplitudes to sit between. So the phase here is always global, invisible to every measurement.",
    ],
  },
  hints: [
    { text: "Write the state out with both coefficients shown explicitly. How many of them are not zero?" },
    { text: "'Relative phase' compares one coefficient's phase against another's. How many coefficients does that comparison need?" },
    { text: "With fewer than that available, any phase a gate introduces multiplies the whole state at once. Say what such a phase is called and what it does to measurement statistics." },
  ],
  solution: {
    steps: [
      { description: "A state proportional to $|1\\rangle$ has exactly one nonzero amplitude." },
      { description: "Relative phase is a phase difference between two amplitudes. With only one nonzero amplitude, there is nothing for a phase to be relative to." },
      { description: "So any phase factor a gate introduces here is automatically a global phase on the whole (one-term) state, and global phase is provably unobservable in every basis." },
    ],
    finalAnswer: "No experiment can tell them apart. Any phase on a single-amplitude state is global, and global phase is unobservable by any measurement.",
  },
  explanation: {
    correctIdea: "Relative phase requires two amplitudes to compare; a state with only one nonzero amplitude can only ever pick up a global phase.",
    whyCorrect: "This is why $Y|0\\rangle = i|1\\rangle$ and $X|0\\rangle = |1\\rangle$ land at the same Bloch point: the output of either gate on $|0\\rangle$ has only one nonzero amplitude, so the extra i is forced to be global.",
    whyWrong: [
      "Assuming a phase factor like i or −1 is automatically observable because it looks different written down. Observability depends on whether the phase is global or relative, not on its appearance on the page.",
      "Expecting the X-basis $P(+)$ formula to expose the phase. The formula does hold here, but with $\\alpha = 0$ the interference term $\\alpha^*\\beta$ is zero, so $P(+) = 1/2$ whatever phase $\\beta$ carries.",
    ],
  },
};
