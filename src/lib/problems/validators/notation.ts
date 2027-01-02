/**
 * One spelling for symbolic writing.
 *
 * "ρ† = ρ", "rho^dagger = rho" and "$\rho^\dagger=\rho$" are the same answer,
 * and so are "⟨ψ|H|ψ⟩" and "<psi|H|psi>". The grader runs both the submission
 * and every authored phrase through this function, once, so a phrase list only
 * ever has to spell an idea one way.
 *
 * A bare operator or constant (⊗, ħ) is left as its glyph, so that the symbol
 * alone never counts as having written "tensor product" or "hbar".
 *
 * It rewrites notation only. Words, sentence punctuation and the em dash (a
 * clause break to the grader) pass through untouched.
 */

const GREEK: Record<string, string> = {
  α: "alpha",
  β: "beta",
  γ: "gamma",
  δ: "delta",
  ε: "epsilon",
  ϵ: "epsilon",
  ζ: "zeta",
  η: "eta",
  θ: "theta",
  κ: "kappa",
  λ: "lambda",
  μ: "mu",
  ν: "nu",
  ξ: "xi",
  π: "pi",
  ρ: "rho",
  σ: "sigma",
  τ: "tau",
  φ: "phi",
  ϕ: "phi",
  χ: "chi",
  ψ: "psi",
  ω: "omega",
};

const SUPERSCRIPTS = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const SUBSCRIPTS = "₀₁₂₃₄₅₆₇₈₉";

/** Glyph or LaTeX command on the left, the plain spelling on the right. */
const SYMBOLS: [RegExp, string][] = [
  [/(?:⟨|〈|\\langle(?![a-z]))\s*/g, "<"],
  [/\s*(?:⟩|〉|\\rangle(?![a-z]))/g, ">"],
  [/\\(vert|mid)(?![a-z])/g, "|"],
  [/−/g, "-"],
  [/≠|\\neq?(?![a-z])/g, "!="],
  [/≥|\\geq?(?![a-z])/g, ">="],
  [/≤|\\leq?(?![a-z])/g, "<="],
  [/≈|\\approx(?![a-z])/g, "~"],
  [/±|\\pm(?![a-z])/g, "+-"],
  [/×|\\times(?![a-z])/g, " x "],
  [/·|\\cdot(?![a-z])/g, " "],
  [/\\otimes(?![a-z])/g, "⊗"],
  [/ℏ|\\hbar(?![a-z])/g, "ħ"],
  [/∩|\\cap(?![a-z])/g, " intersect "],
  [/→|\\(to|rightarrow)(?![a-z])/g, " -> "],
  [/\\var(epsilon|phi)(?![a-z])/g, "\\$1"],
];

/** A spaced operator between two operands, closed up. Spaces on both sides
 *  are required, so the sign in "are +1" stays a sign, and an operand on each
 *  side, so sentence punctuation is never glued to what follows it. */
const SPACED_OPERATOR = /(?<=[a-z0-9)\]>|}ħ])[ \t]+(!=|>=|<=|[~=+*/^_|])[ \t]+(?=[a-z0-9([{<|+-])/g;

const isWordish = (c: string | undefined) => c !== undefined && /[a-z0-9α-ω\\]/.test(c);

/** A symbol's name, kept apart from any letter or digit beside it. */
const apart = (name: string, before: string | undefined, after: string | undefined) =>
  `${isWordish(before) ? " " : ""}${name}${isWordish(after) ? " " : ""}`;

/**
 * One space, or one line break (which ends a sentence), for any run of blank
 * space. The patterns that allow space before a symbol go quadratic on a long
 * run: a pasted block of 100,000 spaces took 15 s.
 */
const tidy = (text: string) => text.replace(/[^\S\n]+/g, " ").replace(/ ?\n[ \n]*/g, "\n");

export function canonicalizeNotation(text: string): string {
  // A summation sign, told apart from a lowercase sigma shouted in capitals by
  // what follows it. Before lowercasing, which would turn Σ into σ.
  let out = text.replace(/∑|Σ(?=\s*[|(\[<_])/g, " sum ").toLowerCase().replace(/\$/g, " ");

  // Subscripts typed without an underscore: "E0", "x1x2", "En", "ψ0". Of the
  // letters only n, and not in a word or a unit ("in", "ln", "mn"). "2e5" is a
  // number and "2x2" a size.
  out = out.replace(
    /(?<![a-zα-ω0-9_^\\])(?:(?:[a-zα-ορ-ω]\d)+|[b-hjkp-tv-zα-ορ-ω]n)(?![a-z0-9])/g,
    (run) => run.replace(/(.)(.)/g, "$1_$2")
  );

  // LaTeX wrappers first, so what is inside them is read like anything else.
  out = out.replace(/\\(left|right|big|bigg|hat|vec|mathrm|mathbf|mathcal|text|operatorname)(?![a-z])/g, "");
  out = tidy(out.replace(/\\[,;!:]/g, " "));
  // A fraction is kept apart from a letter or command after it: "½UU†" and
  // "\frac{1}{2}UU^\dagger" both read "1/2 uu dagger".
  const spaceAfter = (run: string, at: number, whole: string) => (/[a-z\\]/.test(whole[at + run.length] ?? "") ? " " : "");
  out = out.replace(
    /\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g,
    (run: string, top: string, bottom: string, at: number, whole: string) => `${top}/${bottom}${spaceAfter(run, at, whole)}`
  );
  out = out.replace(/½/g, (run: string, at: number, whole: string) => `1/2${spaceAfter(run, at, whole)}`);
  out = out.replace(/\\sqrt\{([^{}]*)\}/g, "sqrt($1)");

  for (const [pattern, replacement] of SYMBOLS) out = out.replace(pattern, replacement);
  out = tidy(out);

  // Every way of writing an adjoint: ρ†, rho^dagger, U^{\dagger}, rho†.
  out = out.replace(
    /\^?\{?\s*(?:†|\\dagger(?![a-z])|(?<=\^\{?)dagger)(?:\s*\})?/g,
    (run: string, at: number, whole: string) => ` dagger${isWordish(whole[at + run.length]) ? " " : ""}`
  );

  // Remaining commands are named symbols: \rho, \psi, \sum.
  out = out.replace(/\\([a-z]+)/g, (run: string, name: string, at: number, whole: string) =>
    apart(name, whole[at - 1], whole[at + run.length])
  );

  out = out.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (run) => `^${[...run].map((c) => SUPERSCRIPTS.indexOf(c)).join("")}`);
  out = out.replace(/[₀₁₂₃₄₅₆₇₈₉]+/g, (run) => `_${[...run].map((c) => SUBSCRIPTS.indexOf(c)).join("")}`);

  out = out.replace(
    /(?:√|(?<![a-z])sqrt)\s*(?:\(\s*(\d+)\s*\)|(\d+))/g,
    (_run, bracketed: string | undefined, bare: string | undefined) => `sqrt(${bracketed ?? bare})`
  );
  out = out.replace(/√/g, "sqrt");

  // Greek letters become their names, kept apart from any letter beside them.
  out = out.replace(/[α-ωϕϵ]/g, (glyph: string, at: number, whole: string) => {
    const name = GREEK[glyph];
    return name === undefined ? glyph : apart(name, whole[at - 1], whole[at + 1]);
  });

  // Braces that only group: e^{i\alpha} -> e^(i alpha).
  out = out.replace(/\{/g, "(").replace(/\}/g, ")");

  // Accents (n̄, ö). Done after "≠" is gone, which would otherwise decompose.
  out = out.normalize("NFD").replace(/[̀-ͯ]/g, "");

  out = out.replace(/[ \t]{2,}/g, " ");
  // A two-character relation is never punctuation, so one space is enough to
  // close it up (LaTeX leaves exactly that: "\\geq E_0").
  out = out.replace(/(?<=[a-z0-9)\]>|}])[ \t]+(?=!=|>=|<=)|(?<=!=|>=|<=)[ \t]+/g, "");
  out = out.replace(SPACED_OPERATOR, "$1");
  return out.trim();
}
