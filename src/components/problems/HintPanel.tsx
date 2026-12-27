import { useEffect, useRef, type RefObject } from "react";
import { RenderedScrollableMathText } from "./RenderedMathText";
import type { MathRuns } from "./mathRuns";

/** Hints one at a time, in order. They arrive typeset, because no renderer may
 *  reach the client. */
export function HintPanel({
  hints,
  spoken,
  revealedCount,
  onReveal,
  revealIntentRef,
  level = 2,
}: {
  hints: MathRuns[];
  /** Each hint that has math, as words: the name of the focused hint, which
   *  Chrome would otherwise read with the math left out. */
  spoken?: (string | null)[];
  revealedCount: number;
  onReveal: () => void;
  /** Set by the click that reveals a hint. */
  revealIntentRef?: RefObject<boolean>;
  /** Heading level: 2 on the problem's own page, lower where the problem sits
   *  inside another page. */
  level?: 2 | 3 | 4;
}) {
  const Heading = `h${level}` as const;
  // Focus goes to the new hint, so that it is read out. Only after a click:
  // stored progress also arrives as a change, on the render after hydration,
  // and must not move the page.
  const lastHintRef = useRef<HTMLLIElement>(null);
  useEffect(() => {
    if (revealedCount === 0 || !revealIntentRef?.current) return;
    revealIntentRef.current = false;
    lastHintRef.current?.focus();
  }, [revealedCount, revealIntentRef]);

  if (hints.length === 0) return null;

  return (
    <section className="border-t border-rule pt-3.5 pb-4">
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-6">
        <Heading className={`${level === 2 ? "text-t3" : "text-t2"} leading-tight font-semibold tracking-normal`}>
          Hints
        </Heading>
        {revealedCount === 0 ? (
          <button type="button" className="btn-text" onClick={onReveal}>
            {hints.length === 1 ? "Show a hint" : `Show a hint (${hints.length} in all)`}
          </button>
        ) : (
          <span className="text-t1 text-ink-2">
            {Math.min(revealedCount, hints.length)} of {hints.length}
          </span>
        )}
      </div>
      {revealedCount > 0 ? (
        <ol>
          {hints.slice(0, revealedCount).map((runs, index) => (
            <li
              key={index}
              ref={index === revealedCount - 1 ? lastHintRef : undefined}
              tabIndex={index === revealedCount - 1 ? -1 : undefined}
              aria-label={spoken?.[index] ? `${index + 1}. ${spoken[index]}` : undefined}
              className="mt-3 grid grid-cols-[36px_minmax(0,1fr)] items-baseline font-serif text-t3 leading-[1.55] text-pretty max-[700px]:grid-cols-[28px_minmax(0,1fr)]"
            >
              <b className="font-sans text-t2">{index + 1}</b>
              <RenderedScrollableMathText runs={runs} />
            </li>
          ))}
        </ol>
      ) : null}
      {revealedCount > 0 && revealedCount < hints.length ? (
        <p className="mt-2 pl-9 max-[700px]:pl-7">
          <button type="button" className="btn-text" onClick={onReveal}>
            Show the next hint
          </button>
        </p>
      ) : null}
    </section>
  );
}
