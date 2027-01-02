import { VERDICT_WORD, VerdictMark } from "./Feedback";
import { RenderedScrollableMathText } from "./RenderedMathText";
import type { MathRuns } from "./mathRuns";
import { seededShuffle } from "./optionOrder";
import { cn } from "@/lib/utils";
import type { ValidationStatus } from "@/lib/problems/validators/types";
import type { NumericAnswer, Problem } from "@/lib/problems/types";

/** The precision the grader applies, read from the answer so the line under the
 *  field cannot drift from `validateNumeric`. */
function precision({ value, tolerance, toleranceType }: NumericAnswer): string {
  if (tolerance === 0) {
    return `Only the exact ${Number.isInteger(value) ? "whole number" : "value"} counts.`;
  }
  // A tolerance computed from the answer has many digits, and two say it.
  const format = (n: number) => String(Number(n.toPrecision(2)));
  return toleranceType === "relative"
    ? `Within ${format(tolerance * 100)}% counts as correct.`
    : `Within ${format(tolerance)} counts as correct.`;
}

/** The format line for a typed answer, shown before anything is typed. */
function formatLine(problem: Problem): string {
  if (problem.question.type === "numeric" && problem.answer.type === "numeric") {
    const hint = problem.question.inputHint;
    const exact = precision(problem.answer);
    if (!hint) return exact;
    const sentence = `${hint.charAt(0).toUpperCase()}${hint.slice(1)}. `;
    // "As an integer. Only the exact whole number counts." said it twice.
    if (problem.answer.tolerance !== 0) return sentence + exact;
    if (/^(as )?an? (single |positive )?(integer|whole number|number)$/.test(hint)) return exact;
    return sentence + (/integer|whole number/.test(hint) ? "Only the exact number counts." : exact);
  }
  return asksForSteps(problem)
    ? "Write your steps in plain text, one per line. A program looks for key phrases, so name each step."
    : "Answer in your own words. A program looks for key phrases, so say each idea plainly.";
}

/** The label face has only the raised 1, 2 and 3, so "10⁻²⁷" in a hint breaks
 *  apart. A power of ten is set as a superscript instead. */
function raisedPowers(text: string) {
  return text.split(/(?<=10)([⁰¹²³⁴-⁹⁻]+)/).map((part, i) =>
    i % 2 ? <sup key={i}>{Array.from(part, (c) => "−0123456789"["⁻⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c)])}</sup> : part
  );
}

/** Only where the reader is told to derive or prove: the word opens a sentence
 *  or follows a comma. "... the methods prove that ..." asks for no steps. */
function asksForSteps(problem: Problem): boolean {
  return /(^|[.?!,]\s+)(derive|prove|show that)\b/i.test(problem.question.prompt);
}

/**
 * The answer field or the choices. The inputs are uncontrolled and the form is
 * read at submit, so what a reader typed before hydration is what gets graded.
 */
export function AnswerInput({
  problem,
  optionMath,
  optionSpoken,
  disabled,
  fieldRef,
  invalid,
  errorId,
  mark,
  correctId,
}: {
  problem: Problem;
  /** Choice text typeset on the server, keyed by option id. */
  optionMath: Record<string, MathRuns>;
  /** Choices with math as words, to name their radios. */
  optionSpoken: Record<string, string>;
  disabled: boolean;
  /** The text field, or the first choice shown. */
  fieldRef?: (node: HTMLInputElement | HTMLTextAreaElement | null) => void;
  /** Nothing gradable was submitted; `errorId` names the line that says so. */
  invalid?: boolean;
  errorId?: string;
  /** The choice last submitted and its verdict. */
  mark?: { optionId: string; status: ValidationStatus };
  /** Set once the solution is open, to mark the right choice. */
  correctId?: string;
}) {
  const id = `${problem.meta.slug}-answer`;
  const formatId = `${problem.meta.slug}-format`;

  if (problem.question.type === "multiple-choice") {
    // A seeded shuffle: the authored order put the answer first too often.
    const options = seededShuffle(problem.question.options, problem.meta.slug);
    return (
      <fieldset className="min-w-0">
        <legend className="sr-only">Answer options</legend>
        {options.map((option, index) => {
          const status = mark?.optionId === option.id ? mark.status : correctId === option.id ? "correct" : null;
          const verdict = status && (mark?.optionId === option.id ? VERDICT_WORD[status] : "Correct answer");
          const spoken = optionSpoken[option.id];
          return (
            <label
              key={option.id}
              className={cn(
                "grid min-h-16 grid-cols-[22px_minmax(0,1fr)_auto] items-center gap-x-[18px] border-t border-rule py-2.5 text-t3 last:border-b max-[700px]:gap-x-3.5",
                "has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-ink",
                !disabled && "cursor-pointer"
              )}
            >
              <input
                type="radio"
                ref={index === 0 ? fieldRef : undefined}
                name="answer"
                value={option.id}
                disabled={disabled}
                aria-label={spoken && (verdict ? `${spoken}, ${verdict}` : spoken)}
                className="focus-visible:outline-none"
              />
              <span className="min-w-0 py-0.5">
                <RenderedScrollableMathText runs={optionMath[option.id]} />
              </span>
              <span className="flex items-center gap-2 text-t1 font-semibold max-[700px]:col-start-2 max-[700px]:not-empty:mt-2">
                {status ? (
                  <>
                    <VerdictMark status={status} size={22} />
                    {verdict}
                  </>
                ) : null}
              </span>
            </label>
          );
        })}
      </fieldset>
    );
  }

  const shared = {
    id,
    name: "answer",
    disabled,
    "aria-describedby": invalid ? `${formatId} ${errorId}` : formatId,
    "aria-invalid": invalid || undefined,
  };
  const rows = asksForSteps(problem) ? 5 : 4;

  return (
    <div>
      <label htmlFor={id} className="block font-semibold">
        Your answer
      </label>
      {problem.question.type === "numeric" ? (
        <input
          {...shared}
          ref={fieldRef}
          type="text"
          // Not "decimal": the iOS decimal keypad has no minus key.
          inputMode="text"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          enterKeyHint="go"
          className="block w-60 max-w-full border-b-2 border-ink bg-transparent pt-3.5 pb-2 text-t4 leading-none font-medium disabled:border-rule disabled:text-ink"
        />
      ) : (
        <textarea
          {...shared}
          ref={fieldRef}
          rows={rows}
          className="mt-2.5 block field-sizing-content w-full resize-none border-b-2 border-ink bg-local text-t2 leading-8 disabled:border-rule disabled:text-ink"
          style={{
            minHeight: `calc(${rows * 2}rem + 2px)`,
            backgroundImage: "repeating-linear-gradient(to bottom, transparent 0 31px, var(--rule) 31px 32px)",
          }}
        />
      )}
      <p id={formatId} className="mt-2.5 text-t1 text-ink-2">
        {raisedPowers(formatLine(problem))}
      </p>
    </div>
  );
}
