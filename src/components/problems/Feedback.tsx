import type { ReactNode, RefObject } from "react";
import { curlQuotes } from "@/lib/mdx/remarkCurlyQuotes.mjs";
import type { ValidationResult, ValidationStatus } from "@/lib/problems/validators/types";
import { RenderedScrollableMathText } from "./RenderedMathText";
import type { MathRuns } from "./mathRuns";

export const VERDICT_WORD: Record<ValidationStatus, string> = {
  correct: "Correct",
  partial: "Partly correct",
  incorrect: "Not quite",
};

/** Tick, cross, or a tick struck across its long arm. The shape carries the
 *  verdict without color. */
const VERDICT_PATH: Record<ValidationStatus, string> = {
  correct: "M3.5 15L11 22.5L24.5 5.5",
  incorrect: "M5.5 5.5L22.5 22.5M22.5 5.5L5.5 22.5",
  partial: "M3.5 15L11 22.5L24.5 5.5M13.5 10L23.5 18",
};

export function VerdictMark({ status, size = 28 }: { status: ValidationStatus; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true" className="shrink-0">
      <path d={VERDICT_PATH[status]} fill="none" stroke="currentColor" strokeWidth="3" />
    </svg>
  );
}

/**
 * What came of the last submission, under the buttons so that nothing moves
 * under the pointer.
 *
 * The `role="status"` region is always mounted and only its contents change: a
 * region inserted in the same commit that fills it is often not announced.
 * Links and buttons (`children`) sit outside it, or they would be read again
 * on every update.
 *
 * The math arrives typeset, keyed by the authored string, because no renderer
 * may reach the client. A message the validators compose themselves misses the
 * map and shows as plain text.
 */
export function Feedback({
  result,
  math,
  spoken,
  resultRef,
  submissionId,
  errorId,
  children,
}: {
  result: ValidationResult | null;
  math?: Record<string, MathRuns>;
  /** The messages with math as words, keyed the same way. */
  spoken?: Record<string, string>;
  /** For moving focus to a correct verdict, whose submit button is gone. It
   *  goes to the verdict's own line, which is named without the math. */
  resultRef?: RefObject<HTMLParagraphElement | null>;
  /** Changes on every submission, so that a repeat of the same message is a
   *  new node and is announced again. */
  submissionId?: number;
  /** Id of the line shown when nothing gradable was entered, for the field's
   *  `aria-describedby`. */
  errorId?: string;
  children?: ReactNode;
}) {
  const verdict = result && !result.unread ? result : null;
  const runs = verdict ? math?.[verdict.message] : undefined;
  const said = verdict ? spoken?.[verdict.message] : undefined;
  const word = verdict ? (verdict.heading ?? VERDICT_WORD[verdict.status]) : null;
  const panel = verdict ? (
    <div key={submissionId}>
      <p ref={resultRef} tabIndex={-1} className="flex items-center gap-3 text-t4 leading-tight font-semibold">
        {/* A phrase that was not found is not a wrong answer: no cross. */}
        {verdict.heading && verdict.status !== "correct" ? null : <VerdictMark status={verdict.status} />}
        {word}
      </p>
      <p className="mt-2.5 font-serif text-t3 leading-[1.5] text-pretty wrap-anywhere">
        {runs ? <RenderedScrollableMathText runs={runs} /> : curlQuotes(verdict.message)}
      </p>
      {verdict.note ? <p className="mt-2 font-serif text-t2 text-pretty wrap-anywhere text-ink-2">{verdict.note}</p> : null}
    </div>
  ) : null;

  return (
    <div className={verdict ? "mt-6 border-t border-rule pt-[22px]" : undefined}>
      {/* A message with math is announced as words, and the typeset panel then
          sits outside the region, so that it is not read out as bare text. */}
      <div role="status" aria-live="polite" aria-atomic="true">
        {said ? (
          <p key={submissionId} className="sr-only">
            {word}. {said} {verdict?.note}
          </p>
        ) : (
          (panel ??
          (result ? (
            <p key={submissionId} id={errorId} className="mt-5 font-medium text-pretty wrap-anywhere">
              {result.message}
            </p>
          ) : null))
        )}
      </div>
      {said ? panel : null}
      {verdict ? children : null}
    </div>
  );
}
