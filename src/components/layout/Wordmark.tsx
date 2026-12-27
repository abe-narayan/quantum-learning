import { cn } from "@/lib/utils";

/**
 * The mark is hydrogen's four visible spectral lines, violet at the left and
 * red at the right, drawn in ink. The spacing is opened up from the true
 * wavelengths so the two violet lines stay apart at 30 pixels wide.
 */
export const WORDMARK_LINES: [x: number, width: number][] = [
  [0, 2],
  [4.5, 2],
  [11, 2.5],
  [27, 3],
];

/** Mark and name, as used in the bar, the search page and the footer. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex flex-wrap items-center gap-x-2.5 whitespace-nowrap text-t3 font-semibold text-ink min-[701px]:gap-x-3",
        className
      )}
    >
      <svg aria-hidden="true" viewBox="0 0 30 24" className="h-6 w-[1.875rem] shrink-0 fill-current">
        {WORDMARK_LINES.map(([x, width]) => (
          <rect key={x} x={x} width={width} height={24} />
        ))}
      </svg>
      StudyQuantum
    </span>
  );
}
