import type { MultipleChoiceProblem } from "@/lib/problems/types";

export const uVsRBoundaryCondition: MultipleChoiceProblem = {
  meta: {
    slug: "u-vs-r-boundary-condition",
    title: "u(0)=0 vs. R(0)=0: Which Is the Real Boundary Condition?",
    course: "the-hydrogen-atom",
    lesson: "quantum-mechanics/the-hydrogen-atom/the-radial-equation",
    difficulty: "intermediate",
    estimatedMinutes: 4,
    problemType: "multiple-choice",
    tags: ["radial-equation", "boundary-conditions"],
    prerequisites: ["quantum-mechanics/the-hydrogen-atom/the-radial-equation"],
  },
  question: {
    type: "multiple-choice",
    prompt: "The substitution $u(r)=rR(r)$ requires the boundary condition $u(0) = 0$. What does this imply about $R(0)$ for the 1s state specifically, given the radial function $R(r)=2e^{-r}$ (atomic units)?",
    options: [
      { id: "a", text: "$R(0) = 2$, finite and nonzero, which is consistent with $u(0) = r\\cdot R(0) = 0\\cdot 2 = 0$" },
      { id: "b", text: "$R(0)$ must also be exactly 0, since $u$ and $R$ can only vanish together" },
      { id: "c", text: "$R(0)$ is undefined, since recovering it from $u(0) = 0$ divides by zero" },
      { id: "d", text: "$u(0) = 0$ is inconsistent with $R(0) \\ne 0$, so the 1s radial function must be wrong" },
    ],
  },
  answer: {
    type: "multiple-choice",
    correctOptionId: "a",
    optionFeedback: {
      b: "$u(0) = 0$ constrains $u$, not $R$ directly. $R(r) = u(r)/r$ can stay finite even as the numerator and denominator both go to 0.",
      c: "A ratio that looks like 0/0 at one point can still have a definite limit. Here $u(r)/r$ is the given $R(r)$ for every $r > 0$, so evaluate that formula as $r\\to 0$.",
      d: "$u(r) = r\\cdot R(r)$ carries its own factor of $r$, which is zero at the origin. Check whether that already meets the condition before concluding that $R$ is wrong.",
    },
    defaultIncorrectFeedback: "Compute $R(0)$ directly, and separately check that $u(r) = r\\cdot R(r)$ does go to 0 as $r\\to 0$.",
  },
  hints: [
    { text: "Evaluate $R(r)=2e^{-r}$ at $r = 0$ before reasoning about the boundary condition." },
    { text: "Now substitute that value into $u(r) = r\\cdot R(r)$ at $r = 0$ and see whether the condition is in tension with it." },
    { text: "A product is zero as soon as one factor is. Ask which factor is doing the work here." },
  ],
  solution: {
    steps: [
      { description: "$R(0) = 2e^0 = 2$, a finite nonzero value." },
      { description: "$u(r) = r\\cdot R(r)$, so $u(0) = 0\\times  2 = 0$, and the boundary condition holds automatically." },
      { description: "This confirms $u(0) = 0$ constrains $u$, not $R$. $R(0)$ can be, and for 1s is, nonzero." },
    ],
    finalAnswer: "$R(0) = 2$, finite and nonzero, and $u(0) = 0\\cdot 2 = 0$ holds anyway.",
  },
  explanation: {
    correctIdea: "The boundary condition constrains u, and the factor of r in u = rR satisfies it on its own. R is free to be finite and nonzero at the origin.",
    whyCorrect: "Evaluating $R(0) = 2$ gives a nonzero $R(0)$ while $u(0) = 0$ still holds.",
    whyWrong: [
      { optionId: "b", text: "Transfers the constraint from u to R. The factor of r already makes u vanish for any finite R(0), so the condition does not require R(0) to be 0." },
      { optionId: "c", text: "Reads $R = u/r$ as an indeterminate form. Near the origin $u$ behaves like $r\\cdot R(0)$, so the ratio tends to $R(0)$, a finite number." },
      { optionId: "d", text: "Concludes the wavefunction is wrong from a tension that is not there. $R(0) \\ne 0$ and $u(0) = 0$ sit together without difficulty." },
    ],
  },
};
