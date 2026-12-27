import { renderMathOrSource } from "@/lib/math/renderMath.mjs";
import { curlQuotes } from "@/lib/mdx/remarkCurlyQuotes.mjs";
import { feedbackWording } from "@/lib/problems/validators";
import { promptToPlain } from "@/lib/promptText";
import {
  WIDE_MATH_CHARS,
  splitMathSegments,
  typesetRuns,
  type ExplanationMath,
  type MathRuns,
  type ProblemMath,
  type SolutionMath,
} from "./mathRuns";
import { whyWrongText, type Explanation, type Problem, type Solution } from "@/lib/problems/types";

/**
 * Problem math, typeset on the server. Lessons get theirs from the MDX
 * pipeline; problems are plain strings, so they get it here, and the client
 * components are handed markup (see `mathRuns.ts`). Nothing that reaches a
 * browser may import this file.
 *
 * TeX that does not parse shows its source and never fails a page. The corpus
 * test in `lib/math` fails on it first.
 */

/** One authored string, prose with inline `$…$`, as runs. */
export function renderMathRuns(text: string): MathRuns {
  return typesetRuns(curlQuotes(text), ({ source, wide }, touching) => ({
    html: renderMathOrSource(source.slice(1, -1), touching),
    wide,
  }));
}

/** A stacked fraction. Set inline it has digits under 16 px. */
const STACKED = /\\[dt]?frac/;

/** Runs with their stacked fractions at full size, so no digit drops under
 *  16 px. For choices, hints and the solution. */
const renderFullSize = (text: string) =>
  renderMathRuns(
    text.replace(/\$([^$]+)\$/g, (run, tex: string) =>
      STACKED.test(tex) ? `$\\displaystyle ${tex.replaceAll("\\tfrac", "\\frac")}$` : run
    )
  );

export type QuestionBlock = { runs: MathRuns } | { display: string };

/**
 * A prompt as blocks: prose with its inline math, and on a line of its own any
 * formula with a stacked fraction that is an equation or too long for a
 * sentence. The punctuation after such a formula goes with it.
 */
export function renderQuestion(prompt: string): QuestionBlock[] {
  const blocks: QuestionBlock[] = [];
  const segments = splitMathSegments(prompt);
  let inline = "";
  const flush = () => {
    if (inline.trim()) blocks.push({ runs: renderMathRuns(inline.trim()) });
    inline = "";
  };

  for (let i = 0; i < segments.length; i += 1) {
    const { source, math } = segments[i];
    const tex = source.slice(1, -1);
    if (!math || !STACKED.test(tex) || !(/=|\\approx/.test(tex) || source.length > WIDE_MATH_CHARS)) {
      inline += source;
      continue;
    }
    const next = segments[i + 1];
    const after = next && !next.math ? (next.source.match(/^[.,;:?]/)?.[0] ?? "") : "";
    if (after) segments[i + 1] = { ...next, source: next.source.slice(1) };
    flush();
    blocks.push({ display: renderDisplayMath(after ? `${tex}\\text{${after}}` : tex) });
  }
  flush();
  return blocks;
}

/** A piece of a title that is math. Most are words with a bra, a ket, Greek, an
 *  index, a power, a root or a relation (Barlow has no good shapes for most of
 *  these). */
const TITLE_MATH = new RegExp(
  [
    // An equation typed with spaces around its "=".
    /(?<!\S)(?:\[[^[\]]*\]|\S+) = \S+/,
    // A bracket is never split: "[Lz, L²]", "[[n,k,d]]", "[Jx,Jy] − iJz".
    /\[{1,2}[^[\]]*\]{1,2}[^\s[]*(?: [+−] [^\s[]+)?/,
    /[^\s]*[⟨⟩⊗≤≥≠=√α-ωΑ-Ω₀-₉⁰-⁹¹²³⁻][^\s]*/,
    // "P(x)", "Rz(1.3)", "Lz".
    /(?<![A-Za-z])(?:(?:P|R[xyz])\([^()\s]*\)|[LJS][xyz](?![A-Za-z]))/,
  ]
    .map((piece) => piece.source)
    .join("|"),
  "g"
);

const count = (text: string, char: string) => text.split(char).length - 1;

function titleTex(word: string): string {
  return word
    .replace(/\|([^|⟨⟩]*)⟩/g, (_, label: string) => `|${label.replace(/[+−↑↓]/g, "{$&}")}⟩`)
    .replace(/⟩/g, "\\rangle ")
    .replace(/⟨/g, "\\langle ")
    // Names of gates and transforms are set upright. A product of one-letter
    // gates such as HZH is left italic, like its factors and the lessons.
    .replace(/\b(?![HXYZ]+\b)([A-Z]{2,}|R[xyz]|Tr)\b/g, "\\operatorname{$1}")
    .replace(/(?<![A-Za-z\\])(sin|cos|tan|exp|log|ln)(?![A-Za-z])/g, "\\$1 ")
    .replace(/([LJS])([xyz])(?![A-Za-z])/g, "$1_$2")
    .replace(/√(\w+)/g, "\\sqrt{$1}")
    // K₀† is typed on one line; in math the dagger is raised.
    .replace(/†/g, "^{\\dagger}")
    .replace(/μs/g, "\\,\\mu\\mathrm{s}");
}

/**
 * A plain-string title with curly quotes and its math typeset. The plain string
 * stays for `<title>` and search.
 */
export function renderTitle(title: string): MathRuns {
  return renderMathRuns(
    curlQuotes(title).replace(TITLE_MATH, (word) => {
      // Punctuation, a possessive or a sentence's own bracket stays outside.
      const match = /^(\(*)(.*?)((?:['’]s)?[,;:.?!]*)$/.exec(word) as RegExpExecArray;
      const lead = match[1];
      let core = match[2];
      let tail = match[3];
      while (core.endsWith(")") && count(core, ")") > count(core, "(")) {
        core = core.slice(0, -1);
        tail = `)${tail}`;
      }
      // The hyphen of "π-Pulse" is not a minus sign.
      const hyphen = core.search(/-[A-Za-z]{3}/);
      if (hyphen > 0) {
        tail = core.slice(hyphen) + tail;
        core = core.slice(0, hyphen);
      }
      // "Target=4" is words, and half a bracket is not an equation.
      if (core.includes("=") && (/[A-Za-z]{4,} ?=/.test(core) || count(core, "(") !== count(core, ")"))) {
        return word;
      }
      return `${lead}$${titleTex(core)}$${tail}`;
    })
  );
}

/** A solution step's display equation, without the box around it. */
export function renderDisplayMath(tex: string): string {
  return renderMathOrSource(tex, { display: true });
}

function renderExplanationMath(explanation: Explanation): ExplanationMath {
  return {
    correctIdea: renderFullSize(explanation.correctIdea),
    whyCorrect: explanation.whyCorrect ? renderFullSize(explanation.whyCorrect) : null,
    // The `optionId` survives rendering, so that the panel can head the entry
    // with that choice.
    whyWrong: (explanation.whyWrong ?? []).map((entry) => ({
      optionId: typeof entry === "string" ? null : entry.optionId,
      text: renderFullSize(whyWrongText(entry)),
    })),
  };
}

/** The solution half on its own, so a caller that has only a `Solution` (the
 *  panel's tests, notably) can build the same payload the page does. */
export function renderSolutionMath(solution: Solution, explanation?: Explanation): SolutionMath {
  return {
    steps: solution.steps.map((step) => ({
      description: renderFullSize(step.description),
      latexHtml: step.latex ? renderDisplayMath(step.latex) : null,
    })),
    finalAnswer: renderFullSize(solution.finalAnswer),
    explanation: explanation ? renderExplanationMath(explanation) : null,
  };
}

/** Does this authored string have inline math or emphasis? The rest is plain
 *  prose, which the feedback map skips. */
const HAS_MARKUP = /\$[^$]+\$|\*\*/;

/**
 * Every feedback string this problem could hand back that was **authored**.
 *
 * Deliberately mirrors the return paths of `src/lib/problems/validators/*`,
 * and deliberately covers only those: `validateNumeric`'s unparseable-input
 * messages and its exact-value `note`, `validateConceptual`'s
 * framing/predication/echo feedback and the "select an option first" guards
 * are composed at runtime and are not authored content. They carry no math,
 * and `Feedback`'s plain-text fallback is what renders them.
 *
 * Both verdicts are covered, not just the failing one: since `validateAnswer`
 * answers a correct submission with `explanation.correctIdea`, the success
 * path has an authored message too.
 *
 * `__tests__/feedbackMath.test.ts` walks the corpus and fails if an authored
 * feedback field carrying `$…$` is not reachable from here, which is what
 * stops this list from going quietly stale when the data model grows a
 * fourth answer type or a second targeted-feedback slot.
 */
function authoredFeedback(problem: Problem): string[] {
  const wrong = authoredIncorrectFeedback(problem).map((message) => feedbackWording(message, problem.answer.type));
  return [...wrong, ...authoredCorrectFeedback(problem)];
}

/**
 * The success path's authored message.
 *
 * `validateAnswer` answers a correct submission with the problem's
 * `explanation.correctIdea` rather than the word "Correct" a second time, so
 * that field is now a feedback string and has to be in this map like any
 * other. 11 of the 556 carry inline math; without this they would be answered
 * with raw LaTeX at the one moment the reader has earned a clean screen.
 *
 * A single-element list rather than an inlined string so the shape matches
 * `authoredIncorrectFeedback` and a second success-path source (a per-problem
 * `correctFeedback`, say) has somewhere obvious to go.
 */
function authoredCorrectFeedback(problem: Problem): string[] {
  const correctIdea = problem.explanation?.correctIdea?.trim();
  return correctIdea ? [correctIdea] : [];
}

function authoredIncorrectFeedback(problem: Problem): string[] {
  const answer = problem.answer;
  switch (answer.type) {
    case "multiple-choice":
      return [answer.defaultIncorrectFeedback, ...Object.values(answer.optionFeedback ?? {})];
    case "numeric":
      return [answer.incorrectFeedback, ...(answer.nearMisses ?? []).map((miss) => miss.feedback)];
    case "conceptual":
      return [
        answer.incorrectFeedback,
        ...(answer.partialFeedback ? [answer.partialFeedback] : []),
        ...answer.requiredConceptGroups.flatMap((group) =>
          Array.isArray(group) || !group.missingFeedback ? [] : [group.missingFeedback]
        ),
      ];
  }
}

/**
 * This problem's authored grading feedback, rendered, keyed by the authored
 * string — see `ProblemMath.feedback` for why the string is the key and why
 * the map is sparse.
 *
 * Exported so a caller holding only a `Problem` (this component's tests) can
 * build the same map the page does, the way `renderSolutionMath` already is.
 */
export function renderFeedbackMath(problem: Problem): Record<string, MathRuns> {
  const rendered: Record<string, MathRuns> = {};
  for (const message of authoredFeedback(problem)) {
    if (!HAS_MARKUP.test(message)) continue;
    rendered[message] = renderMathRuns(message);
  }
  return rendered;
}

/** How a screen reader says the signs of `promptToPlain`'s output, in order:
 *  bras and kets first, while their bars are still there. */
const SAID: readonly [RegExp, string][] = [
  [/⟨([^|⟨⟩]*)\|([^|⟨⟩]*)⟩/g, " bra $1 ket $2 "],
  [/\|([^|⟨⟩]*)⟩/g, " ket $1 "],
  [/⟨([^|⟨⟩]*)\|/g, " bra $1 "],
  [/⟨([^|⟨⟩]*)⟩/g, " the mean of $1 "],
  [/‖([^‖]*)‖/g, " norm of $1 "],
  [/†/g, " dagger "],
  [/\^\(?∘\)?/g, " degrees "],
  [/\^/g, " to the "],
  [/√/g, " root "],
  [/\//g, " over "],
  [/\+/g, " plus "],
  [/[−-]/g, " minus "],
  [/=/g, " equals "],
  [/⊗/g, " tensor "],
  [/·/g, " times "],
];

const RAISED = "⁰¹²³⁴⁵⁶⁷⁸⁹";

/** A run of raised signs: "Φ⁺" is "Φ plus", "x²" is "x squared", "10⁻³" is
 *  "10 to the minus 3". */
function raised(run: string): string {
  if (run === "⁺") return " plus ";
  if (run === "⁻") return " minus ";
  if (run === "²") return " squared ";
  const plain = [...run].map((c) => (c === "⁻" ? "minus " : c === "⁺" ? "plus " : RAISED.indexOf(c))).join("");
  return ` to the ${plain} `;
}

/** A string with math, as words, for an accessible name. */
export function spoken(text: string): string {
  return splitMathSegments(text)
    .map(({ source, math }) =>
      math
        ? SAID.reduce((said, [sign, word]) => said.replace(sign, word), promptToPlain(source)).replace(
            /[⁰¹²³⁴-⁹⁻⁺]+/g,
            raised
          )
        : source
    )
    .join("")
    .replace(/\*\*/g, "")
    .replace(/\s+/g, " ")
    .replace(/ ([,.;:?])/g, "$1")
    .replace(/\bthe mean the mean of\b/g, "the mean of")
    .trim();
}

/** `spoken`, for the strings that have math. The rest are named well enough by
 *  their own text. */
export function spokenMath(text: string): string | undefined {
  return splitMathSegments(text).some((segment) => segment.math) ? spoken(text) : undefined;
}

/**
 * Everything `ProblemView`'s client subtree needs to render, rendered.
 *
 * Deliberately renders the hints and the solution even though both start
 * hidden: they are the same authored strings either way, and the alternative
 * — fetching a renderer when the reader reveals one — would put a network
 * round trip inside the click that also has to move keyboard focus onto the
 * revealed content. Measured across all 547 problems, the rendered payload
 * adds ~568 bytes gzip to the average page (median 163B, max 2.8KB) against
 * the cost of a renderer in the eager client bundle of every one of them.
 *
 * Rendering the gated content up front leaks nothing that was not already in
 * the page: `ProblemView` is handed the whole `Problem` — hints, worked
 * solution, `answer` and all — as a client-component prop, so the flight
 * payload has carried the authored text the whole time. What is gated is the
 * *reveal*, in `SolutionPanel`, and that is unchanged.
 *
 * `feedback` is the same trade at a tenth of the size, and it is sparse where
 * the others are not: only 30 of the 556 problems author feedback carrying
 * math, so 526 of them get an empty object and pay nothing. Measured on the
 * 30 that do: 907 bytes gzip on average, median 721B, max 2.0KB — 49 bytes
 * averaged across the whole corpus. Rendering it on demand was never an
 * option: it is wanted in the same frame as the wrong answer that asked for
 * it, and a `Feedback` that could render math would be a `Feedback` that
 * imports a renderer.
 */
export function prerenderProblemMath(problem: Problem): ProblemMath {
  const choices = problem.question.type === "multiple-choice" ? problem.question.options : [];
  const feedback = renderFeedbackMath(problem);

  return {
    options: Object.fromEntries(choices.map((option) => [option.id, renderFullSize(option.text)])),
    spoken: Object.fromEntries(
      choices.flatMap((option) => {
        const said = spokenMath(option.text);
        return said ? [[option.id, said]] : [];
      })
    ),
    hints: problem.hints.map((hint) => renderFullSize(hint.text)),
    hintSpoken: problem.hints.map((hint) => spokenMath(hint.text) ?? null),
    solution: renderSolutionMath(problem.solution, problem.explanation),
    feedback,
    feedbackSpoken: Object.fromEntries(
      Object.keys(feedback).flatMap((message) => {
        const said = spokenMath(message);
        return said ? [[message, said]] : [];
      })
    ),
  };
}
