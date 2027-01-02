import type { ConceptualProblem } from "@/lib/problems/types";

export const whyStaircaseGivesASum: ConceptualProblem = {
  meta: {
    slug: "why-staircase-gives-a-sum",
    title: "Why a Staircase PVM Reduces the Integral to a Sum",
    course: "hilbert-space-and-spectral-theory",
    lesson: "quantum-mastery/hilbert-space-and-spectral-theory/the-spectral-theorem-for-unbounded-operators",
    difficulty: "master",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["spectral-theorem", "pvm", "conceptual"],
    prerequisites: ["quantum-mastery/hilbert-space-and-spectral-theory/the-spectral-theorem-for-unbounded-operators"],
  },
  question: {
    type: "conceptual",
    prompt:
      "Explain why $\\int\\lambda\\,dE(\\lambda)$ collapses to the discrete sum $\\sum_i\\lambda_i P_i$ exactly when the spectrum is discrete, and what would need to change about this argument for an operator like position, whose PVM is not a staircase.",
    placeholder: "A Riemann-Stieltjes integral against a staircase function equals... For position, E(λ) is not a staircase because...",
  },
  answer: {
    type: "conceptual",
    // "E is continuous" of the discrete case must not count for position.
    asWritten: ["continuously"],
    requiredConceptGroups: [
      {
        phrases: ["staircase", "jump", "constant except", "step function", "step", "isolated points", "flat in between", "changes at single points", "point masses", "constant between", "countable set", "pure point", "dirac", "stair", "zero between", "separate points", "on the eigenvalues"],
        missingFeedback:
          "Describe the shape of the spectral family $E(\\lambda)$ when the spectrum is discrete. That shape is doing all the work.",
      },
      // No group for "so it is a sum": the prompt says it is and asks why.
      {
        phrases: ["position continuous", "continuous spectrum", "continuous pvm", "continuously", "smoothly", "absolutely continuous", "no atoms", "no single point", "spread over", "continously", "stays an integral", "keep the integral", "still an integral", "never collapses", "nothing collapses", "position has no", "position never", "little by little everywhere", "position there are no", "smeared"],
        missingFeedback:
          "You have the discrete case. The question also asks about an operator whose PVM is not a staircase: say how its spectral family behaves instead, and why that blocks the same step.",
      },
    ],
    incorrectFeedback:
      "Three separate facts are needed and the argument collapses without any one of them. First, describe the shape of $E(\\lambda)$ when the spectrum is discrete: where it changes and where it does not. Second, say what an integral against a function of that shape reduces to, and why that reduction is a definition rather than an approximation. Third, describe the shape of $E(\\lambda)$ for the observable whose spectrum fills the real line, and say why the same reduction is unavailable there.",
    partialFeedback:
      "Good. The remaining piece is the contrast. Describe the shape of $E(\\lambda)$ for the operator whose spectrum fills the real line, and say what feature it lacks that the discrete case relied on.",
    modelAnswers: [
      "For a discrete spectrum, E(lambda) is literally a staircase: constant except at the eigenvalues, where it jumps by the corresponding projector. A Riemann-Stieltjes integral against a staircase picks up only the jumps, so it is a sum by definition. Position's PVM is continuous with no jumps at all, so nothing collapses into a sum there.",
      "The measure only puts weight where E(lambda) jumps, so the integral becomes a sum over those jumps. For position the spectral family increases continuously, so there are no jumps to pick out and the integral stays an integral.",
    ],
  },
  hints: [
    { text: "For a discrete spectrum, $E(\\lambda)=\\sum_{\\lambda_i\\leq\\lambda}P_i$. Ask what it does at each eigenvalue, and what it does between them." },
    { text: "The integral ∫f dG is built out of increments of G. If G only ever changes at isolated points, ask which increments survive." },
    { text: "Now take position, where $E(\\Delta)$ multiplies a wavefunction by the indicator function of $\\Delta$. For one fixed $\\psi$, does $\\langle\\psi|E(\\lambda)\\psi\\rangle$ ever jump as $\\lambda$ grows?" },
  ],
  solution: {
    steps: [
      {
        description:
          "$E(\\lambda)=\\sum_{\\lambda_i\\leq\\lambda}P_i$ is constant except for a jump of size $P_i$ exactly at each eigenvalue $\\lambda_i$: a staircase function of $\\lambda$.",
      },
      {
        description:
          "A Riemann-Stieltjes integral against a staircase function is, by the definition of that integral, the sum over the staircase's jump points of (integrand value there) × (jump size), so $\\int\\lambda\\,dE(\\lambda)$ becomes $\\sum_i\\lambda_i P_i$ with no approximation involved.",
      },
      {
        description:
          "Position's $E(\\Delta)$ multiplies by the indicator function $1_\\Delta(x)$, so for every state $\\psi$, $\\langle\\psi|E(\\lambda)\\psi\\rangle=\\int_{-\\infty}^{\\lambda}|\\psi|^2dx$ rises continuously, with no jumps, and $\\int x\\,dE(x)$ stays an integral.",
      },
    ],
    finalAnswer:
      "The reduction works because the discrete-spectrum PVM is literally a staircase, and integrating against a staircase is a sum by definition; position's PVM has no jumps at all, so its spectral integral never collapses into a sum.",
  },
  explanation: {
    correctIdea:
      "The finite-dimensional spectral decomposition is what the general PVM integral becomes when $E(\\lambda)$ is a staircase.",
    whyCorrect: "A Stieltjes integral picks up contributions only where its integrator moves. A discrete-spectrum $E(\\lambda)$ moves only at the eigenvalues, so the integral is a sum over those points by definition rather than by approximation. Position's $E(\\lambda)$ has no jumps, so nothing isolates a term to collect.",
    whyWrong: [
      "Claiming the discrete case is 'simpler physics' rather than a mathematical special case of the same measure-theoretic object misses the actual mechanism (staircase vs. continuous measure).",
    ],
  },
};
