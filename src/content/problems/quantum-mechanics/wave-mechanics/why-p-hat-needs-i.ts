import type { ConceptualProblem } from "@/lib/problems/types";

export const whyPHatNeedsI: ConceptualProblem = {
  meta: {
    slug: "why-p-hat-needs-i",
    title: "The Factor of i in the Momentum Operator",
    course: "wave-mechanics",
    lesson: "quantum-mechanics/wave-mechanics/the-position-and-momentum-operators",
    difficulty: "intermediate",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["momentum-operator", "hermitian"],
    prerequisites: ["quantum-mechanics/wave-mechanics/the-position-and-momentum-operators"],
  },
  question: {
    type: "conceptual",
    prompt:
      "In one or two sentences, explain why $\\hat p = -i\\hbar\\,d/dx$ needs the factor of i, using the Hermiticity requirement from Mathematical Foundations.",
    placeholder: "Explain why the factor of i is required...",
  },
  answer: {
    type: "conceptual",
    // "makes p anti-Hermitian" must not be read as "p is Hermitian" in other words.
    asWritten: ["hermitian"],
    requiredConceptGroups: [
      // Bare "hermitian" is a substring of the second group's "anti-hermitian",
      // so "d/dx alone is anti-Hermitian" satisfied both groups without ever
      // stating the requirement that observables be Hermitian.
      {
        phrases: ["real eigenvalues", "eigenvalues are real", "eigenvalues come out real", "must be hermitian", "has to be hermitian", "have to be hermitian", "needs to be hermitian", "observable must be hermitian", "observables are hermitian", "hermitian operator", "self-adjoint", "real values", "be a real number", "turns it hermitian", "makes it hermitian", "so it is hermitian", "so that p is hermitian", "give real","not physical","need real","real ones", "has to be real", "have to be real", "must be real", "be real", "real measurement", "real spectrum", "require hermiticity", "need to be hermitian", "needs to be hermitian", "should be hermitian", "observable", "can measure", "measurable", "equal its dagger", "own adjoint", "giving hermitian","not hermitian"],
        missingFeedback:
          "Say what a valid observable has to be, and what property of its measured values that requirement exists to guarantee.",
      },
      {
        phrases: ["plain derivative", "d/dx alone", "anti-hermitian", "antihermitian", "bare derivative", "derivative alone", "derivative on its own", "derivative by itself","sign flip", "flips the sign", "integration by parts", "minus sign", "plain d/dx", "imaginary", "skew adjoint", "skew hermitian", "antisymmetric", "d/dx is not","without i", "if no i", "without the i", "wrong kind", "flips sign", "flips it back", "swap sides", "comes out backwards", "partial integration"],
        missingFeedback:
          "You have the requirement. Now test the bare derivative against it: say what it is on its own, and what the extra factor does about that.",
      },
    ],
    incorrectFeedback: "Units alone do not force the i: $\\hbar\\,d/dx$ carries the units of momentum with or without it. Matching the plane wave $e^{ikx}$ does fix it, as the lesson shows, but this question asks for the argument from Hermiticity, which starts from what a measurement is allowed to hand back.",
    partialFeedback: "You have one half. The other half is a specific calculation: integrate by parts and compare the integral of $f^*\\,(dg/dx)$ with the integral of $(df/dx)^*\\, g$. The sign that comes back is what rules the bare derivative out.",
    modelAnswers: [
      "Momentum is an observable, so it must be hermitian in order to have real eigenvalues. The plain derivative is anti-hermitian, not hermitian on its own; multiplying by -i converts it into a hermitian operator, which is why the factor is not optional.",
      "Observables are hermitian, and d/dx alone is not: it is anti-hermitian. The factor of i is exactly what fixes that, so the eigenvalues come out real.",
    ],
  },
  hints: [
    { text: "Momentum is something you measure, and every measured value is a real number. That is already a constraint on the operator before you write it down." },
    { text: "Test the bare $d/dx$ against that constraint: integrate $f^*\\,(dg/dx)$ by parts over the whole line, with $f$ and $g$ vanishing at infinity." },
    { text: "The boundary term drops and you are left with the same integral carrying a minus sign in front. Ask what constant factor out front would cancel that minus once it is conjugated." },
  ],
  solution: {
    steps: [
      { description: "Observables must be Hermitian, to guarantee real eigenvalues (measurable outcomes)." },
      { description: "Integration by parts shows $d/dx$ alone is anti-Hermitian; multiplying by $-i$ flips it into the Hermitian condition." },
    ],
    finalAnswer: "The factor of i converts the anti-Hermitian plain derivative into a Hermitian operator, as required for $\\hat p$ to be a valid observable.",
  },
  explanation: {
    correctIdea: "Momentum must be a valid observable, which means Hermitian, and only $-i\\hbar\\,d/dx$ (not a bare derivative) satisfies that.",
    whyCorrect: "Integrate by parts: the boundary term vanishes and the sign flip from $d/dx$ becomes the correct Hermitian match once multiplied by -i.",
    whyWrong: ["Saying 'it's needed to match units' is incomplete: units alone do not force a complex factor. The reason is the Hermiticity requirement for real, measurable eigenvalues."],
  },
};
