/**
 * "Where should I start?": four questions about what the reader knows and two
 * problems from the lessons give one recommended lesson, the reason, and one
 * other way in. Nothing here locks anything.
 */
import type { ProblemProgress } from "@/lib/problems/progress/types";
import { outcomeSince } from "./practice";

/** 0 new, 1 some, 2 comfortable. */
export type Level = 0 | 1 | 2;

export const PLACEMENT_QUESTIONS = [
  {
    id: "complex",
    ask: "Complex numbers, such as 3 + 4i",
    options: ["New to me", "I’ve seen them", "I can calculate with them"],
  },
  {
    id: "matrices",
    ask: "Vectors and matrices",
    options: ["New to me", "I’ve seen them", "I can multiply them"],
  },
  {
    id: "calculus",
    ask: "Derivatives and integrals",
    options: ["Not yet", "Some", "Comfortable"],
  },
  {
    id: "quantum",
    ask: "Qubits and quantum states",
    options: ["New to me", "I’ve read or watched things about them", "I can calculate with them"],
  },
] as const;

export type QuestionId = (typeof PLACEMENT_QUESTIONS)[number]["id"];
export type Answers = Record<QuestionId, Level>;

/** The two problems, by slug: one on complex numbers, one on the Born rule. */
export const PLACEMENT_PROBLEMS = { modulus: "modulus-of-3-minus-4i", born: "biased-qubit-p1" } as const;

/** Right, wrong, or not tried. */
export type Checks = Record<keyof typeof PLACEMENT_PROBLEMS, boolean | null>;

const COMPUTING = "quantum-computing/qubits-and-quantum-states";
const HISTORY =
  "quantum-mechanics/how-quantum-physics-began/blackbody-radiation-and-the-photoelectric-effect";
const MATHS = "quantum-mechanics/mathematical-foundations/complex-numbers-for-physics";
const PHYSICS = "quantum-mechanics/classical-to-quantum/classical-states-and-observables";
const QUBIT = `${COMPUTING}/what-is-a-qubit`;
const GATES = "quantum-computing/quantum-gates-and-circuits/tensor-products";

/** Every lesson a recommendation can name, for the page to look up titles. */
export const PLACEMENT_LESSONS = [
  QUBIT,
  `${COMPUTING}/complex-numbers-for-quantum-mechanics`,
  `${COMPUTING}/dirac-notation`,
  GATES,
  HISTORY,
  MATHS,
  PHYSICS,
] as const;

export type Recommendation = {
  lesson: (typeof PLACEMENT_LESSONS)[number];
  reason: string;
  other: { lesson: (typeof PLACEMENT_LESSONS)[number]; label: string };
};

const MATHS_FIRST = { lesson: MATHS, label: "Start with the mathematics instead" } as const;
/** Like the first qubit lesson, it needs school algebra and no more. */
const PHYSICS_FIRST = { lesson: HISTORY, label: "Start with quantum physics instead" } as const;
const QUBIT_FIRST = { lesson: QUBIT, label: "Start with one qubit instead" } as const;

/** A problem's result outranks what the reader said about the same thing. */
export function recommend(answers: Answers, checks: Checks): Recommendation {
  const born = checks.born ?? answers.quantum === 2;
  const complex = checks.modulus ?? answers.complex === 2;
  const physicsReady = complex && answers.matrices === 2 && answers.calculus === 2;

  // A reader new to qubits starts at the beginning even with the second problem
  // right: its one squaring can be worked out from the wording.
  if (!born || answers.quantum === 0) {
    if (answers.quantum === 0 && physicsReady) {
      return {
        lesson: PHYSICS,
        reason:
          "You have complex numbers, matrices and calculus. This course builds quantum mechanics up from classical physics. If eigenvalues and Hermitian operators are new to you, take Mathematical Foundations first.",
        other: QUBIT_FIRST,
      };
    }
    return {
      lesson: QUBIT,
      reason:
        checks.born === false
          ? "The second problem uses the Born rule, which turns amplitudes into probabilities. This lesson teaches it from the beginning."
          : "It needs no earlier lesson, only school algebra and trigonometry.",
      other: PHYSICS_FIRST,
    };
  }

  if (!complex) {
    return {
      lesson: `${COMPUTING}/complex-numbers-for-quantum-mechanics`,
      reason: "You can get probabilities from amplitudes. Complex numbers are the next thing to practice.",
      other: MATHS_FIRST,
    };
  }

  if (answers.quantum === 2) {
    return {
      lesson: GATES,
      reason: "You can already work with one qubit. This course puts two or more of them together.",
      other: physicsReady
        ? { lesson: PHYSICS, label: "Start with the physics instead" }
        : MATHS_FIRST,
    };
  }

  // `born` without "I can calculate" means the problem was solved.
  return {
    lesson: `${COMPUTING}/dirac-notation`,
    reason:
      "You got the Born rule problem right and complex numbers aren’t in your way. The first two lessons of Qubits & Quantum States cover those, and this is the one after them.",
    other: QUBIT_FIRST,
  };
}

/** Whether a placement problem was got right: on the first try since the page
 *  opened, or, if not answered since, at some earlier time. */
export function checkResult(progress: ProblemProgress | undefined, since: number): boolean | null {
  const outcome = outcomeSince(progress?.attempts ?? [], since);
  if (outcome === "skipped") return progress?.solved ? true : null;
  return outcome === "first";
}

/** The answers on /start, kept for the tab so that going to a lesson and back
 *  does not lose them. `since` is when the page was first opened, which decides
 *  which problem attempts count. */
export type PlacementState = { answers: Partial<Answers>; asked: boolean; since: number };

export function parsePlacement(raw: string | null): PlacementState | null {
  if (!raw) return null;
  try {
    const { answers, asked, since } = JSON.parse(raw) as PlacementState;
    if (typeof answers !== "object" || answers === null || typeof asked !== "boolean" || !Number.isFinite(since)) {
      return null;
    }
    const kept: Partial<Answers> = {};
    for (const { id } of PLACEMENT_QUESTIONS) {
      const level = answers[id];
      if (level === 0 || level === 1 || level === 2) kept[id] = level;
    }
    return { answers: kept, asked, since };
  } catch {
    return null;
  }
}
