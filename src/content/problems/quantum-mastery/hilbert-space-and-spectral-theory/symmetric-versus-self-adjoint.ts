import type { ConceptualProblem } from "@/lib/problems/types";

export const symmetricVersusSelfAdjoint: ConceptualProblem = {
  meta: {
    slug: "symmetric-versus-self-adjoint",
    title: "What Exactly Is the Gap Between Symmetric and Self-Adjoint?",
    course: "hilbert-space-and-spectral-theory",
    lesson: "quantum-mastery/hilbert-space-and-spectral-theory/hilbert-spaces-and-self-adjointness",
    difficulty: "master",
    estimatedMinutes: 6,
    problemType: "conceptual",
    tags: ["self-adjointness", "domains", "conceptual"],
    prerequisites: ["quantum-mastery/hilbert-space-and-spectral-theory/hilbert-spaces-and-self-adjointness"],
  },
  question: {
    type: "conceptual",
    prompt:
      "Explain precisely what additional condition self-adjointness requires beyond symmetry ($\\langle\\phi|A\\psi\\rangle=\\langle A\\phi|\\psi\\rangle$ on $D(A)$), and why this condition is automatically satisfied for every matrix in finite dimensions.",
    placeholder: "Symmetry only checks the boundary-term / integration-by-parts identity on D(A), while self-adjointness additionally requires...",
  },
  answer: {
    type: "conceptual",
    requiredConceptGroups: [
      {
        phrases: [
          "domains are equal",
          "domains must be equal",
          "domains coincide",
          "same domain",
          "equal domain",
          "domains match",
          "both domains",
          "domains agree",
          "the same set of vectors",
          ")=D(A)",
          "adjoint must have the same",
          "adjoint has the same",
          "must equal the domain",
          "domain must equal",
          "equality of domains",
          "equality including domains",
          "domains to be identical",
          "needs them to be identical",
          "identical domain",
          "match exactly",
          "not be defined on more vectors",
          "cant be defined on more vectors",
          "=D(A*)",
          "=D(A†)",
          "including domains",
          "no proper extension",
          "exactly D(A)",
          "allow the same",
          "not be bigger than",
          "more vectors not allowed",
        ],
        missingFeedback:
          "Symmetry is checked on the vectors $A$ itself is defined on, and nothing more. Self-adjointness compares that collection with a second one belonging to $A^{\\dagger}$. Name the standard word for such a collection, and say exactly what relation the two must have.",
      },
      {
        phrases: ["automatic","whole space", "entire space", "full space", "everywhere", "all vectors", "every vector", "all of c", "C^n", "any vector", "all of space", "both are C^n", "trivially true"],
        missingFeedback:
          "You have the extra condition. Now say why nobody ever meets it in a linear algebra course: on what set of vectors is an operator in n dimensions defined, and on what set is its adjoint?",
      },
    ],
    incorrectFeedback:
      "Symmetry and self-adjointness are checked against different things, and the answer has to say what. Symmetry asks only that $\\langle A\\psi,\\phi\\rangle = \\langle\\psi,A\\phi\\rangle$ hold for vectors $A$ is already defined on. Self-adjointness asks something further about where $A^{\\dagger}$ is defined, and 'contained in' is too weak. Then explain why the distinction never came up for matrices, where every operator is defined everywhere.",
    partialFeedback:
      "Good start. Two things still need stating exactly: that 'contained in' is too weak a relation between the two collections of vectors involved, and why linear algebra never had to notice, because there every operator is defined everywhere.",
    modelAnswers: [
      "Symmetry only checks the identity on D(A). Self-adjointness additionally requires that the domain of the adjoint is not bigger: the two domains must be equal, not merely nested. In finite dimensions every matrix is defined on the whole space and so is its adjoint, so the domains coincide automatically and the distinction never shows up.",
      "The extra condition is an equality of domains. The adjoint has its own domain, and self-adjointness demands the same set of vectors. For a matrix both are the entire space, so it holds automatically.",
    ],
  },
  hints: [
    { text: "Symmetry is a statement about the vectors $A$ is defined on, and only those. Self-adjointness compares that collection with a possibly larger one belonging to $A^{\\dagger}$." },
    { text: "Containment one way round is not enough. Say what the stronger requirement is." },
    { text: "In finite dimensions every operator is defined on every vector, and so is its adjoint, so there is no room for the two collections to differ." },
  ],
  solution: {
    steps: [
      {
        description:
          "Symmetric means $\\langle\\phi|A\\psi\\rangle = \\langle A\\phi|\\psi\\rangle$ holds for $\\phi$,$\\psi$ restricted to $D(A)$; self-adjoint additionally requires the adjoint's domain $D(A^{\\dagger})$ (the set of $\\phi$ for which some $\\chi$ satisfies that identity against every $\\psi\\in D(A)$) to equal $D(A)$ exactly, not merely contain it.",
      },
      {
        description:
          "In finite dimensions every linear operator's domain is the whole space $\\mathbb{C}^n$, and so is its adjoint's, so $D(A) = D(A^{\\dagger}) = \\mathbb{C}^n$ is forced trivially and symmetric and self-adjoint collapse into the same single condition $A = A^{\\dagger}$.",
      },
    ],
    finalAnswer:
      "Self-adjointness requires the adjoint's domain to equal $D(A)$ exactly, not merely to contain it. In finite dimensions both domains are the whole space, so the requirement holds automatically and the distinction never surfaces; on a function space it is an extra condition, and $\\hat{p}$ on a half-line is symmetric while admitting no self-adjoint extension at all.",
  },
  explanation: {
    correctIdea:
      "Symmetry is a boundary-term calculation on one domain, and self-adjointness is an equality of two domains. Only the second guarantees the physics (real spectrum, unitary time evolution) that the lesson Hermitian Operators proved for matrices.",
    whyCorrect:
      "Symmetry constrains $A$ only on the vectors it is defined for; self-adjointness additionally pins down where $A^{\\dagger}$ is defined, and containment one way round is not enough. The half-line momentum operator shows the gap is real: it is symmetric, its deficiency indices are unequal, and no choice of domain repairs it.",
    whyWrong: [
      "Saying self-adjoint 'just means $A = A^{\\dagger}$' without addressing domains restates the finite-dimensional shortcut without explaining why it stops being sufficient on a function space.",
    ],
  },
};
