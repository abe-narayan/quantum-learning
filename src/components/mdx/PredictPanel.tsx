"use client";

import { useId, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { cn } from "@/lib/utils";
import { countVisit } from "@/lib/visitCounts";

/** `end` is what closes the quoted label: a full stop unless it has its own.
 *  `spoken` is a label with math as words: Chrome leaves MathML out of a
 *  radio's accessible name. */
export type PredictOption = { label: ReactNode; value: string; spoken?: string; picture?: ReactNode; end?: string };

/**
 * The interactive half of `PredictBeforeReveal`, which typesets the strings on
 * the server and is what lessons use.
 *
 * The options are a native radio group, so the choice can change until the
 * reader asks for the answer. It is then locked until they clear it. Before
 * that, nothing on the page says which option is right, and the explanation has
 * no element.
 *
 * Pictures show only when every option has one, all in the same 3:2 frame, so
 * that no option stands out.
 */
export function PredictPanel({
  question,
  spokenQuestion,
  options,
  correctValue,
  explanation,
  after,
}: {
  question: ReactNode;
  /** The question as words, when it has math. */
  spokenQuestion?: string;
  options: PredictOption[];
  correctValue: string;
  explanation: ReactNode;
  after?: ReactNode;
}) {
  const id = useId();
  const [choice, setChoice] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const inputs = useRef<Array<HTMLInputElement | null>>([]);
  const button = useRef<HTMLButtonElement>(null);
  const chosen = options.find((option) => option.value === choice);
  const correct = options.find((option) => option.value === correctValue);
  const quoted = (option: PredictOption) => (
    <>
      “
      {option.spoken ? (
        <>
          <span aria-hidden="true">{option.label}</span>
          <span className="sr-only">{option.spoken}</span>
        </>
      ) : (
        option.label
      )}
      {option.end ?? "."}”
    </>
  );
  // The words replace the math in the name, or the question's own text is it.
  const named = spokenQuestion
    ? { "aria-label": spokenQuestion }
    : { "aria-labelledby": `${id}question` };
  const pictures = options.every((option) => option.picture);

  /** The one button reveals the answer, and afterwards clears it. */
  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!revealed) {
      if (!chosen) return;
      // Enter on a radio submits too, and the radios are about to be disabled.
      button.current?.focus();
      flushSync(() => setRevealed(true));
      // On its own page, the answer opens below a button held at the foot of the screen.
      if (after) button.current?.scrollIntoView();
      countVisit("Made a guess");
      return;
    }
    // The radios must be enabled again before one of them can take focus.
    flushSync(() => {
      setChoice(null);
      setRevealed(false);
    });
    inputs.current[options.findIndex((option) => option.value === choice)]?.focus();
  }

  // Radios handle the arrow keys natively, but not Home and End.
  function handleKeyDown(event: KeyboardEvent) {
    if (event.key !== "Home" && event.key !== "End") return;
    event.preventDefault();
    const index = event.key === "Home" ? 0 : options.length - 1;
    setChoice(options[index].value);
    inputs.current[index]?.focus();
  }

  return (
    <form
      {...named}
      onSubmit={handleSubmit}
      autoComplete="off"
      className="not-prose panel @container my-8 px-(--panel-pad) pt-8 pb-9 font-sans text-t2 leading-[1.4] wrap-break-word max-[700px]:pt-6 max-[700px]:pb-7"
    >
      <p id={`${id}question`} className="max-w-measure text-balance text-t4 font-medium leading-tight">
        {question}
      </p>
      <p className="mt-1.5 text-ink-2">Guess before you look.</p>

      <div
        role="radiogroup"
        {...named}
        // The "Top" button keeps off these.
        data-keep-clear=""
        className={
          pictures
            ? cn(
                "mt-6 grid grid-cols-[repeat(2,minmax(0,16.25rem))] gap-x-4 gap-y-6",
                options.length === 3 && "@min-[520px]:grid-cols-3",
                options.length >= 4 && "@min-[34rem]:grid-cols-4 @min-[45rem]:gap-x-6",
              )
            : "mt-5 max-w-measure border-t border-rule"
        }
      >
        {options.map((option, index) => (
          <label
            key={option.value}
            className={cn(
              after ? "scroll-mb-24" : null,
              "scroll-mt-24 has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-ink",
              pictures ? "flex flex-col" : "flex min-h-14 items-start gap-3 border-b border-rule py-4",
              !revealed && "cursor-pointer hover:underline",
            )}
          >
            {pictures ? (
              <span
                aria-hidden="true"
                className="mb-3.5 block aspect-3/2 border-[1.75px] border-fig-ink *:block *:size-full"
              >
                {option.picture}
              </span>
            ) : null}
            {/* In a row the radio and the words are the label's own children. */}
            <span className={pictures ? "flex items-start gap-3" : "contents"}>
              <input
                ref={(element) => {
                  inputs.current[index] = element;
                }}
                type="radio"
                name={id}
                value={option.value}
                aria-label={option.spoken}
                checked={choice === option.value}
                disabled={revealed}
                onChange={() => {
                  const first = choice === null;
                  // The button appears with the first choice, on a phone
                  // sometimes below the screen.
                  flushSync(() => setChoice(option.value));
                  if (first && window.matchMedia("(max-width: 700px)").matches) {
                    button.current?.scrollIntoView({ block: "nearest" });
                  }
                }}
                onKeyDown={handleKeyDown}
                // Chrome counts what is under the sticky header as in view, so
                // a keyboard user's option is scrolled clear of it. Not on a
                // click: taking focus must never move the page under a finger.
                onFocus={(event) => {
                  if (event.target.matches(":focus-visible")) {
                    event.target.closest("label")?.scrollIntoView({ block: "nearest" });
                  }
                }}
                className="mt-px focus-visible:outline-none disabled:not-checked:opacity-40"
              />
              <span className="min-w-0">{option.label}</span>
            </span>
          </label>
        ))}
      </div>

      {chosen ? (
        <button
          ref={button}
          type="submit"
          data-keep-clear=""
          className={cn("mt-6 scroll-mb-4", revealed ? "btn-text" : "btn max-[700px]:w-full", after ? (revealed ? "scroll-mt-20" : "sticky bottom-4 z-10") : null)}
        >
          {revealed ? "Clear answer" : "Show answer"}
        </button>
      ) : null}

      {/* Mounted empty from the first render: a screen reader only announces
          changes inside a live region it already knows about. */}
      {/* `data-answer` is left off a print without answers. */}
      <div role="status" aria-live="polite" aria-atomic="true" data-answer="">
        {revealed && chosen ? (
          <p className="mt-4 max-w-measure border-t border-rule pt-5 font-semibold">
            You guessed {quoted(chosen)}{" "}
            {choice === correctValue ? "That is right." : correct ? <>The answer is {quoted(correct)}</> : null}
          </p>
        ) : null}
      </div>
      {/* Outside the live region, which would read its math as bare text. It is
          read below, as math. */}
      {revealed && chosen ? (
        <p data-answer="" className="mt-2 max-w-measure text-pretty font-serif text-t3 leading-[1.55]">
          {explanation}
        </p>
      ) : null}
      {revealed && after ? <div className="mt-7 border-t border-rule pt-6">{after}</div> : null}
    </form>
  );
}
