import type { ConceptualProblem } from "@/lib/problems/types";

export const whyPPDiverges: ConceptualProblem = {
  meta: {
    slug: "why-p-p-diverges",
    title: "Why ⟨p|p⟩ Diverges, and Why That's Not a Problem",
    course: "hilbert-space-and-spectral-theory",
    lesson: "quantum-mastery/hilbert-space-and-spectral-theory/continuous-spectra-and-rigged-hilbert-space",
    difficulty: "master",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["rigged-hilbert-space", "momentum-eigenstates", "conceptual"],
    prerequisites: ["quantum-mastery/hilbert-space-and-spectral-theory/continuous-spectra-and-rigged-hilbert-space"],
  },
  question: {
    type: "conceptual",
    prompt:
      "Explain directly (using $\\int|\\phi_p(x)|^2\\,dx$) why $\\langle p|p\\rangle$ diverges, and then explain why this does not mean that the use of $|p\\rangle$ in introductory quantum mechanics was mathematically unsound.",
    placeholder: "Write your argument here.",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: ["magnitude 1", "modulus squared is 1", "squared magnitude is 1", "constant", "never decays", "is 1 everywhere", "equals 1 everywhere", "1 at every", "size 1", "1 everywhere", "flat", "never dies", "not die off", "not decay", "doesnt decay", "hbar everywhere", "same everywhere", "it is just 1", "|^2 = 1", "integral of 1", "integral of one", "uniform", "never gets smaller", "line equally"],
        missingFeedback:
          "Compute the modulus squared of the momentum eigenfunction first. Say what it equals at each point and how it behaves far from the origin.",
      },
      {
        phrases: ["diverges", "infinite", "not finite", "infinity", "infinte", "blows up", "no convergence", "not converge", "not square integrable", "endless"],
        missingFeedback:
          "You have the integrand. Now say what integrating it over all of space gives you.",
      },
      {
        phrases: ["Schwartz", "test function", "wave packet", "nice function", "Gelfand", "rigged", "normalizable wave", "normalizable function", "normalisable function", "normalizable psi", "with normalizable", "against normalizable", "physical states are normalizable", "superposition", "overlap with", "<p|psi>", "against a wave", "paired with", "real particle state", "packets", "eigenvector", "normal wavefunction", "real states"],
        missingFeedback:
          "You have the divergence. Now defend the everyday use of $|p\\rangle$: say what $|p\\rangle$ was ever actually paired with in a real calculation, and why that pairing stays finite.",
      },
    ],
    incorrectFeedback:
      "Three things have to appear, and skipping any one of them leaves the paradox standing. Say what $|\\phi_p(x)|^2$ comes out to at each point $x$. Say what the integral of that over the whole line does. Then say what $|p\\rangle$ is actually ever paired against when a real calculation uses it, because that is what dissolves the apparent contradiction.",
    partialFeedback: "Good. The last piece is about practice rather than algebra: name the kind of object $|p\\rangle$ is always paired with in a real calculation, and say why that pairing stays finite even though the self-pairing does not.",
    modelAnswers: [
      "|phi_p(x)|^2 is 1 everywhere and never decays, so the integral over all x is infinite and <p|p> diverges. That does not break anything earlier, because |p> was only ever paired against a normalizable wave packet, and that pairing is what the rigged Hilbert space makes precise.",
      "The modulus squared is a constant, so integrating it over the whole line is not finite. Every real calculation only ever hits |p> with a nice test function from the Schwartz space, so the divergence never enters any actual result.",
    ],
  },
  hints: [
    { text: "$\\phi_p(x)=e^{ipx/\\hbar}$ has $|\\phi_p(x)|^2=1$ at every $x$. Ask what that says about how it behaves far from the origin." },
    { text: "Now integrate that over the whole real line and say what comes out." },
    { text: "No real calculation ever asks for $\\langle p|p\\rangle$ on its own. It always pairs $|p\\rangle$ against a decaying profile. Name the class such profiles belong to, and check that integral instead." },
  ],
  solution: {
    steps: [
      {
        description: "$\\phi_p(x)=e^{ipx/\\hbar}$ has constant magnitude 1 everywhere, so its self-overlap integral is a divergent constant integral.",
        latex: "\\begin{aligned} \\langle p|p\\rangle &= \\int_{-\\infty}^{\\infty}|\\phi_p(x)|^2dx \\\\ &= \\int_{-\\infty}^{\\infty}1\\,dx = \\infty \\end{aligned}",
      },
      {
        description:
          "Every actual use of $|p\\rangle$ in introductory quantum mechanics pairs it against a physical wave packet $\\psi\\in\\Phi$ (Schwartz-class, decaying), via $\\langle p|\\psi\\rangle=\\int\\phi_p^*(x)\\,\\psi(x)\\,dx$, which converges because $\\psi$ itself decays fast enough. The divergence shows up only in the self-pairing $\\langle p|p\\rangle$ of a single momentum eigenstate, which no calculation with a normalizable state needs (a pairing of $|p\\rangle$ with $|p'\\rangle$ gives a delta function, not a number, and that too is defined only inside the rigged-space framework).",
      },
    ],
    finalAnswer:
      "$\\langle p|p\\rangle$ diverges because $|\\phi_p|^2=1$ never decays. This does not undermine the earlier calculations, because $|p\\rangle$ was only ever paired against decaying wave packets, the pairing the Gelfand triple $\\Phi$⊂H⊂$\\Phi '$ makes precise.",
  },
  explanation: {
    correctIdea:
      "The divergence is real and unavoidable if you insist $|p\\rangle\\in H$. It threatens no calculation, because a real calculation only pairs $|p\\rangle$ against a nice test function, never against itself.",
    whyCorrect: "$|\\phi_p|^2$ equals 1 at every $x$, so the self-pairing integrates a nonzero constant over an infinite line and cannot converge. No introductory calculation is damaged by this, because $|p\\rangle$ was only ever paired against a decaying profile, and the Gelfand triple $\\Phi$ ⊂ H ⊂ $\\Phi '$ is what makes that pairing legitimate.",
    whyWrong: [
      "Claiming $|p\\rangle$ 'almost' normalizes, or has a 'very large but finite' norm, misstates the computation. The integral is infinite, not merely large, and the resolution is a different kind of object, not a rescaled vector.",
    ],
  },
};
