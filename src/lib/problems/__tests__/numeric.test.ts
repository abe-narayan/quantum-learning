import { describe, expect, it } from "vitest";
import { validateAnswer } from "../validators";
import { parseExactForm, parseNumericSubmission, validateNumeric } from "../validators/numeric";
import { countsAsAttempt } from "../validators/hasContent";
import type { NumericAnswer } from "../types";
import { PROBLEMS } from "../registry.generated";

const absoluteAnswer: NumericAnswer = {
  type: "numeric",
  value: 0.5,
  tolerance: 0.01,
  incorrectFeedback: "Not quite.",
};

describe("validateNumeric — absolute tolerance", () => {
  it("accepts an exact match", () => {
    expect(validateNumeric(absoluteAnswer, "0.5").status).toBe("correct");
  });

  it("accepts a value within tolerance", () => {
    expect(validateNumeric(absoluteAnswer, "0.505").status).toBe("correct");
  });

  it("rejects a value just outside tolerance", () => {
    const result = validateNumeric(absoluteAnswer, "0.52");
    expect(result.status).toBe("incorrect");
    expect(result.message).toBe("Not quite.");
  });

  it("rejects a wildly incorrect numeric answer", () => {
    expect(validateNumeric(absoluteAnswer, "5").status).toBe("incorrect");
  });

  it("rejects an empty submission", () => {
    expect(validateNumeric(absoluteAnswer, "").status).toBe("incorrect");
  });

  it("rejects a non-numeric submission without throwing", () => {
    const result = validateNumeric(absoluteAnswer, "one half");
    expect(result.status).toBe("incorrect");
    expect(result.message).toMatch(/number/i);
  });

  it("never executes the submission as code, even if it looks like an expression", () => {
    // "1+1" is not a plain numeric literal — Number("1+1") is NaN, so this
    // must be rejected as unparseable, not evaluated to 2.
    const result = validateNumeric(absoluteAnswer, "1+1");
    expect(result.status).toBe("incorrect");
  });
});

/**
 * The three shapes an unparseable submission actually takes, and what the
 * student is told about each. All three are usually a *correct* value written
 * in a form the parser refuses: a unit the prompt itself asked for, an
 * expression past the one fraction it reads, a percentage. The old reply to all of them
 * was "That does not look like a number", which is true, useless, and reads to
 * someone who has done the physics right as being marked wrong for it.
 *
 * Recognition only; none of these is accepted. A unit cannot be checked
 * against the one the problem meant (eV and keV read the same to a parser and
 * differ by a thousand) and evaluating an expression means running it.
 */
describe("validateNumeric — telling the student what to change", () => {
  const say = (submission: string) => validateNumeric(absoluteAnswer, submission).message;

  it("names the unit when a number is followed by one", () => {
    for (const submission of ["0.5 eV", "3.35eV", "12 nm", "1.5 J", "-2 keV", "0.5m", "pi/4 rad", "1/2 eV", "2π rad"]) {
      expect(say(submission), submission).toMatch(/without the unit/i);
    }
  });

  it("names the percentage when one is given", () => {
    for (const submission of ["50%", "12.5 %"]) {
      expect(say(submission), submission).toMatch(/rather than a percentage/i);
    }
  });

  it("names the expression when one is given", () => {
    for (const submission of ["2^3", "½", "1/2pi", "1/2 pi", "1 1/2", "1/0", "1/2/3", "sqrt(1+1)", "pi^2", "1/2%", "1/2 %"]) {
      expect(say(submission), submission).toMatch(/not evaluated/i);
    }
  });

  it("falls back to the general message for text that is none of those", () => {
    for (const submission of ["one half", "dunno", "?"]) {
      expect(say(submission), submission).toMatch(/does not look like a number/i);
    }
  });

  it("shows the reader's own percentage as the decimal to type", () => {
    expect(say("92%")).toMatch(/: 92% goes in as 0\.92\.$/);
    expect(say("12.5 %")).toMatch(/goes in as 0\.125\.$/);
    for (const submission of ["2^3", "1 1/2", "1/0"]) {
      expect(say(submission), submission).not.toMatch(/goes in as/);
    }
  });

  it("does not count an answer it could not read as an attempt", () => {
    for (const submission of ["2^3", "1/0", "92%", "0.5 eV", "?", ""]) {
      expect(countsAsAttempt(submission, validateNumeric(absoluteAnswer, submission)), submission).toBe(false);
    }
    expect(countsAsAttempt("0.75", validateNumeric(absoluteAnswer, "0.75"))).toBe(true);
  });

  it("says none of this about a submission it could parse", () => {
    expect(validateNumeric(absoluteAnswer, "0.5").status).toBe("correct");
    expect(validateNumeric(absoluteAnswer, "0.5.").status).toBe("correct");
  });
});

describe("fractions and multiples of pi", () => {
  it("reads the forms a student writes", () => {
    const forms: [string, number][] = [
      ["1/2", 0.5],
      ["-3/4", -0.75],
      ["−1/2", -0.5],
      [" 2 / 3 ", 2 / 3],
      ["0.5/2", 0.25],
      ["pi", Math.PI],
      ["π", Math.PI],
      ["-π", -Math.PI],
      ["Pi/4", Math.PI / 4],
      ["π/4.", Math.PI / 4],
      ["2pi", 2 * Math.PI],
      ["3pi/2", (3 * Math.PI) / 2],
      ["3*pi/2", (3 * Math.PI) / 2],
      ["3 π / 2", (3 * Math.PI) / 2],
      ["3·π/2", (3 * Math.PI) / 2],
      ["0.25π", 0.25 * Math.PI],
      ["1/pi", 1 / Math.PI],
      ["1/(2π)", 1 / (2 * Math.PI)],
      ["(3pi)/2", (3 * Math.PI) / 2],
      ["√2", Math.SQRT2],
      ["sqrt(2)/2", Math.SQRT1_2],
      ["√2/2", Math.SQRT1_2],
      ["√(2)/2", Math.SQRT1_2],
      ["1/sqrt(2)", Math.SQRT1_2],
      ["-1/√2", -Math.SQRT1_2],
      ["2sqrt(3)", 2 * Math.sqrt(3)],
    ];
    for (const [typed, value] of forms) expect(parseExactForm(typed), typed).toBeCloseTo(value, 12);
  });

  it("refuses everything outside the grammar, and what reads two ways", () => {
    for (const typed of [
      "1/2pi",
      "1/2*pi",
      "1/2√3",
      "1 1/2",
      "1/2 3",
      "1/2/3",
      "1/0",
      "0/0",
      "1+1",
      "1/2+1/2",
      "2*3",
      "*pi",
      "pi2",
      "pipi",
      "π²",
      "pi^2",
      "2^3",
      "--1/2",
      "1/-2",
      "1/",
      "/2",
      "()",
      "1,5/2",
      "sqrt(-1)",
      "sqrt(1+1)",
      "sqrt2",
      "sqrt(2",
      "Math.PI",
      "pi()",
      "alert(1)",
      "½",
      "50%",
      "pi/4 rad",
      "",
      `1/${"9".repeat(100_000)}`,
    ]) {
      expect(parseExactForm(typed), typed.slice(0, 40)).toBeNull();
    }
  });

  it("shows the decimal that was read, right or wrong", () => {
    const quarterTurn: NumericAnswer = {
      ...absoluteAnswer,
      value: Math.PI / 4,
      nearMisses: [{ value: Math.PI / 2, feedback: "Half of that." }],
    };
    expect(validateNumeric(quarterTurn, "π/4")).toMatchObject({
      status: "correct",
      note: "π/4 was read as about 0.785398.",
    });
    expect(validateNumeric(quarterTurn, "pi/2")).toMatchObject({
      status: "incorrect",
      message: "Half of that.",
      note: "pi/2 was read as about 1.5708.",
    });
    expect(validateNumeric(quarterTurn, "1/4")).toEqual({
      status: "incorrect",
      message: "Not quite.",
      note: "1/4 was read as 0.25.",
    });
    expect(validateNumeric(absoluteAnswer, "1/2")).toMatchObject({ status: "correct", note: "1/2 was read as 0.5." });
  });

  it("asks for a decimal where the root of the whole fraction would be right", () => {
    const rootOf = (value: number) => ({ ...absoluteAnswer, value });
    for (const [typed, value] of [["√1/2", 0.7071], ["√3/4", 0.866], ["-√1/2", -0.7071], ["2√1/2", 1.4142], ["√1/2.", 0.7071]] as const) {
      const result = validateNumeric(rootOf(value), typed);
      expect(result, typed).toMatchObject({ status: "incorrect", unread: true });
      expect(result.message, typed).toContain("two ways");
    }
    // The usual reading still counts, and a wrong value is still wrong.
    expect(validateNumeric(rootOf(0.7071), "√2/2").status).toBe("correct");
    expect(validateNumeric(rootOf(0.5), "√1/2").status).toBe("correct");
    expect(validateNumeric(rootOf(0.3), "√1/2").unread).toBeUndefined();
  });

  it("still fails the inverse, the wrong sign and the wrong multiple", () => {
    for (const typed of ["2/1", "-1/2", "1/3", "pi/2", "π", "sqrt(2)/2"]) {
      expect(validateNumeric(absoluteAnswer, typed).status, typed).toBe("incorrect");
    }
  });

  it("does not misread an angle where the question wants the multiple of pi", () => {
    const problem = PROBLEMS.find((p) => p.meta.slug === "phase-for-equal-predictions")!;
    expect(validateAnswer(problem, "1/2").status).toBe("correct");
    expect(validateAnswer(problem, "π/2")).toEqual({
      status: "incorrect",
      message: "Enter only the number that multiplies π: π/2 goes in as 0.5.",
      unread: true,
    });
  });
});

describe("parseNumericSubmission — what counts as a number", () => {
  it("accepts the decimal forms a student actually types", () => {
    expect(parseNumericSubmission("0.5")).toBe(0.5);
    expect(parseNumericSubmission(".5")).toBe(0.5);
    expect(parseNumericSubmission("+2")).toBe(2);
    expect(parseNumericSubmission("-0.5")).toBe(-0.5);
    expect(parseNumericSubmission("0")).toBe(0);
    expect(parseNumericSubmission("-0")).toBe(-0);
    expect(parseNumericSubmission("  1.25  ")).toBe(1.25);
    expect(parseNumericSubmission("3.")).toBe(3);
  });

  it("accepts scientific notation in either case and either sign", () => {
    expect(parseNumericSubmission("1e-5")).toBe(1e-5);
    expect(parseNumericSubmission("1.34E-5")).toBe(1.34e-5);
    expect(parseNumericSubmission("6.626e+34")).toBe(6.626e34);
    expect(parseNumericSubmission("-2.5e3")).toBe(-2500);
  });

  it("accepts a typographic minus sign, which is what copying off the page gives you", () => {
    expect(parseNumericSubmission("−0.5")).toBe(-0.5);
    expect(parseNumericSubmission("–1")).toBe(-1);
  });

  it("treats spaces and underscores inside a number as digit grouping", () => {
    expect(parseNumericSubmission("1 000")).toBe(1000);
    expect(parseNumericSubmission("1_000_000")).toBe(1000000);
    expect(parseNumericSubmission("- 3")).toBe(-3);
  });

  it("accepts grouped thousands but never guesses at a decimal comma", () => {
    expect(parseNumericSubmission("1,234")).toBe(1234);
    expect(parseNumericSubmission("1,234,567.5")).toBe(1234567.5);
    // "1,5" is 1.5 to half the world and 15 to the other half. Rejecting it
    // asks the student to disambiguate; guessing would mark them wrong.
    expect(parseNumericSubmission("1,5")).toBeNull();
  });

  /**
   * The grammar used to be inconsistent rather than strict. `\d+(\.\d*)?`
   * allows a trailing decimal point, so "3." parsed as 3 while "0.5." did not
   * parse at all: whether ending a sentence cost you the answer depended on
   * whether the answer happened to be a whole number. A full stop after a
   * number is punctuation in every case, so it comes off in every case.
   */
  it("ignores sentence punctuation on the end of a number", () => {
    expect(parseNumericSubmission("0.5.")).toBe(0.5);
    expect(parseNumericSubmission("3.")).toBe(3);
    expect(parseNumericSubmission("42!")).toBe(42);
    expect(parseNumericSubmission("1,234.")).toBe(1234);
    expect(parseNumericSubmission("-2.5e3.")).toBe(-2500);
    // Only a trailing run, so nothing about the separator rules changes.
    expect(parseNumericSubmission("1,234")).toBe(1234);
    expect(parseNumericSubmission("1,5")).toBeNull();
    expect(parseNumericSubmission("1,5.")).toBeNull();
    expect(parseNumericSubmission(".")).toBeNull();
    expect(parseNumericSubmission("...")).toBeNull();
  });

  it("rejects everything that is not a plain decimal", () => {
    for (const input of [
      "1/2",
      "sqrt(2)",
      "1+1",
      "one half",
      "0x1f",
      "0b101",
      "0o17",
      "Infinity",
      "-Infinity",
      "NaN",
      "50%",
      "1e",
      "e5",
      "--1",
      "1.2.3",
      ".",
      "-",
      "π",
    ]) {
      expect(parseNumericSubmission(input), input).toBeNull();
    }
  });

  /**
   * The inputs above are all things a student might plausibly type. These are
   * the ones a reviewer types, and every one of them was pushed through the
   * live field on `/problems/[slug]` in headless Chrome as well as through the
   * parser here. None throws, none is executed, and none reaches the answer
   * comparison — the two that matter most are the last pair, where an overflow
   * to `Infinity` inside `Number` would otherwise sail past a finite
   * comparison and grade as a very wrong number rather than as unparseable.
   */
  it("rejects hostile input without throwing", () => {
    for (const input of [
      "５", // fullwidth digit five: `\d` is ASCII-only, and `Number` says NaN
      "٥", // Arabic-Indic digit five
      "½", // ½
      "<script>alert(1)</script>",
      "<img src=x onerror=alert(1)>",
      "{{7*7}}",
      "‮evil‬", // right-to-left override
      "e" + "́".repeat(200), // a run of combining diacritics
      " ",
      "\ud800", // a lone surrogate
      "1,23", // a group that is not a thousands group
      "1,2345",
      "0,5", // a decimal comma, refused rather than guessed at
    ]) {
      expect(() => parseNumericSubmission(input), JSON.stringify(input)).not.toThrow();
      expect(parseNumericSubmission(input), JSON.stringify(input)).toBeNull();
      const result = validateNumeric(absoluteAnswer, input);
      expect(result.status, JSON.stringify(input)).toBe("incorrect");
      expect(typeof result.message).toBe("string");
    }
  });

  it("refuses a literal that overflows to Infinity rather than grading it", () => {
    // `Number("1e400")` and `Number("9".repeat(400))` are both `Infinity`, and
    // both match the decimal grammar. Only the `Number.isFinite` guard at the
    // end of `parseNumericSubmission` stops them.
    for (const overflowing of ["1e400", "-1e400", "9".repeat(400)]) {
      expect(parseNumericSubmission(overflowing), overflowing).toBeNull();
      expect(validateNumeric(absoluteAnswer, overflowing).status).toBe("incorrect");
    }
    // The other end underflows to zero, which is a real number and is graded
    // as one — against an answer of 0.5 that is simply wrong, not unparseable.
    expect(parseNumericSubmission("1e-400")).toBe(0);
    expect(validateNumeric(absoluteAnswer, "1e-400").message).toBe(absoluteAnswer.incorrectFeedback);
  });

  it("stays fast on a submission no field should ever hold", () => {
    // A 100,000-character paste. Not a stopwatch assertion: the point is that
    // the parser is a single regex test over the string with no backtracking
    // and no per-character loop, so this returns rather than hanging the tab.
    const paste = "9".repeat(100_000);
    expect(parseNumericSubmission(paste)).toBeNull();
    expect(validateNumeric(absoluteAnswer, paste).status).toBe("incorrect");
  });

  it("never evaluates the submission", () => {
    // `Number("0x10")` is 16 and `Number("Infinity")` is Infinity; neither is
    // what a student answering a physics question means, and neither is
    // accepted.
    expect(parseNumericSubmission("0x10")).toBeNull();
    expect(validateNumeric({ ...absoluteAnswer, value: 16, tolerance: 0 }, "0x10").status).toBe("incorrect");
  });
});

describe("validateNumeric — edge cases at the boundaries", () => {
  it("rejects whitespace-only input as an empty submission, not as a zero", () => {
    for (const blank of ["", " ", "\t", "\n", "   \t\n "]) {
      const result = validateNumeric({ ...absoluteAnswer, value: 0, tolerance: 0.01 }, blank);
      expect(result.status, JSON.stringify(blank)).toBe("incorrect");
      expect(result.message, JSON.stringify(blank)).toMatch(/enter a number/i);
    }
  });

  it("grades zero and negative answers correctly", () => {
    const zero: NumericAnswer = { type: "numeric", value: 0, tolerance: 0.001, incorrectFeedback: "no" };
    expect(validateNumeric(zero, "0").status).toBe("correct");
    expect(validateNumeric(zero, "-0").status).toBe("correct");
    expect(validateNumeric(zero, "0.0005").status).toBe("correct");
    expect(validateNumeric(zero, "0.01").status).toBe("incorrect");

    const negative: NumericAnswer = { type: "numeric", value: -1, tolerance: 0.001, incorrectFeedback: "no" };
    expect(validateNumeric(negative, "-1").status).toBe("correct");
    expect(validateNumeric(negative, "1").status).toBe("incorrect");
  });

  it("treats the tolerance boundary as inclusive, with room only for rounding", () => {
    const answer: NumericAnswer = { type: "numeric", value: 1, tolerance: 0.25, incorrectFeedback: "no" };
    const edge = 1.25;
    expect(validateNumeric(answer, String(edge)).status).toBe("correct");
    // The slack absorbs binary rounding of a typed decimal and nothing a
    // reader could mean as a different number.
    const justOutside = edge + 1e-9;
    expect(justOutside).toBeGreaterThan(edge);
    expect(validateNumeric(answer, justOutside.toPrecision(20)).status).toBe("incorrect");
  });

  it("accepts a correct answer written in scientific notation", () => {
    const tiny: NumericAnswer = { type: "numeric", value: 1.34e-5, tolerance: 0.02, toleranceType: "relative", incorrectFeedback: "no" };
    expect(validateNumeric(tiny, "1.34e-5").status).toBe("correct");
    expect(validateNumeric(tiny, "0.0000134").status).toBe("correct");
    expect(validateNumeric(tiny, "1.34e-4").status).toBe("incorrect");
  });

  it("keeps a relative tolerance of zero exact rather than universal", () => {
    const exact: NumericAnswer = { type: "numeric", value: 40, tolerance: 0, incorrectFeedback: "no" };
    expect(validateNumeric(exact, "40").status).toBe("correct");
    expect(validateNumeric(exact, "40.0").status).toBe("correct");
    expect(validateNumeric(exact, "40.001").status).toBe("incorrect");
  });

  it("shows what a relative tolerance of 1 would do — hence the corpus rule below", () => {
    // Not an endorsement: this is the failure the corpus invariant forbids.
    // With `tolerance: 1` the window is |value| wide, so it reaches zero and
    // the answer "0" grades correct for an answer of 1.
    const tooWide: NumericAnswer = {
      type: "numeric",
      value: 1,
      tolerance: 1,
      toleranceType: "relative",
      incorrectFeedback: "no",
    };
    expect(validateNumeric(tooWide, "0").status).toBe("correct");
    expect(validateNumeric(tooWide, "2").status).toBe("correct");
  });
});

describe("validateNumeric — nearMisses", () => {
  const answerWithNearMisses: NumericAnswer = {
    type: "numeric",
    value: 0.5,
    tolerance: 0.01,
    incorrectFeedback: "Not quite.",
    nearMisses: [
      { value: -0.5, feedback: "Check your sign." },
      { value: 0.25, tolerance: 0.02, feedback: "That is the probability, not the amplitude squared root." },
    ],
  };

  it("surfaces the near-miss feedback instead of the generic incorrectFeedback", () => {
    const result = validateNumeric(answerWithNearMisses, "-0.5");
    expect(result.status).toBe("incorrect");
    expect(result.message).toBe("Check your sign.");
  });

  it("uses the near miss's own tolerance when given", () => {
    const inside = validateNumeric(answerWithNearMisses, "0.265");
    expect(inside.status).toBe("incorrect");
    expect(inside.message).toBe("That is the probability, not the amplitude squared root.");

    const outside = validateNumeric(answerWithNearMisses, "0.28");
    expect(outside.status).toBe("incorrect");
    expect(outside.message).toBe("Not quite.");
  });

  it("defaults a near miss's tolerance to the answer's tolerance", () => {
    // Main tolerance is 0.01, so -0.505 is inside the sign-flip window.
    expect(validateNumeric(answerWithNearMisses, "-0.505").message).toBe("Check your sign.");
    // ...and -0.52 is outside it.
    expect(validateNumeric(answerWithNearMisses, "-0.52").message).toBe("Not quite.");
  });

  it("never shadows the correct answer, even with overlapping windows", () => {
    const overlapping: NumericAnswer = {
      type: "numeric",
      value: 0.5,
      tolerance: 0.01,
      incorrectFeedback: "Not quite.",
      nearMisses: [{ value: 0.5, tolerance: 10, feedback: "Should never be shown for a correct submission." }],
    };
    expect(validateNumeric(overlapping, "0.5").status).toBe("correct");
    expect(validateNumeric(overlapping, "0.505").status).toBe("correct");
  });

  it("leaves problems without nearMisses exactly as before", () => {
    const result = validateNumeric(absoluteAnswer, "-0.5");
    expect(result.status).toBe("incorrect");
    expect(result.message).toBe("Not quite.");
  });

  it("scales near-miss windows by the near-miss value under relative tolerance", () => {
    const relative: NumericAnswer = {
      type: "numeric",
      value: 100,
      tolerance: 0.05,
      toleranceType: "relative",
      incorrectFeedback: "Not quite.",
      nearMisses: [{ value: 200, feedback: "You doubled it." }],
    };
    // 5% of 200 is 10, so 195 lands in the near-miss window.
    expect(validateNumeric(relative, "195").message).toBe("You doubled it.");
    expect(validateNumeric(relative, "185").message).toBe("Not quite.");
  });
});

describe("validateNumeric — relative tolerance", () => {
  const relativeAnswer: NumericAnswer = {
    type: "numeric",
    value: 100,
    tolerance: 0.05,
    toleranceType: "relative",
    incorrectFeedback: "Not quite.",
  };

  it("scales the allowed error by the answer's magnitude", () => {
    expect(validateNumeric(relativeAnswer, "104").status).toBe("correct");
    expect(validateNumeric(relativeAnswer, "96").status).toBe("correct");
  });

  it("rejects a value outside the scaled tolerance", () => {
    expect(validateNumeric(relativeAnswer, "110").status).toBe("incorrect");
  });
});

/**
 * Corpus-wide structural guard on authored `nearMisses`.
 *
 * A near miss is a confident diagnosis fired at a student, so an entry that
 * can never fire is dead weight and an entry that swallows another entry's
 * value delivers the *wrong* diagnosis with full confidence. Two invariants
 * catch both cases, and both are cheap to check against the real corpus:
 *
 *  1. A near miss must sit strictly outside the answer's own tolerance
 *     window. Inside it, the submission is graded "correct" before the near
 *     miss is ever consulted (see `validateNumeric`), so the feedback is
 *     unreachable — and, worse, the value it calls a mistake is being marked
 *     right. Practically this means you cannot diagnose a slip finer than the
 *     tolerance: either tighten the tolerance or drop the entry.
 *  2. Near misses are checked in order, first match wins, so an earlier
 *     entry's window must not contain a later entry's value. Note that a
 *     near miss inherits the answer's `tolerance` when it doesn't set its
 *     own, which is what makes this easy to get wrong: a window sized for an
 *     answer in the millions will happily swallow a near miss at 40.
 */

/** Digit counts written as words, so "to three decimal places" reads as 3. */
const DIGIT_WORDS: Record<string, number> = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
};
const DIGIT = "(\\d+|one|two|three|four|five|six|seven|eight|nine)";
const DECIMAL_PLACES = new RegExp(`${DIGIT}\\s+decimal\\s+places?`, "i");
const SIGNIFICANT_FIGURES = new RegExp(`${DIGIT}\\s+(?:significant\\s+figures?|sig\\s?figs?)`, "i");
const digitCount = (token: string) => DIGIT_WORDS[token.toLowerCase()] ?? Number(token);

/**
 * The roundings `hint` explicitly invites that `answer` would nonetheless
 * reject, as the strings a student would type. Empty means the stated
 * precision is enough (or that the hint states none, which the "states the
 * required precision" invariant covers instead).
 */
function roundingsTheHintInvites(answer: NumericAnswer, hint: string): string[] {
  const window =
    (answer.toleranceType ?? "absolute") === "relative" ? Math.abs(answer.value) * answer.tolerance : answer.tolerance;
  const rejected: string[] = [];

  const places = DECIMAL_PLACES.exec(hint);
  if (places) {
    const rounded = answer.value.toFixed(digitCount(places[1]));
    if (Math.abs(Number(rounded) - answer.value) > window) rejected.push(rounded);
  }

  const figures = SIGNIFICANT_FIGURES.exec(hint);
  if (figures && answer.value !== 0) {
    const rounded = String(Number(answer.value.toPrecision(digitCount(figures[1]))));
    if (Math.abs(Number(rounded) - answer.value) > window) rejected.push(rounded);
  }

  return rejected;
}

/**
 * The literals `hint` offers as examples that would grade correct. Only
 * literals following an example marker count: a range ("between 0 and 1") or a
 * statement of shape ("as +1 or -1") describes the answer rather than
 * supplying one.
 */
function leakedExampleValues(answer: NumericAnswer, hint: string): string[] {
  const EXAMPLE_MARKER = /\b(?:e\.?g\.?|for example|such as|like)\b/gi;
  const LITERAL = /[-+−]?(?:\d+(?:\.\d+)?|\.\d+)(?:[eE][-+]?\d+)?/g;

  const leaked: string[] = [];
  for (const marker of hint.matchAll(EXAMPLE_MARKER)) {
    for (const literal of hint.slice(marker.index + marker[0].length).match(LITERAL) ?? []) {
      const parsed = parseNumericSubmission(literal);
      if (parsed === null) continue;
      if (validateNumeric(answer, String(parsed)).status === "correct") leaked.push(literal);
    }
  }
  return leaked;
}

/**
 * Corpus-wide guards on the tolerance itself.
 *
 * A tolerance is the whole grading rule for a numeric problem, and each of
 * these failure modes marks *wrong answers right* rather than merely being
 * untidy:
 *
 *  - A relative tolerance of 1 or more makes the window `|value|` wide, so it
 *    reaches zero and, just past that, the opposite sign. "0" then grades
 *    correct for an answer of 1.
 *  - A tolerance of exactly zero demands an exact double, which is reasonable
 *    for a counting answer and impossible for a computed one — 0.1+0.2 is not
 *    0.3 in binary floating point.
 *  - A window that contains 0 or the sign flip accepts an answer the problem
 *    is specifically about not giving.
 *  - A required precision the student is never told about is a trap: if two
 *    decimal places is outside the window, the input hint has to say so, and
 *    it has to say so with a *number of digits*. The word "decimal" on its own
 *    tells a student what shape to type, not how far to carry the arithmetic;
 *    when it was accepted as a precision statement, 29 problems rejected the
 *    sensibly-rounded answer their own prompt invited. `kappa-calculation` is
 *    the clearest instance: the answer is sqrt(8) = 2.828427 with a tolerance
 *    of 0.001 and an input hint reading only "a decimal", so a student who
 *    submitted 2.83 was marked wrong.
 *  - A precision the hint *does* name has to be enough. "To 3 decimal places"
 *    next to a window of 1e-5 is the same trap wearing a number.
 */
describe("numeric tolerances — corpus invariants", () => {
  const allNumericProblems = PROBLEMS.filter(
    (problem): problem is Extract<typeof problem, { answer: { type: "numeric" } }> =>
      problem.answer.type === "numeric"
  );

  const windowFor = (answer: NumericAnswer, value: number) =>
    (answer.toleranceType ?? "absolute") === "relative" ? Math.abs(value) * answer.tolerance : answer.tolerance;

  it("has a corpus worth measuring", () => {
    // Every invariant below asserts an empty list, which is what an empty
    // corpus produces. A floor, not the count, which is derived and never typed.
    expect(allNumericProblems.length).toBeGreaterThanOrEqual(200);
  });

  /**
   * A relative window is `|value| * tolerance`, which is zero when the answer
   * is zero — so a "±5%" problem whose answer is 0 silently demands the exact
   * double 0 and rejects 1e-17. Nothing else in this file catches it: the
   * sign-flip and swallows-zero check below skips zero-valued answers by
   * construction, because a window around zero always contains zero.
   */
  it("never puts a relative tolerance on an answer of zero", () => {
    const impossible = allNumericProblems
      .filter((problem) => problem.answer.value === 0 && problem.answer.toleranceType === "relative")
      .map(
        (problem) =>
          `${problem.meta.slug}: a relative tolerance on the answer 0 scales to a window of 0, so only an exact 0 passes`
      );
    expect(impossible).toEqual([]);
  });

  it("never uses a relative tolerance of 1 or more", () => {
    const tooWide = allNumericProblems
      .filter((problem) => problem.answer.toleranceType === "relative" && problem.answer.tolerance >= 1)
      .map(
        (problem) =>
          `${problem.meta.slug}: relative tolerance ${problem.answer.tolerance} makes the window reach zero and the opposite sign`
      );
    expect(tooWide).toEqual([]);
  });

  it("never uses a negative tolerance", () => {
    const negative = allNumericProblems
      .filter((problem) => problem.answer.tolerance < 0)
      .map((problem) => `${problem.meta.slug}: negative tolerance ${problem.answer.tolerance} rejects everything`);
    expect(negative).toEqual([]);
  });

  it("uses a zero tolerance only for an answer that is exactly representable", () => {
    const inexact = allNumericProblems
      .filter((problem) => problem.answer.tolerance === 0 && !Number.isInteger(problem.answer.value))
      .map(
        (problem) =>
          `${problem.meta.slug}: tolerance 0 with the non-integer answer ${problem.answer.value} demands an exact double`
      );
    expect(inexact).toEqual([]);
  });

  it("never lets the correct window swallow zero or the sign flip", () => {
    const swallowed = allNumericProblems.flatMap((problem) => {
      const answer = problem.answer;
      if (answer.value === 0) return [];
      const window = windowFor(answer, answer.value);
      const problems: string[] = [];
      if (Math.abs(answer.value) <= window) {
        problems.push(`${problem.meta.slug}: answer ${answer.value} ± ${window} accepts 0`);
      }
      if (Math.abs(2 * answer.value) <= window) {
        problems.push(`${problem.meta.slug}: answer ${answer.value} ± ${window} accepts the sign flip`);
      }
      return problems;
    });
    expect(swallowed).toEqual([]);
  });

  it("states the required precision whenever two decimal places would not do", () => {
    // A precision statement has to carry a *quantity*: a digit count, a
    // rounding rule, or an explicit "integer"/"exact"/"order of magnitude".
    // Deliberately NOT here: the bare words "decimal"/"decimals" (which name
    // the format, not the precision) and "e.g. <number>" (an example of the
    // notation, not a statement of how many digits to carry). Both used to
    // count, and both let a tolerance far tighter than the prompt's own
    // rounding through.
    const statesPrecision =
      /\b(integer|whole number|places|significant|sig ?figs?|round|rounded|exact|nearest|percent|order of magnitude)\b|%/i;
    const unstated = allNumericProblems
      .filter((problem) => {
        const window = windowFor(problem.answer, problem.answer.value);
        const twoDecimals = Math.round(problem.answer.value * 100) / 100;
        const needsMorePrecision = Math.abs(twoDecimals - problem.answer.value) > window;
        return needsMorePrecision && !statesPrecision.test(problem.question.inputHint ?? "");
      })
      .map(
        (problem) =>
          `${problem.meta.slug}: answer ${problem.answer.value} needs more than two decimal places but inputHint ${JSON.stringify(problem.question.inputHint ?? "")} never says so`
      );
    expect(unstated).toEqual([]);
  });

  it("gives every numeric problem an input hint", () => {
    const missing = allNumericProblems
      .filter((problem) => !problem.question.inputHint?.trim())
      .map((problem) => `${problem.meta.slug}: no inputHint, so the expected units and format are unstated`);
    expect(missing).toEqual([]);
  });

  /**
   * The companion to the invariant above. Stating a precision fixes nothing if
   * the precision stated is still finer than the window: "to 3 decimal places"
   * against a tolerance of 1e-5 marks the student's own rounding wrong while
   * appearing to have told them what to do. Checked by literally rounding the
   * answer the way the hint instructs and re-grading it.
   */
  it("names a precision that is actually enough to grade correct", () => {
    const insufficient = allNumericProblems.flatMap((problem) =>
      roundingsTheHintInvites(problem.answer, problem.question.inputHint ?? "").map(
        (rejected) =>
          `${problem.meta.slug}: inputHint ${JSON.stringify(problem.question.inputHint ?? "")} invites ${rejected}, which is outside ${problem.answer.value} ± ${windowFor(problem.answer, problem.answer.value)}`
      )
    );
    expect(insufficient).toEqual([]);
  });

  /**
   * An input hint's worked example is there to show the notation ("e.g. 3e-9"),
   * and it is a short step from picking an example to picking *the answer*.
   * Three problems in this corpus took that step, one of them exactly:
   * `threshold-concatenation-two-levels` read "as a decimal, e.g. 0.000128"
   * beside an answer of 0.000128. A hint that hands over the answer converts
   * the problem into a reading-comprehension exercise, silently, with nothing
   * downstream noticing.
   *
   * Only literals introduced by an example marker are checked. "As a decimal
   * between 0 and 1" states a range, and "as +1 or -1" states the shape of a
   * sign; neither is an author offering a specimen answer.
   */
  it("never uses an example value that would itself grade correct", () => {
    const leaked = allNumericProblems.flatMap((problem) => {
      const hint = problem.question.inputHint ?? "";
      return leakedExampleValues(problem.answer, hint).map(
        (literal) =>
          `${problem.meta.slug}: inputHint ${JSON.stringify(hint)} offers ${literal} as an example, and ${literal} grades correct`
      );
    });
    expect(leaked).toEqual([]);
  });
});

/**
 * Both corpus invariants above are only worth their runtime if they can fail,
 * and a green corpus proves nothing about that. These exercise the two
 * predicates against the exact defects that motivated them, so a later
 * refactor that quietly declaws either one is caught here rather than by a
 * student.
 */
describe("the input-hint guards themselves", () => {
  const answerAt = (value: number, tolerance: number): NumericAnswer => ({
    type: "numeric",
    value,
    tolerance,
    incorrectFeedback: "no",
  });

  it("flags a stated precision coarser than the tolerance", () => {
    // kappa-calculation as it stood: sqrt(8) graded to ±0.001, hint "a decimal".
    // Once the hint names three places the invited rounding fits the window.
    expect(roundingsTheHintInvites(answerAt(2.828427, 0.001), "a decimal, to 2 decimal places")).toEqual(["2.83"]);
    expect(roundingsTheHintInvites(answerAt(2.828427, 0.001), "a decimal, to 3 decimal places")).toEqual([]);
    expect(roundingsTheHintInvites(answerAt(1.3418501e-5, 2.7e-7), "to 2 significant figures")).toEqual(["0.000013"]);
    expect(roundingsTheHintInvites(answerAt(1.3418501e-5, 2.7e-7), "to 3 significant figures")).toEqual([]);
  });

  it("flags an example that is the answer, and spares a range or a sign", () => {
    // threshold-concatenation-two-levels as it stood.
    expect(leakedExampleValues(answerAt(0.000128, 0.000001), "as a decimal, e.g. 0.000128")).toEqual(["0.000128"]);
    expect(leakedExampleValues(answerAt(0.000128, 0.000001), "as a decimal, to 6 decimal places")).toEqual([]);
    // An example of the notation that is nowhere near the answer is fine.
    expect(leakedExampleValues(answerAt(0.00013333, 5e-7), "as a decimal, e.g. 0.000123")).toEqual([]);
    // A range and a sign shape are statements about the answer's form, not
    // specimens of it, so neither is read as an example.
    expect(leakedExampleValues(answerAt(1, 0.01), "as a decimal between 0 and 1")).toEqual([]);
    expect(leakedExampleValues(answerAt(-1, 0.01), "as +1 or -1")).toEqual([]);
  });
});

describe("nearMisses — corpus invariants", () => {
  const numericProblems = PROBLEMS.filter(
    (problem): problem is Extract<typeof problem, { answer: { type: "numeric" } }> =>
      problem.answer.type === "numeric" && (problem.answer.nearMisses ?? []).length > 0
  );

  /** The half-width `validateNumeric` will compare against for a given value. */
  const allowedError = (answer: NumericAnswer, value: number) =>
    (answer.toleranceType ?? "absolute") === "relative" ? Math.abs(value) * answer.tolerance : answer.tolerance;

  it("every near miss lies outside the correct answer's tolerance window", () => {
    const dead = numericProblems.flatMap((problem) => {
      const answer = problem.answer;
      const window = allowedError(answer, answer.value);
      return (answer.nearMisses ?? [])
        .filter((nearMiss) => Math.abs(nearMiss.value - answer.value) <= window)
        .map((nearMiss) => `${problem.meta.slug}: near miss ${nearMiss.value} is graded correct (answer ${answer.value} ± ${window})`);
    });
    expect(dead).toEqual([]);
  });

  it("no near miss window swallows a later near miss's value", () => {
    const shadowed = numericProblems.flatMap((problem) => {
      const answer = problem.answer;
      const nearMisses = answer.nearMisses ?? [];
      return nearMisses.flatMap((earlier, i) => {
        const window = allowedError({ ...answer, tolerance: earlier.tolerance ?? answer.tolerance }, earlier.value);
        return nearMisses
          .slice(i + 1)
          .filter((later) => Math.abs(later.value - earlier.value) <= window)
          .map((later) => `${problem.meta.slug}: near miss ${earlier.value} (± ${window}) fires first and hides ${later.value}`);
      });
    });
    expect(shadowed).toEqual([]);
  });
});
