/**
 * One result for each Mastery course, and the module that proves it.
 * `linkIntegrity.test.ts` checks every course and grounding pair.
 */
export const RESULTS = [
  {
    course: "hilbert-space-and-spectral-theory",
    statement:
      "On the half line $x>0$, the momentum operator $-i\\hbar\\,d/dx$ has no self-adjoint extension, whatever boundary condition you choose.",
    grounding: "hilbert-spaces-and-self-adjointness",
  },
  {
    course: "symmetry-scattering-and-semiclassical-methods",
    statement:
      "The matrix elements $\\langle j'm'|T^k_q|jm\\rangle$ of a spherical tensor operator depend on $m$, $q$ and $m'$ only through a Clebsch-Gordan coefficient (the Wigner-Eckart theorem).",
    grounding: "clebsch-gordan-coefficients-and-the-wigner-eckart-theorem",
  },
  {
    course: "quantum-information-theory",
    statement:
      "Every pure state of two finite-dimensional systems can be written as $\\sum_k\\sqrt{\\lambda_k}\\,|u_k\\rangle|w_k\\rangle$, with orthonormal states on each side (the Schmidt decomposition).",
    grounding: "schmidt-decomposition-and-purification",
  },
  {
    course: "advanced-algorithms-and-complexity",
    statement:
      "For Hermitian $A$ and $B$, splitting $e^{-i(A+B)\\delta}$ into $e^{-iA\\delta}e^{-iB\\delta}$ costs an error of $\\delta^2\\lVert[A,B]\\rVert/2$, up to terms of order $\\delta^3$.",
    grounding: "hamiltonian-simulation-and-trotterization",
  },
  {
    course: "quantum-shannon-theory",
    statement:
      "A generalized measurement with finitely many outcomes on a finite-dimensional system is an ordinary projective measurement on a larger one (Naimark’s theorem).",
    grounding: "povms-and-generalized-measurement",
  },
];
