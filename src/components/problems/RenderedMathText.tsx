import { isRenderedMath, type MathRun, type MathRuns } from "./mathRuns";

/**
 * Math already typeset. `renderProblemMath.ts` produces the runs on the server;
 * these components only inject them and import nothing that reaches a
 * renderer, so a client component may use them.
 */

/**
 * An italic letter at the end of a formula leans into the space after it, and
 * Barlow's space is narrow: "H (the Hadamard" reads as one word. A formula
 * followed by a space gets a little more room.
 */
function Run({ run, next }: { run: MathRun; next?: MathRun }) {
  if (!isRenderedMath(run)) {
    return run.strong ? <strong className="font-semibold">{run.text}</strong> : <span>{run.text}</span>;
  }
  // Not when punctuation is glued on: the markup then ends in that instead.
  const open = next && "text" in next && next.text.startsWith(" ") && /<\/math>(<\/span>)?$/.test(run.html);
  return <span className={open ? "mr-[0.125em]" : undefined} dangerouslySetInnerHTML={{ __html: run.html }} />;
}

/** One `<span>` per run inside one optionally classed wrapper. */
export function RenderedMathText({ runs, className }: { runs: MathRuns; className?: string }) {
  return (
    <span className={className}>
      {runs.map((run, index) => (
        <Run key={index} run={run} next={runs[index + 1]} />
      ))}
    </span>
  );
}

/**
 * A long formula gets its own box, which scrolls if the formula cannot break to
 * fit the column, so it never widens the page. The box starts as a tab stop;
 * `ScrollStops` (lib/math) drops the stop where nothing scrolls. Short formulas
 * are left alone: a stop on every `$n$` would be worse than the overflow.
 */
export function RenderedScrollableMathText({
  runs,
  className,
}: {
  runs: MathRuns;
  className?: string;
}) {
  // Nothing wide enough to need the treatment: render exactly what every
  // other caller renders, with no extra wrapper spans.
  if (!runs.some((run) => isRenderedMath(run) && run.wide)) {
    return <RenderedMathText runs={runs} className={className} />;
  }

  return (
    <span className={className}>
      {runs.map((run: MathRun, index) =>
        isRenderedMath(run) && run.wide ? (
          <span
            key={index}
            tabIndex={0}
            // The padding holds a fraction's overhang, which would otherwise
            // make the box scroll up and down and take a tab stop.
            className="math-scroll -my-2 inline-block max-w-full overflow-x-auto overflow-y-hidden py-2 align-middle focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink focus-visible:outline-offset-2"
          >
            <Run run={run} next={runs[index + 1]} />
          </span>
        ) : (
          <Run key={index} run={run} next={runs[index + 1]} />
        )
      )}
    </span>
  );
}
