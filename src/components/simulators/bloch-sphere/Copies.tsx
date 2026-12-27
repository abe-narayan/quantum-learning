import { StateDot } from "@/components/figure/marks";
import { cn } from "@/lib/utils";

const STEP = 18;
const R = 6.5;
const SIDE = 9 * STEP + 2 * R + 2;

/** One measurement on each of 100 fresh copies, one disc per copy. */
export function Copies({
  tally,
  chanceOfZero,
  onMeasure,
  className,
}: {
  /** How many gave 0, or null before the copies are measured. */
  tally: number | null;
  chanceOfZero: number;
  onMeasure: () => void;
  className?: string;
}) {
  const expected = Math.round(100 * chanceOfZero);
  return (
    <div data-print-hide="" className={cn("text-t1 leading-snug", className)}>
      <p className="mb-3 text-t2 font-semibold">100 fresh copies</p>
      <svg
        width={SIDE}
        height={SIDE}
        viewBox={`0 0 ${SIDE} ${SIDE}`}
        role="img"
        aria-label={tally === null ? "100 copies, not measured yet" : `${tally} of 100 copies gave 0`}
      >
        {Array.from({ length: 100 }, (_, i) => {
          const cx = R + 1 + (i % 10) * STEP;
          const cy = R + 1 + Math.floor(i / 10) * STEP;
          return tally === null ? (
            <circle key={i} cx={cx} cy={cy} r={R} fill="none" stroke="var(--rule)" strokeWidth={1.75} />
          ) : (
            <StateDot key={i} cx={cx} cy={cy} r={R} outcome={i < tally ? 0 : 1} />
          );
        })}
      </svg>
      <p className="mt-3 min-h-[2lh]">
        {tally === null ? (
          "Each copy is measured once."
        ) : (
          <>
            <b className="zero">{tally}</b> gave 0, <b className="one">{100 - tally}</b> gave 1.{" "}
            <span className="block text-ink-2">
              Expected near {expected} and {100 - expected}.
            </span>
          </>
        )}
      </p>
      <button type="button" className="btn-text" onClick={onMeasure}>
        Measure all 100
      </button>
    </div>
  );
}
