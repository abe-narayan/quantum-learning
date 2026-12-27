import type { NumericAnswer } from "../types";
import type { ValidationResult } from "./types";

/**
 * `rawAnswer` is parsed by an explicit decimal grammar, never `eval` and never
 * a bare `Number(...)`. A submission that isn't a plain decimal or scientific
 * literal ("1/2", "sqrt(2)", "1+1") is rejected as unparseable rather than
 * executed. `Number` alone was too generous in both directions: it accepts
 * "0x1f" (31), "0b101" (5) and "Infinity", none of which a student answering a
 * physics question means, and it rejects "−0.5" written with a real minus sign
 * (U+2212) — which is exactly what you get from copying a value off a rendered
 * page. `parseNumericSubmission` fixes both ends.
 *
 * When the submission is wrong, `answer.nearMisses` (if authored) is
 * checked next: each entry is a recognizable mistake (sign flip, forgot to
 * square, ...) with its own feedback and an optional tolerance window
 * defaulting to the answer's own. Checked only *after* the correct-answer
 * test fails, so a near miss can never shadow the real answer; first
 * matching entry wins, keeping the result deterministic.
 *
 * The boundary is inclusive, as typed in decimals: `within` allows for the
 * rounding of binary fractions. `toleranceType: "relative"` scales the window by
 * `|value|`; a relative tolerance of 1 or more would make the window reach zero
 * and the opposite sign, which `numeric.test.ts` forbids across the corpus.
 */
export function validateNumeric(answer: NumericAnswer, rawAnswer: string): ValidationResult {
  if (rawAnswer.trim() === "") {
    return { status: "incorrect", message: "Enter a number first.", unread: true };
  }

  const parsed = parseNumericSubmission(rawAnswer);
  if (parsed === null) {
    return { status: "incorrect", message: unparseableMessage(rawAnswer), unread: true };
  }

  const toleranceType = answer.toleranceType ?? "absolute";
  const allowedError = toleranceType === "relative" ? Math.abs(answer.value) * answer.tolerance : answer.tolerance;
  const error = Math.abs(parsed - answer.value);

  if (within(error, allowedError, answer.value)) {
    return { status: "correct", message: CORRECT_FALLBACK, note: exactValueNote(answer.value, parsed) };
  }

  for (const nearMiss of answer.nearMisses ?? []) {
    const nearMissTolerance = nearMiss.tolerance ?? answer.tolerance;
    const nearMissAllowedError =
      toleranceType === "relative" ? Math.abs(nearMiss.value) * nearMissTolerance : nearMissTolerance;
    if (within(Math.abs(parsed - nearMiss.value), nearMissAllowedError, nearMiss.value)) {
      return { status: "incorrect", message: nearMiss.feedback };
    }
  }

  return { status: "incorrect", message: answer.incorrectFeedback };
}

/** `error <= allowed`, with room for the rounding of binary fractions: 0.5 -
 *  0.49 is a little more than 0.01, and the page says "within 0.01 counts". */
function within(error: number, allowed: number, value: number): boolean {
  return error <= allowed * (1 + 1e-9) + 4 * Number.EPSILON * Math.abs(value);
}

/**
 * What a correct numeric answer is told when the problem has no authored
 * `explanation.correctIdea` for `validateAnswer` to use instead.
 *
 * Not "Correct.", which is what this said for the life of the corpus.
 * `Feedback` already prints "Correct" as the result heading, so the whole of
 * the success screen read:
 *
 *   Correct
 *   Correct.
 *
 * The same word twice, and nothing else — against a wrong answer that gets a
 * targeted sentence naming the specific mistake and a block of onward links.
 * Getting the problem right was strictly the poorer experience, which is the
 * wrong way round for the one moment a reader has earned something.
 *
 * Every problem in the corpus authors a `correctIdea`, so in practice this
 * string is a fallback for a data shape rather than a message readers see;
 * it still says something rather than nothing, because a fallback nobody
 * checks is exactly where "Correct." came back last time.
 */
const CORRECT_FALLBACK = "That is the value the problem asks for.";

/**
 * The exact value, when the reader's accepted answer is not already it.
 *
 * A tolerance window means "right", not "identical": a reader who computes
 * 0.92 against an answer of 0.9216 has done the physics and is one rounding
 * away from the number. Showing the exact value there is the one useful thing
 * a grader can add that no authored sentence can, because it depends on what
 * *this* reader typed. Silent when they typed it exactly, where repeating
 * their own answer back is noise.
 *
 * `toPrecision(12)` then back through `Number` for the same reason
 * `AnswerInput.formatNumberForHint` does it: an answer computed from the
 * quantum engine is a float, and printing 0.9216000000000001 to someone who
 * just got it right would be a worse message than none.
 */
function exactValueNote(value: number, parsed: number): string | undefined {
  if (parsed === value) return undefined;
  const exact = String(Number(value.toPrecision(12)));
  // Also silent when the reader's own text rounds to the same digits we would
  // print: "the exact value is 0.92" under an answer of 0.92 reads as a
  // correction that corrects nothing.
  return String(Number(parsed.toPrecision(12))) === exact ? undefined : `The exact value is ${exact}.`;
}

/**
 * Why a submission was not a number, in the student's terms.
 *
 * The grader's answer to every unparseable submission used to be the same
 * sentence: "That does not look like a number." That is true and useless. The
 * three shapes below are what students actually type into a field whose own
 * format spec says "type a plain number", and each of them is a *correct*
 * value expressed in a form the parser does not read — a unit the prompt asked
 * for ("3.35 eV"), an expression it deliberately refuses to evaluate
 * ("1/sqrt(2)"), a percentage ("50%"). Telling someone their right answer does
 * not look like a number, when the fix is to delete two characters, is the
 * numeric grader's version of marking a correct student wrong.
 *
 * A percentage or a plain fraction is shown back as the decimal to type, so
 * the example is always the reader's own number. The fixed examples use 2.75
 * because a small value such as 0.5 or 0.707 is often the answer to the
 * problem being asked, or its most common wrong one.
 *
 * Recognition only. None of these is accepted: a unit cannot be checked
 * against the one the problem meant (eV and keV differ by a thousand and read
 * the same to a parser), and evaluating an expression means running it. The
 * message says what to change.
 */
function unparseableMessage(rawAnswer: string): string {
  const trimmed = rawAnswer.trim();
  if (/^[-+−–—－]?[\d.,\s]*\d\s*%$/.test(trimmed)) {
    const percent = parseNumericSubmission(trimmed.slice(0, -1));
    const example = percent === null ? "" : `: ${trimmed} goes in as ${Number((percent / 100).toPrecision(12))}`;
    return `Enter the value itself rather than a percentage${example}.`;
  }
  if (/^[-+−–—－]?[\d.,\s]*\d\s*[^\d\s.,]+$/.test(trimmed)) {
    return "Enter the number on its own, without the unit.";
  }
  if (/[/^√½¼¾]|\bsqrt\b|\bpi\b|π/i.test(trimmed)) {
    const decimal = fractionAsDecimal(trimmed);
    const example = decimal === null ? "" : `: ${trimmed} goes in as ${decimal}`;
    return `Expressions are not evaluated here. Work the value out and enter it as a decimal${example}.`;
  }
  if (/^[-+−–—－]?\d+,\d+$/.test(trimmed)) {
    return "Use a point, not a comma: 2,75 goes in as 2.75.";
  }
  return "That does not look like a number. Enter a decimal value, for example 2.75.";
}

/** "3/4" of two plain numbers, as the decimal to type. `null` for anything else. */
function fractionAsDecimal(text: string): string | null {
  const parts = text.split("/");
  if (parts.length !== 2) return null;
  const [top, bottom] = parts.map(parseNumericSubmission);
  if (top === null || bottom === null || bottom === 0) return null;
  const full = String(Number((top / bottom).toPrecision(12)));
  return full.length <= 10 ? full : `about ${Number((top / bottom).toPrecision(6))}`;
}

/** Optional decimal, optional exponent. No hex, no octal, no `Infinity`. */
const DECIMAL_LITERAL = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/;

/** "1,234,567" or "1,234.5" — grouped thousands, never a decimal comma. */
const GROUPED_THOUSANDS = /^[+-]?\d{1,3}(?:,\d{3})+(?:\.\d+)?$/;

/**
 * The submission as a finite number, or `null` if it is not a plain decimal.
 *
 * Tolerant of what a student actually types — a typographic minus sign, spaces
 * inside the number, thousands separators — and intolerant of everything else,
 * so the set of accepted strings is a grammar rather than whatever `Number`
 * happens to do. A decimal comma ("0,5") is rejected rather than guessed at:
 * "1,5" is 1.5 to half the world and 15 to the other half, and silently
 * picking one would mark a correct answer wrong.
 */
export function parseNumericSubmission(rawAnswer: string): number | null {
  const cleaned = rawAnswer
    .trim()
    // U+2212 minus, U+2013/U+2014 dashes, and the full-width hyphen all read as
    // a minus sign to a person and as garbage to `Number`.
    .replace(/[−–—－]/g, "-")
    // Spaces (including the narrow no-break space some locales group with) and
    // underscores are digit grouping, not content.
    .replace(/[\s_]/g, "")
    // A sentence's worth of punctuation on the end is not part of the number.
    // Without this the grammar was inconsistent rather than strict: "5." parsed
    // as 5 (the decimal point may be trailing) while "0.5." did not parse at
    // all, so whether a full stop cost you the answer depended on whether the
    // answer happened to be an integer. Only a trailing run is removed, so
    // "1,234" keeps its separator and "0,5" is still refused rather than
    // guessed at.
    .replace(/[.,;!?]+$/, "");

  const withoutGrouping = GROUPED_THOUSANDS.test(cleaned) ? cleaned.replace(/,/g, "") : cleaned;
  const literal = asExponentLiteral(withoutGrouping);
  if (!DECIMAL_LITERAL.test(literal)) return null;

  const parsed = Number(literal);
  return Number.isFinite(parsed) ? parsed : null;
}

const RAISED = "⁰¹²³⁴⁵⁶⁷⁸⁹";

/** A power of ten as it is written by hand, "10^-9", "3×10⁻⁹" or "3x10^{-9}",
 *  spelled "3e-9". Anything else is returned as it came. */
function asExponentLiteral(text: string): string {
  const plain = text.replace(/⁻?[⁰¹²³⁴⁵⁶⁷⁸⁹]+$/, (run) =>
    `^${[...run].map((c) => (c === "⁻" ? "-" : RAISED.indexOf(c))).join("")}`
  );
  const power = /^([+-])?(?:(\d+(?:\.\d*)?|\.\d+)[x×*·⋅])?10\^\{?([+-]?\d+)\}?$/i.exec(plain);
  if (!power) return text;
  const [, sign = "", mantissa = "1", exponent] = power;
  return `${sign}${mantissa}e${exponent}`;
}
