import { describe, expect, it } from "vitest";
import { PROBLEMS } from "../registry.generated";
import { feedbackWording, validateAnswer } from "../validators";
import { parseNumericSubmission, validateNumeric } from "../validators/numeric";
import { validateConceptual } from "../validators/conceptual";
import type { ConceptualAnswer, Problem } from "../types";

const bySlug = (slug: string) => PROBLEMS.find((p) => p.meta.slug === slug)!;

/** Every string a problem page typesets. Placeholders, input hints and titles
 *  are plain text and are not listed. */
function typeset(problem: Problem): string[] {
  const { question, answer, hints, solution, explanation } = problem;
  const out = [question.prompt, ...hints.map((h) => h.text), ...solution.steps.map((s) => s.description), solution.finalAnswer];
  if (question.type === "multiple-choice") out.push(...question.options.map((o) => o.text));
  if (explanation) {
    out.push(explanation.correctIdea, explanation.whyCorrect ?? "");
    out.push(...(explanation.whyWrong ?? []).map((w) => (typeof w === "string" ? w : w.text)));
  }
  if (answer.type === "multiple-choice") {
    out.push(answer.defaultIncorrectFeedback, ...Object.values(answer.optionFeedback ?? {}));
  } else if (answer.type === "numeric") {
    out.push(answer.incorrectFeedback, ...(answer.nearMisses ?? []).map((n) => n.feedback));
  } else {
    out.push(answer.incorrectFeedback, answer.partialFeedback ?? "");
    out.push(...answer.requiredConceptGroups.map((g) => (Array.isArray(g) ? "" : (g.missingFeedback ?? ""))));
  }
  return out;
}

describe("math in problem text", () => {
  it("is written as LaTeX, not as glyphs in the text face", () => {
    const loose = PROBLEMS.flatMap((problem) =>
      typeset(problem)
        .filter((text) => /[⟨⟩√²†Σ]/.test(text.replace(/\$\$[\s\S]*?\$\$|\$[^$]*\$/g, "")))
        .map((text) => `${problem.meta.slug}: ${text.slice(0, 80)}`)
    );
    expect(loose).toEqual([]);
  });
});

describe("a phrase match is not a grading", () => {
  const qubit = bySlug("superposition-vs-classical-uncertainty");

  it("says what was found, and leaves the argument to the reader", () => {
    const backwards = validateAnswer(
      qubit,
      "The qubit already has a definite value that is genuinely fixed, and the coin has no definite value until you measure it."
    );
    expect(backwards.heading).toBe("Key ideas found");
    expect(backwards.note).toContain("matches key phrases");
    expect(backwards.note).toContain("Compare your argument with the worked solution");
  });

  it("heads a miss by what was not found, and says the miss may be the checker's", () => {
    const miss = validateAnswer(qubit, "I am not sure about this one.");
    expect(miss.heading).toBe("Key ideas not found");
    expect(miss.note).toContain("can miss a right answer");
  });

  it("names the first idea that was not found", () => {
    const answer = {
      type: "conceptual",
      requiredConceptGroups: [
        ["the wave spreads"],
        { phrases: ["energy is conserved"], missingFeedback: "Energy." },
        { phrases: ["momentum is conserved"], missingFeedback: "Momentum." },
      ],
      incorrectFeedback: "Everything.",
    } satisfies ConceptualAnswer;
    expect(validateConceptual(answer, "We see that the wave spreads here.")).toMatchObject({
      status: "partial",
      heading: "Some key ideas not found",
      message: "Energy.",
    });
    expect(validateConceptual(answer, "I do not know.").message).toBe("Everything.");
  });

  it("never tells the reader what they wrote", () => {
    const claims = /^(?:You (?:have|named|made|set|are)\b|Your\b|['‘]|(?:Calling|Saying|Concluding|Naming)\b)/;
    const found = PROBLEMS.flatMap((problem) => {
      const { answer } = problem;
      if (answer.type !== "conceptual") return [];
      const authored = [
        answer.incorrectFeedback,
        answer.partialFeedback,
        ...answer.requiredConceptGroups.map((g) => (Array.isArray(g) ? undefined : g.missingFeedback)),
      ].filter((text): text is string => text !== undefined);
      return authored.map((text) => feedbackWording(text, "conceptual")).filter((shown) => claims.test(shown));
    });
    expect(found).toEqual([]);
  });
});

describe("proofs and sentences a reader would type", () => {
  const cases: [string, string][] = [
    ["superposition-vs-classical-uncertainty", "The coin has a value and the qubit gets it when you look."],
    ["maximally-mixed-invariance-proof", "U (I/2) U^† = ½ U I U† = ½ U U† = ½ I = I/2"],
    ["why-blank-wire-is-identity", "The blank wire needs an identity so the gate matrix has the right size."],
    ["global-phase-invariance", "P = |⟨x|e^{iα}ψ⟩|² = |e^{iα}|²|⟨x|ψ⟩|² = |⟨x|ψ⟩|²"],
    ["why-energy-is-conserved", "d⟨H⟩/dt = ⟨[H, H]⟩/iħ = 0"],
    ["global-phase-invariance", "|e^{iα}c|^2 = |e^{iα}|^2 |c|^2 = |c|^2"],
    ["global-phase-invariance", "|e^{iα}|^2 = 1, so |<x|e^{iα}ψ>|^2 = |<x|ψ>|^2"],
    ["why-energy-is-conserved", "[H,H] = 0, so d<H>/dt = 0"],
    ["why-energy-is-conserved", "d<H>/dt = <[H,H]>/(i hbar) = 0"],
  ];

  it.each(cases)("finds the key ideas in %s", (slug, typed) => {
    expect(validateAnswer(bySlug(slug), typed).status).toBe("correct");
  });
});

describe("wrong sentences that reuse the key words", () => {
  const cases: [string, string][] = [
    ["global-phase-invariance", "|e^{iα}|^2 is not 1, so the new P=|<x|ψ>|^2 is not the old one."],
    ["global-phase-invariance", "The factor |e^{iα}|^2 multiplies every term, so P=|<x|ψ>|^2 changes with α."],
    ["global-phase-invariance", "|e^{iα}c|^2 depends on α, so P=|c|^2 only when α=0."],
    ["why-energy-is-conserved", "[H,H] is not zero, so d<H>/dt=0 fails for a superposition."],
    ["why-energy-is-conserved", "d<H>/dt=0 only for eigenstates, because [H, H] is not zero otherwise."],
    ["superposition-vs-classical-uncertainty", "The coin gets a value when you look, and the qubit already has one."],
    ["superposition-vs-classical-uncertainty", "The coin only gets a value when you look, whereas the qubit already has one."],
  ];

  it.each(cases)("does not accept, for %s: %s", (slug, typed) => {
    expect(validateAnswer(bySlug(slug), typed).status).not.toBe("correct");
  });
});

describe("an answer that opens with No", () => {
  const positive = "k1 and k2 differ, so the square is positive.";
  const reflection = bySlug("why-reflection-always-positive");

  it.each(["", "No, ", "No. ", "no - ", "No – ", "No — ", "No: ", "No… ", "“No,” "])("counts what follows %j", (opening) => {
    expect(validateAnswer(reflection, opening + positive).status).toBe("correct");
  });

  it("does not read a correction after the No as a denial", () => {
    expect(validateAnswer(reflection, `No, the correct reading is that ${positive}`).status).toBe("correct");
  });

  it.each([
    "No different wavenumbers here, and no square that is positive.",
    "No k1 and k2 differ, so the square is positive.",
    "There is no case where k1 and k2 differ, and never a square.",
    "No, it is not true that k1 and k2 differ, so the square is positive.",
    "No, not different wavenumbers, and not squared.",
    "No, never different wavenumbers, so the square is zero.",
  ])("still fails %s", (typed) => {
    expect(validateAnswer(reflection, typed).status).not.toBe("correct");
  });

  it("keeps the No where the right verdict is yes", () => {
    const claim = bySlug("no-interaction-means-no-entanglement");
    const reason = "the claim holds: single-qubit gates act independently, and only a two-qubit gate entangles.";
    expect(validateAnswer(claim, `Yes, ${reason}`).status).toBe("correct");
    expect(validateAnswer(claim, `No, ${reason}`).status).not.toBe("correct");
    expect(validateAnswer(claim, `No, the correct statement is that ${reason}`).status).not.toBe("correct");
  });
});

describe("numbers as they are typed", () => {
  it("accepts both edges of every tolerance written as decimals", () => {
    const rejected = PROBLEMS.flatMap((problem) => {
      const { answer } = problem;
      if (answer.type !== "numeric") return [];
      const allowed = answer.toleranceType === "relative" ? Math.abs(answer.value) * answer.tolerance : answer.tolerance;
      const edges = allowed === 0 ? [String(answer.value)] : [-allowed, allowed].map((d) => String(Number((answer.value + d).toPrecision(14))));
      return edges
        .filter((typed) => validateNumeric(answer, typed).status !== "correct")
        .map((typed) => `${problem.meta.slug}: ${typed}`);
    });
    expect(rejected).toEqual([]);
  });

  it("reads powers of ten", () => {
    expect(parseNumericSubmission("10^-12")).toBe(1e-12);
    expect(parseNumericSubmission("3 × 10^-9")).toBe(3e-9);
    expect(parseNumericSubmission("3x10^{-9}")).toBe(3e-9);
    expect(parseNumericSubmission("3·10⁻⁹")).toBe(3e-9);
    expect(parseNumericSubmission("-10^3")).toBe(-1000);
    expect(parseNumericSubmission("210^3")).toBeNull();
    expect(parseNumericSubmission("2^3")).toBeNull();
  });

  it("names the unit, also where it carries a power", () => {
    const answer = { type: "numeric", value: 0.75, tolerance: 0.01, incorrectFeedback: "no" } as const;
    for (const typed of ["0.75hbar^2", "0.75 ħ^2", "0.75 ħ²", "3/4 ħ²", "3/4 hbar^2", "3/4ħ", "0.75 nm^-1"]) {
      expect(validateNumeric(answer, typed), typed).toMatchObject({
        unread: true,
        message: "Enter the number on its own, without the unit.",
      });
    }
    for (const typed of ["2pi^2", "2 π^2", "2e^3", "2^3"]) {
      expect(validateNumeric(answer, typed).message, typed).toContain("not evaluated");
    }
  });

  it("accepts only the exact number where the answer is a count", () => {
    const counts = PROBLEMS.flatMap(({ meta, question, answer }) =>
      question.type === "numeric" && answer.type === "numeric" && /integer|whole number of/.test(question.inputHint ?? "")
        ? [{ slug: meta.slug, answer }]
        : []
    );
    expect(counts.length).toBeGreaterThan(30);
    const loose = counts.filter(({ answer }) => answer.tolerance !== 0).map(({ slug }) => slug);
    // Neither is a count: a rough order of magnitude, and an estimate of 440.6.
    expect(loose.sort()).toEqual(["composition-law-relative-error", "distillation-rate-from-entanglement-entropy"]);
  });

  it("says how to rewrite a fraction glyph or a decimal comma", () => {
    const answer = { type: "numeric", value: 0.5, tolerance: 0.01, incorrectFeedback: "no" } as const;
    expect(validateNumeric(answer, "½").message).toContain("not evaluated");
    expect(validateNumeric(answer, "0,5").message).toContain("Use a point");
  });
});
