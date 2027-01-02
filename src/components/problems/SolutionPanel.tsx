import { useEffect, useRef, type ReactNode, type RefObject } from "react";
import { MathHtml } from "@/lib/math/MathHtml";
import { RenderedScrollableMathText } from "./RenderedMathText";
import type { MathRuns, SolutionMath } from "./mathRuns";

/**
 * The worked solution. The row is always on the page, so a stuck reader knows
 * there is one, and its button appears after a first answer. Everything arrives
 * typeset, because no renderer may reach the client.
 */
export function SolutionPanel({
  math,
  optionMath,
  ideaShown = false,
  reason,
  revealed,
  attempted,
  answeredEarlier = false,
  onReveal,
  revealIntentRef,
  level = 2,
}: {
  /** Answered on an earlier day, so the row asks for an answer again. */
  answeredEarlier?: boolean;
  math: SolutionMath;
  /** Choice text by option id, to head a mistake that belongs to one choice. */
  optionMath?: Record<string, MathRuns>;
  /** The verdict above already shows `correctIdea`. */
  ideaShown?: boolean;
  /** The reader's own line, under the row head. */
  reason?: ReactNode;
  /** Heading level, as in `HintPanel`. */
  level?: 2 | 3 | 4;
  revealed: boolean;
  attempted: boolean;
  onReveal: () => void;
  /** Set by the click that opens the solution. */
  revealIntentRef?: RefObject<boolean>;
}) {
  // The button goes away when pressed, so focus moves to the steps. Only after
  // a click: a solution opened on an earlier visit arrives on the render after
  // hydration and must not scroll the page.
  const stepsRef = useRef<HTMLOListElement>(null);
  useEffect(() => {
    if (!revealed || !revealIntentRef?.current) return;
    revealIntentRef.current = false;
    stepsRef.current?.focus();
  }, [revealed, revealIntentRef]);

  const why = math.explanation
    ? [ideaShown ? null : math.explanation.correctIdea, math.explanation.whyCorrect].filter((runs) => runs !== null)
    : [];
  const mistakes = math.explanation?.whyWrong ?? [];
  const Heading = `h${level}` as const;
  const Subheading = `h${level + 1}` as "h3" | "h4" | "h5";
  const headingSize = level === 2 ? "text-t3" : "text-t2";

  return (
    <section className="border-y border-rule pt-3.5 pb-4">
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-6">
        <Heading className={`${headingSize} leading-tight font-semibold tracking-normal`}>Solution</Heading>
        {revealed ? null : attempted ? (
          <button type="button" className="btn-text" onClick={onReveal}>
            Show the solution
          </button>
        ) : (
          <span className="text-t1 text-ink-2">
            {answeredEarlier ? "Opens after you answer again." : "Opens after your first answer. A guess counts."}
          </span>
        )}
      </div>
      {reason}
      {revealed ? (
        <>
          <ol ref={stepsRef} tabIndex={-1} aria-label="Solution steps">
            {math.steps.map((step, index) => (
              <li
                key={index}
                className="mt-4 grid grid-cols-[36px_minmax(0,1fr)] items-baseline font-serif text-t3 leading-[1.55] max-[700px]:grid-cols-[28px_minmax(0,1fr)]"
              >
                <b className="font-sans text-t2">{index + 1}</b>
                <div className="min-w-0">
                  <RenderedScrollableMathText runs={step.description} />
                  {step.latexHtml ? <MathHtml display html={step.latexHtml} className="mt-1 text-t4" /> : null}
                </div>
              </li>
            ))}
          </ol>
          <div className="note">
            <p>Answer</p>
            <p>
              <RenderedScrollableMathText runs={math.finalAnswer} />
            </p>
          </div>
          {why.length > 0 ? (
            <>
              <Subheading className={`mt-8 ${headingSize} font-semibold tracking-normal`}>Why</Subheading>
              {why.map((runs, index) => (
                <p key={index} className="mt-2 font-serif text-t3 leading-[1.55] text-pretty [&+p]:mt-3.5">
                  <RenderedScrollableMathText runs={runs} />
                </p>
              ))}
            </>
          ) : null}
          {mistakes.length > 0 ? (
            <>
              <Subheading className={`mt-8 ${headingSize} font-semibold tracking-normal`}>Common mistakes</Subheading>
              {mistakes.map((entry, index) => {
                const option = entry.optionId === null ? undefined : optionMath?.[entry.optionId];
                return (
                  <div key={index} className="mt-3.5 font-serif text-t3 leading-[1.55] [&+div]:mt-6">
                    {option ? (
                      <p className="mb-2">
                        <span className="sr-only">About the choice </span>
                        <RenderedScrollableMathText runs={option} />
                      </p>
                    ) : null}
                    <p className={option ? "pl-[22px]" : undefined}>
                      <RenderedScrollableMathText runs={entry.text} />
                    </p>
                  </div>
                );
              })}
            </>
          ) : null}
        </>
      ) : null}
    </section>
  );
}
