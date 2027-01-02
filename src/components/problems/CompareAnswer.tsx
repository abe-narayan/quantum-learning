import { useEffect, useRef } from "react";
import { RenderedScrollableMathText } from "./RenderedMathText";
import type { MathRuns } from "./mathRuns";

/**
 * After a free-text answer the checker did not recognize: the model answer,
 * and then the reader's own verdict. The verdict is only offered with the
 * model answer on screen.
 */
export function CompareAnswer({
  modelAnswer,
  open,
  onOpen,
  onSame,
}: {
  modelAnswer: MathRuns;
  open: boolean;
  onOpen: () => void;
  onSame: () => void;
}) {
  // The button goes away when pressed, so focus moves to the model answer.
  const label = useRef<HTMLParagraphElement>(null);
  const wasOpen = useRef(open);
  useEffect(() => {
    if (open && !wasOpen.current) label.current?.focus();
    wasOpen.current = open;
  }, [open]);

  if (!open) {
    return (
      <button type="button" className="btn-text mt-2" onClick={onOpen}>
        Compare with a model answer
      </button>
    );
  }
  return (
    <>
      <div className="note">
        <p ref={label} tabIndex={-1}>
          Model answer
        </p>
        <p>
          <RenderedScrollableMathText runs={modelAnswer} />
        </p>
      </div>
      <button type="button" className="btn-text mt-2" onClick={onSame}>
        Mine says the same
      </button>
    </>
  );
}
