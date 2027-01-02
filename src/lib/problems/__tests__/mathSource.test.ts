import { describe, expect, it } from "vitest";
import { splitMathSegments } from "@/components/problems/mathRuns";
import { renderMath } from "@/lib/math/renderMath.mjs";
import { getAllProblems } from "../registry";

/*
 * A reader must never see the source of an equation. Problem strings are only
 * typeset inside `$...$` (and in a solution step's `latex`); everywhere else a
 * `sum_{i=0}^{4}` or `e^{i phi Z}` is printed exactly as typed.
 */

/** How each field reaches the page. A field missing from this table fails the
 *  test, so a new one has to be classified before it can ship. Keys are object
 *  paths with array indices and option ids collapsed. */
const FIELDS: Record<string, "math" | "plain" | "tex" | "hidden"> = {
  // `$...$` is rendered (renderProblemMath.ts; ProblemLayout for the prompt).
  "question.prompt": "math",
  "question.options[].text": "math",
  "hints[].text": "math",
  "solution.steps[].description": "math",
  "solution.finalAnswer": "math",
  "explanation.correctIdea": "math",
  "explanation.whyCorrect": "math",
  "explanation.whyWrong[]": "math",
  "explanation.whyWrong[].text": "math",
  "answer.defaultIncorrectFeedback": "math",
  "answer.optionFeedback.*": "math",
  "answer.incorrectFeedback": "math",
  "answer.partialFeedback": "math",
  "answer.nearMisses[].feedback": "math",
  "answer.requiredConceptGroups[].missingFeedback": "math",
  // Printed as typed. `$...$` does not work here: use real characters.
  "meta.title": "plain",
  "meta.tags[]": "plain",
  "question.inputHint": "plain",
  "question.placeholder": "plain",
  // Bare TeX, rendered in display mode.
  "solution.steps[].latex": "tex",
  // Identifiers and grading data that are never printed.
  "meta.slug": "hidden",
  "meta.course": "hidden",
  "meta.lesson": "hidden",
  "meta.difficulty": "hidden",
  "meta.problemType": "hidden",
  figure: "hidden",
  "meta.prerequisites[]": "hidden",
  "relatedConcepts[]": "hidden",
  "question.type": "hidden",
  "question.options[].id": "hidden",
  "answer.type": "hidden",
  "answer.correctOptionId": "hidden",
  "answer.toleranceType": "hidden",
  "answer.modelAnswers[]": "hidden",
  "answer.requiredConceptGroups[][]": "hidden",
  "answer.requiredConceptGroups[].phrases[]": "hidden",
  "answer.requiredConceptGroups[].anchors.*": "hidden",
  "answer.symbolicProofs[][]": "hidden",
  "answer.asWritten[]": "hidden",
  "explanation.whyWrong[].optionId": "hidden",
};

/** What gives math source away in text that no renderer will touch. */
const SOURCE: [string, RegExp][] = [
  ["TeX command or stray backslash", /\\[A-Za-z]*/],
  ["unrendered $", /\$/],
  ["^ written out", /\^/],
  ["_ written out", /_/],
  ["* written out", /\*/],
  ["brace group around an exponent or index", /[\^_]\{/],
  ["spelled-out operator", /\b(sqrt|hbar|otimes|oplus|propto|infty|dagger|log2)\b/i],
  // No space allowed: "the amplitude sum (1/8)(...)" is English.
  ["spelled-out sum, product or integral", /\b(sum|prod|int)[_({]/],
  ["spelled-out root", /\broot \d/],
  // "the delta function" and "the Balmer-alpha line" are English.
  [
    "spelled-out Greek letter",
    /(?<![A-Za-z-])(alpha|beta|gamma|delta|epsilon|zeta|theta|kappa|lambda|mu|nu|xi|pi|rho|sigma|tau|phi|chi|psi|omega)(?![A-Za-z]|[- ](function|sequence|pulse|decay))/i,
  ],
  ["ASCII arrow or relation", /->|<-|=>|<=|>=|!=|~=|\+\/-|\+-(?!>)|<<|>>/],
  ["ASCII ket, bra or expectation value", /\|[^|\s$]{1,12}>|<[^<>|\s$]{1,12}\||<[A-Za-z0-9^]{1,8}>/],
  ["ASCII norm bars", /\|\|/],
  ["x written for a times sign", /\b\d+ ?x ?(\d+|[Nn])\b/],
  // V0, k2, T1, q4, L2. Two-letter names such as BB84 and atan2 do not match.
  ["digit written for a subscript", /(?<![A-Za-z0-9_.])[A-Za-z]\d+(?![A-Za-z0-9])/],
  ["accent spelled after a hyphen", /(?<![A-Za-z-])[A-Za-z]-(hat|bar|dot|dagger|prime)(?![A-Za-z])/],
  ["e-notation", /(?<![A-Za-z0-9])\d+(\.\d+)?e[+-]?\d+(?![A-Za-z0-9])/],
  ["full stop written for a dot product", /(?<![A-Za-z.])[a-z]\.[a-z](?![A-Za-z.])/],
];

/** Text that must read as typed, with the reason. `field` narrows an entry to
 *  one field. None of it is an equation waiting to be typeset. */
const AS_TYPED: { text: RegExp; reason: string; field?: string }[] = [
  { text: /\b(E91|B92)\b/g, reason: "protocol names" },
  {
    text: /\b[NHV]\d\d\b/g,
    reason: "vertex and edge labels of the lattice in Decoding Surface Codes, a row and a column",
  },
  { text: /^t1-t2$/g, reason: "a tag, spelled like the glossary term id", field: "meta.tags[]" },
  {
    text: /\b\d(\.\d)?e-\d\b/g,
    reason: "the input hint shows what to type into the numeric box",
    field: "question.inputHint",
  },
];

/** Spelled-out names that TeX would set as a run of italic letters. */
const BARE_IN_TEX =
  /(?<![\\A-Za-z])(alpha|beta|gamma|delta|epsilon|theta|lambda|rho|sigma|phi|psi|omega|hbar|sqrt|sum|prod|otimes|dagger|langle|rangle|exp|sin|cos|ln|log)(?![A-Za-z])/;

/** Words set upright on purpose. */
const TEX_TEXT = /\\(text|textrm|mathrm|textbf|textit|operatorname|mathsf|texttt)\*?\{[^{}]*\}/g;

function* strings(value: unknown, path: string): Generator<[string, string]> {
  if (typeof value === "string") yield [path, value];
  else if (Array.isArray(value)) for (const v of value) yield* strings(v, `${path}[]`);
  else if (value && typeof value === "object")
    for (const [k, v] of Object.entries(value)) {
      const keyed = /(optionFeedback|anchors)$/.test(path) ? "*" : k;
      yield* strings(v, path ? `${path}.${keyed}` : keyed);
    }
}

const corpus = getAllProblems().flatMap((problem) =>
  [...strings(problem, "")].map(([field, text]) => ({
    slug: problem.meta.slug,
    field,
    text,
    kind: FIELDS[field],
  }))
);

const around = (text: string, at: number) => JSON.stringify(text.slice(Math.max(0, at - 30), at + 40));

function sourceHits(prose: string, field?: string): string[] {
  const clean = AS_TYPED.filter((entry) => !entry.field || entry.field === field).reduce(
    (s, entry) => s.replace(entry.text, " "),
    // `**word**` is the emphasis the problem renderer sets in bold.
    prose.replace(/\*\*([A-Za-z]+)\*\*/g, "$1")
  );
  return SOURCE.flatMap(([name, pattern]) => {
    const match = pattern.exec(clean);
    return match ? [`${name}: ${around(clean, match.index)}`] : [];
  });
}

describe("math source in problem text", () => {
  it("reads the whole corpus and knows how every field is shown", () => {
    expect(getAllProblems().length).toBeGreaterThan(500);
    expect([...new Set(corpus.filter((s) => !s.kind).map((s) => s.field))]).toEqual([]);
  });

  it("catches the shapes that have shipped", () => {
    for (const bad of [
      "e^{i phi0 Z}",
      "sum_{i=0}^{4}",
      "there are 2^n states",
      "E = hbar omega",
      "sqrt(2)",
      "psi(x) = 0",
      "rotate by theta/2",
      "\\alpha",
      "the state |0>",
      "depth V0 = 5",
      "why [p-hat, x-hat] vanishes",
      "about 1e-9",
      "the dot product g.h",
    ])
      expect(sourceHits(bad), bad).not.toEqual([]);
    for (const fine of [
      "the Dirac delta function",
      "apply a pi pulse",
      "a Bell state",
      "BB84 and E91, e.g. atan2",
      "a top-hat wavefunction",
    ])
      expect(sourceHits(fine), fine).toEqual([]);
  });

  it("shows no TeX or ASCII math outside $...$", () => {
    const bad = corpus.flatMap(({ slug, field, text, kind }) => {
      if (kind !== "math" && kind !== "plain") return [];
      const prose =
        kind === "plain"
          ? text
          : splitMathSegments(text)
              .filter((segment) => !segment.math)
              .map((segment) => segment.source)
              .join(" ");
      return sourceHits(prose, field).map((hit) => `${slug} ${field} ${hit}`);
    });
    expect(bad, `${bad.length} hits\n${bad.join("\n")}`).toEqual([]);
  });

  it("spells symbols as TeX commands inside math, and every equation parses", () => {
    const bad = corpus.flatMap(({ slug, field, text, kind }) => {
      const sources =
        kind === "tex"
          ? [text]
          : kind === "math"
            ? splitMathSegments(text)
                .filter((segment) => segment.math)
                .map((segment) => segment.source.slice(1, -1))
            : [];
      return sources.flatMap((tex) => {
        const hits: string[] = [];
        const match = BARE_IN_TEX.exec(tex.replace(TEX_TEXT, " "));
        if (match) hits.push(`${slug} ${field} bare "${match[1]}": ${JSON.stringify(tex)}`);
        try {
          renderMath(tex, { display: kind === "tex" });
        } catch (error) {
          hits.push(`${slug} ${field} does not parse: ${(error as Error).message}`);
        }
        return hits;
      });
    });
    expect(bad, `${bad.length} hits\n${bad.join("\n")}`).toEqual([]);
  });
});
