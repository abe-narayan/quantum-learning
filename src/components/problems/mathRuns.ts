import { takePunctuation } from "../../lib/math/glue.mjs";

/**
 * ============================================================
 * The problem system's server to client math contract
 * ============================================================
 * Problem prose is plain TypeScript data, not MDX, so the server typesets it
 * (`renderProblemMath.ts`) and the client components inject the markup
 * (`RenderedMathText.tsx`). This module holds the shapes that cross, and no
 * renderer: a client component may import it.
 */

/** LaTeX source length (including the `$` delimiters) past which a run is
 *  treated as "can overflow a phone column". Chosen against the real corpus:
 *  it leaves the vast majority of inline symbols alone and catches the
 *  fraction/matrix/bra-ket chains that actually run wide. Owned here rather
 *  with the rest of the contract, so the server decides what the client
 *  wraps. */
export const WIDE_MATH_CHARS = 40;

/** The inline-math delimiter split, shared by every reader of problem prose.
 *  `String.prototype.split` ignores a global regex's `lastIndex`, so a single
 *  module-level regex is safe to reuse. */
const MATH_SEGMENT = /(\$[^$]+\$)/g;

/** One authored segment of a problem string, before it is typeset. */
export type MathSegment = {
  /** The authored source, `$` delimiters included when `math` is true. */
  source: string;
  math: boolean;
  /** True only for math runs long enough to need their own scroll box. */
  wide: boolean;
};

/**
 * Splits an authored string into alternating prose and inline-`$…$` segments:
 * one split for every surface, so no two can disagree about where math begins.
 */
export function splitMathSegments(text: string): MathSegment[] {
  return text
    .split(MATH_SEGMENT)
    .filter((part) => part.length > 0)
    .map((part) => {
      const math = part.length > 1 && part.startsWith("$") && part.endsWith("$");
      return { source: part, math, wide: math && part.length > WIDE_MATH_CHARS };
    });
}

/**
 * A string as runs, with the brackets and full stops that touch a formula
 * handed to `typeset`, which keeps them with it.
 */
export function typesetRuns(
  text: string,
  typeset: (segment: MathSegment, touching: { before: string; after: string }) => MathRun
): MathRuns {
  const segments = splitMathSegments(text);
  const sources = segments.map((segment) => segment.source);
  const runs = segments.map((segment, i) => {
    if (!segment.math) return null;
    const previousIsText = segments[i - 1]?.math === false;
    const nextIsText = segments[i + 1]?.math === false;
    const touching = takePunctuation(previousIsText ? sources[i - 1] : "", nextIsText ? sources[i + 1] : "");
    if (previousIsText) sources[i - 1] = touching.previous;
    if (nextIsText) sources[i + 1] = touching.next;
    return typeset(segment, touching);
  });
  return runs
    .flatMap((run, i) => run ?? emphasis(sources[i]))
    .filter((run) => "html" in run || run.text !== "");
}

/** `**word**` in prose is emphasis, the one piece of markup besides math. */
function emphasis(text: string): MathRun[] {
  return text.split(/\*\*([A-Za-z]+)\*\*/).map((part, i) => (i % 2 ? { text: part, strong: true } : { text: part }));
}

/**
 * A rendered run: either literal prose, or the MathML of one inline
 * equation. `wide` rides along on the math case because the decision that
 * produced it (`WIDE_MATH_CHARS` against the *LaTeX source* length) is not
 * recoverable from the rendered HTML.
 */
export type MathRun = { text: string; strong?: true } | { html: string; wide: boolean };

/** One authored string, rendered. */
export type MathRuns = MathRun[];

/** Narrows a run to its rendered-math case. */
export function isRenderedMath(run: MathRun): run is { html: string; wide: boolean } {
  return "html" in run;
}

/** A `WhyWrongEntry`, rendered. `optionId` is carried through so that
 *  `SolutionPanel` can head the entry with that choice. */
export type WhyWrongMath = { optionId: string | null; text: MathRuns };

/** An `Explanation`, rendered. */
export type ExplanationMath = {
  correctIdea: MathRuns;
  whyCorrect: MathRuns | null;
  whyWrong: WhyWrongMath[];
};

/** A `Solution` (plus its optional `Explanation`), rendered. `latexHtml` is
 *  a display `<math>`. */
export type SolutionMath = {
  steps: { description: MathRuns; latexHtml: string | null }[];
  finalAnswer: MathRuns;
  explanation: ExplanationMath | null;
};

/** What the course checkpoint needs typeset for one problem, its prompt
 *  included: it is a client component, so the lesson page renders this. */
export type CheckpointMath = { prompt: MathRuns; problem: ProblemMath };

/** Everything on a problem page that `ProblemView`'s client subtree renders
 *  as math, rendered. The prompt is absent on purpose: `ProblemLayout` is a
 *  Server Component and renders it directly, so it never crosses the
 *  boundary. */
export type ProblemMath = {
  /** Multiple-choice option text, keyed by option **id** — never by position,
   *  because `AnswerInput` displays options in a seeded shuffle. Empty for
   *  numeric and conceptual problems. */
  options: Record<string, MathRuns>;
  /** A choice that has math, as words, by option id. It names the radio:
   *  Chrome leaves MathML out of a label's accessible name. */
  spoken: Record<string, string>;
  /** Hint text, in authored (ladder) order. */
  hints: MathRuns[];
  /** A hint that has math, as words, in the same order; `null` for the rest.
   *  It names the hint when focus moves there. */
  hintSpoken: (string | null)[];
  solution: SolutionMath;
  /**
   * Grading feedback, keyed by the **authored string itself**, and holding
   * only the strings that actually carry a `$…$` run.
   *
   * Keyed by the string rather than by an id or an index because the string is
   * the only identity a `ValidationResult` has: it is `{ status, message }`
   * and nothing else, and `Feedback` is handed the result, not the branch of
   * the validator that produced it. Threading an id out of three validators
   * (a near miss, an option-feedback entry, a concept group's
   * `missingFeedback`) would put a synthetic key on every authored feedback
   * field in 556 content files to answer a question the text already answers.
   * The string key is also self-deduplicating: two options sharing a sentence
   * share one entry.
   *
   * Sparse on purpose. Roughly 62 of the corpus's ~2,135 authored feedback
   * strings contain math, so most problems contribute an empty object and
   * pay nothing; the rest of the corpus renders as plain text through the
   * fallback below, byte for byte as it always did.
   *
   * A lookup miss is normal and must stay renderable: `validateNumeric`'s
   * unparseable-submission messages, `validateConceptual`'s framing and
   * predication feedback, and the "select an option first" guards are all
   * composed at runtime and can never appear in a build-time map. `Feedback`
   * falls back to the plain string for those.
   */
  feedback: Record<string, MathRuns>;
  /** The same messages as words, for those with math: what the live region
   *  announces, since a screen reader may drop radicals and signs from MathML. */
  feedbackSpoken: Record<string, string>;
};
