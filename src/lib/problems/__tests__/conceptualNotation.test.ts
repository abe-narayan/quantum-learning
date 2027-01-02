import { describe, expect, it } from "vitest";
import { PROBLEMS } from "../registry.generated";
import { validateAnswer } from "../validators";
import { validateConceptual } from "../validators/conceptual";
import { canonicalizeNotation } from "../validators/notation";

/**
 * Symbolic writing. A reader's keyboard decides whether they type ρ† or
 * rho^dagger; the grade must not.
 */
const SAME: Record<string, string[]> = {
  "rho dagger=rho": ["ρ† = ρ", "rho^dagger = rho", "rho† = rho", "ρ^† = ρ", "$\\rho^\\dagger = \\rho$", "$\\rho^{\\dagger}=\\rho$"],
  "<psi|h|psi>": ["⟨ψ|H|ψ⟩", "<psi|H|psi>", "<psi | H | psi>", "$\\langle\\psi|H|\\psi\\rangle$"],
  "hzh=x": ["HZH = X", "HZH=X", "$HZH=X$"],
  "u dagger u=i": ["U†U = I", "U^daggerU=I", "U^\\dagger U = I"],
  "1/sqrt(2)": ["1/√2", "1/sqrt(2)", "1/sqrt 2", "$1/\\sqrt{2}$"],
  "e_0>=x": ["E₀ ≥ x", "E_0 >= x", "$E_0 \\geq x$"],
  "e_n > e_0": ["En > E0", "E_n > E_0", "$E_n > E_0$"],
  "x_1x_2=-1": ["x1x2 = -1", "x_1x_2 = -1", "x₁x₂ = −1"],
  "k_1!=k_2": ["k1 ≠ k2", "k₁ != k₂", "k_1 != k_2", "$k_1 \\neq k_2$"],
  "|psi_0>": ["|ψ0⟩", "|ψ₀>", "|psi_0>", "$|\\psi_0\\rangle$"],
  "epsilon=x": ["ε = x", "ϵ = x", "epsilon = x", "$\\epsilon = x$", "$\\varepsilon = x$"],
  "phi=2 pi": ["φ = 2π", "ϕ = 2π", "phi = 2 pi", "$\\phi = 2\\pi$", "$\\varphi = 2\\pi$"],
  "|e^(i alpha)|=1": ["|e^{iα}|=1", "|e^(i alpha)|=1", "$|e^{i\\alpha}| = 1$"],
};

describe("canonicalizeNotation", () => {
  for (const [canonical, spellings] of Object.entries(SAME)) {
    it(`reads every spelling of ${canonical} alike`, () => {
      expect(spellings.map(canonicalizeNotation)).toEqual(spellings.map(() => canonical));
    });
  }

  it("adds no subscript to a word, a unit, a size or a number", () => {
    const plain = ["in", "an", "on", "ln 2", "5 mn", "2e5", "2x2", "h2o", "e10"];
    expect(plain.map(canonicalizeNotation)).toEqual(plain);
  });

  it("leaves sentence punctuation where it was, so clauses still break", () => {
    expect(canonicalizeNotation("a != b. ≠1 follows, and x = y.")).toBe("a!=b. !=1 follows, and x=y.");
  });

  it("keeps the sign on a signed number", () => {
    expect(canonicalizeNotation("The eigenvalues are +1 and −1.")).toBe("the eigenvalues are +1 and -1.");
  });

  it("reads a space inside a bracket as no space, glyph or command", () => {
    expect(["⟨ A⟩", "⟨A ⟩", "\\langle A \\rangle"].map(canonicalizeNotation)).toEqual(["<a>", "<a>", "<a>"]);
  });

  it("stays quick on a pasted block of blank space", () => {
    // 100,000 spaces took 15 s to rewrite and froze the tab on Submit.
    const started = performance.now();
    expect(canonicalizeNotation(`a${" ".repeat(100_000)}b`)).toBe("a b");
    expect(canonicalizeNotation(`a.${"\n ".repeat(50_000)}b`)).toBe("a.\nb");
    expect(performance.now() - started).toBeLessThan(2_000);
  }, 60_000);
});

describe("validateConceptual: one authored spelling covers the others", () => {
  const grade = (phrase: string, text: string) =>
    validateConceptual(
      { type: "conceptual", requiredConceptGroups: [[phrase]], incorrectFeedback: "no" },
      text
    ).status;

  it.each([
    ["ρ†=ρ", "we find that rho^dagger = rho here"],
    ["rho dagger", "we find that ρ† equals the original"],
    ["<psi|H|psi>", "the average energy is ⟨ψ|H|ψ⟩ throughout"],
    ["HZH=X", "conjugation gives HZH = X as claimed"],
  ])("%s matches %s", (phrase, text) => {
    expect(grade(phrase, text)).toBe("correct");
  });

  it("does not match an equation between single letters by its letters alone", () => {
    expect(grade("a=b", "a state and then b follows")).toBe("incorrect");
    expect(grade("a=b", "the case a = b is special")).toBe("correct");
  });

  it("accepts a derivation typed in ASCII", () => {
    const hzh = PROBLEMS.find((problem) => problem.meta.slug === "hzh-equals-x-derivation")!;
    expect(validateAnswer(hzh, "Apply H on both sides of HXH = Z. Then HHXHH = HZH, and HH = I, so X = HZH.").status).toBe(
      "correct"
    );
    expect(validateAnswer(hzh, "HZH = X").status).not.toBe("correct");
  });
});
