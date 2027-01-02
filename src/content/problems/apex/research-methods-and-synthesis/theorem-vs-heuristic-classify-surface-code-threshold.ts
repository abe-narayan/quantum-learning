import type { ConceptualProblem } from "@/lib/problems/types";

export const theoremVsHeuristicClassifySurfaceCodeThreshold: ConceptualProblem = {
  meta: {
    slug: "theorem-vs-heuristic-classify-surface-code-threshold",
    title: "Classifying the Surface Code's ~1% Threshold",
    course: "research-methods-and-synthesis",
    lesson: "apex/research-methods-and-synthesis/distinguishing-theorem-from-heuristic",
    difficulty: "master",
    estimatedMinutes: 8,
    problemType: "conceptual",
    tags: ["research-methods", "theorem-vs-heuristic", "surface-codes", "error-correction"],
    prerequisites: ["apex/research-methods-and-synthesis/distinguishing-theorem-from-heuristic"],
  },
  question: {
    type: "conceptual",
    prompt:
      "Fault Tolerance Frontiers' Decoding Surface Codes lesson says of the surface code's threshold error rate $p_{\\text{th}}$: 'In practice it is roughly percent level (commonly in the ballpark of $\\sim 1\\%$ for circuit-level noise with a strong decoder)'. The figure comes from circuit-level simulations of surface-code patches, while the suppression law $p_L \\sim A\\,(p/p_{\\text{th}})^{(d+1)/2}$ is an empirical fit and the existence of a threshold is backed by a phase-transition argument (for simple noise models, the Nishimori point of a random-bond Ising model). Using the four-question checklist from Distinguishing Theorem from Heuristic, classify the specific numerical claim 'the surface code's threshold is approximately 1%'. Name the category, explain why the cited phase-transition theory does not by itself make the 1% figure a proven theorem, and name the specific additional result that would be needed to upgrade it.",
    placeholder:
      "Separate two things: what the theory establishes about the existence of a threshold, and the specific numerical value quoted for it. Which one is the theory result, and which one comes from simulation?",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["heuristic", "heurstic", "empirical", "numerical evidence", "numerical estimate", "numerical result", "numerical fit", "simulation-based", "simulations", "simulated", "monte carlo", "computer runs", "not a theorem", "not a proven theorem", "not proven", "unproven", "tier 2", "computer experiment", "computer tests", "just measured"],
        missingFeedback:
          "Name what kind of result the quoted number actually is, given how it was obtained, and whether that is the way a theorem is established.",
      },
      {
        phrases: ["decoder", "noise model", "circuit noise", "simple noise", "circuit level", "threshold exists", "existence", "there is a threshold", "not the value", "not the number", "tipping point", "not what number", "not where", "simplified noise", "easier noise", "simpler kind of noise", "iid noise", "a line exists"],
        missingFeedback:
          "Say why the phase-transition theory does not settle the quoted number: what does the theory establish, and what does the number depend on?",
      },
      {
        phrases: [
          "analytic derivation",
          "analytic",
          "analytical",
          "closed form",
          "closed-form",
          "first principles",
          "first-principles",
          "derive the exact threshold",
          "derive the threshold",
          "derive p_th",
          "prove the exact value",
          "rigorous derivation",
          "rigorous proof",
          "rigorous bound",
          "mathematical proof",
          "need a proof",
          "proof of the value",
          "prove a value",
          "exact calculation", "proof of the exact", "proof of that number", "proof of this value", "calculate and prove", "prove analytically", "prove the value", "derivation", "someone derives", "rigorous determination", "rigorous theorem", "proof that the threshold", "math proof", "rigorous calculation", "rigorous computation", "proving it would", "need a rigorous", "derive it rigorously", "theorem that the threshold lies between", "theorem that the threshold is between", "matching upper and lower bounds",
        ],
        missingFeedback:
          "The classification is right. The last question of the checklist is still unanswered: name the specific result that would move the number up a tier. More runs of the same kind will not do it, and neither will the already-settled existence of a threshold. Say what kind of argument would.",
      },
    ],
    incorrectFeedback:
      "Two claims are bundled together here and they do not carry the same weight. That a threshold exists rests on real theory (for simple noise, a mapping to a phase transition at the random-bond Ising model's Nishimori point). The number 1% does not come from that theory at all; it comes from simulating patches with one particular error model and one particular matching algorithm, and the lesson says outright that it shifts when either of those changes. Grading the whole sentence at a single tier is the error. Say which half is which, and name the specific result that would raise the number's tier, in place of 'more research'.",
    partialFeedback:
      "Separate the two claims bundled in this sentence. One of them is fixed by theory; the other is a measured number that moves when the error model or the matching algorithm changes. Then name the specific result that would raise the second one's tier.",
    modelAnswers: [
      "Heuristic. The 1% is an empirical number from simulating surface code patches, and it depends on the decoder and the noise model you simulated, so it is not a proven theorem even though the existence of a threshold is real theory. To upgrade it you would need a rigorous proof that pins the value for a fully specified decoder, by matching bounds or an exact derivation.",
      "It is a well-supported heuristic. The phase-transition argument says what a threshold is, not what its circuit-level value is; the number is simulation-based and specific to a decoder and noise model, so the specific number is not proven. A rigorous proof of the value, for example a closed-form derivation, would be needed.",
    ],
  },
  hints: [
    {
      text: "The lesson on surface codes calls the $p_{\\text{th}}$ vs. $p_L$ relationship a 'well-established empirical/theoretical relationship'. That phrase hints that two different things are bundled together here.",
    },
    {
      text: "Ask separately whether the existence of a nonzero threshold is proven, and whether the 1% number is proven. Do both questions have the same answer?",
    },
    {
      text: "Recall the last question of the lesson's checklist: whatever tier a claim lands in, name the specific additional result that would move it up, not just 'more research'.",
    },
  ],
  solution: {
    steps: [
      {
        description:
          "That a threshold exists is tied to a citable theoretical argument: for simple noise models, mapping optimal decoding onto a random-bond Ising model puts $p_{th}$ at a phase transition on the Nishimori line (Dennis, Kitaev, Landahl & Preskill 2002).",
      },
      {
        description:
          "That theory says what the threshold is and that it is nonzero. It does not, by itself, give the circuit-level value for a practical decoder, and the fitted form $p_L \\sim A(p/p_{th})^{(d+1)/2}$ is an empirical description of simulations.",
      },
      {
        description:
          "The $\\sim 1\\%$ figure comes from simulating surface-code patches with a specific decoder and noise model. That is numerical, simulation-based evidence, and the Decoding Surface Codes lesson is explicit that $p_{th}$ depends on the decoder and the noise model, not a single universal constant.",
      },
      {
        description:
          "Checklist Question 1 (complete proof of the specific value?) is no; Question 2 (strong numerical/simulation evidence?) is yes. Classification: heuristic/empirical.",
      },
      {
        description:
          "To upgrade the number to a theorem would require a rigorous proof that pins the threshold near 1% for a fully and explicitly specified decoder and noise model: matching upper and lower bounds would do, and so would an exact derivation. That is a much harder target than proving that a threshold exists.",
      },
    ],
    finalAnswer:
      "Heuristic/empirical: the ~1% figure is a real, well-supported numerical/simulation-based estimate for a specific decoder and noise model, resting on (but not equal to) the theory that a nonzero threshold exists. It would need a rigorous proof that pins the threshold near 1% for a fully specified decoder and noise model, by matching upper and lower bounds or an exact derivation, to become a proven theorem.",
  },
  explanation: {
    correctIdea:
      "A real theoretical result that a threshold exists does not automatically make every number quoted for it a proven theorem. The two have to be checked separately.",
    whyCorrect:
      "This is the checklist's Question 1 versus Question 2 distinction applied carefully. The Nishimori-point argument is citable theory about what a threshold is, while the ~1% number is squarely a Question-2 numerical result, decoder- and noise-model-dependent by the source lesson's own statement.",
    whyWrong: [
      "Treating the cited Nishimori-point/phase-transition theory as proof of the 1% value conflates 'a threshold is proven to exist' with 'its quoted value is proven'. An existence theorem says nothing about the constant for circuit-level noise and a specific decoder.",
      "Calling this a Conjecture rather than a Heuristic mismatches the checklist. There is strong, direct numerical evidence here, so Question 2 is satisfied, and that is a different and stronger kind of support than the 'plausible, motivated argument with some evidence' that defines a Conjecture.",
    ],
  },
};
